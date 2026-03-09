import { useState } from 'react';
import React from 'react';
import { motion } from 'motion/react';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Chrome, UserCircle, GraduationCap, ShieldCheck } from 'lucide-react';
import { UserRole } from '../types';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      // Try Firebase Auth first (for email login)
      if (email.includes('@')) {
        try {
          const { user } = await signInWithEmailAndPassword(auth, email, password);
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            if (userData.role !== selectedRole) {
              setError(`Akun Anda terdaftar sebagai ${userData.role}, bukan ${selectedRole}.`);
              setIsLoading(false);
              return;
            }
            
            if (userData.role === 'admin' || userData.role === 'teacher') {
              navigate('/admin');
            } else {
              navigate('/report');
            }
            return;
          }
        } catch (authErr: any) {
          // If Firebase Auth fails, we might still want to check registrations if it's a student
          if (selectedRole !== 'student') {
            throw authErr;
          }
        }
      }

      // If not email or Firebase Auth failed, check registrations collection (for username login)
      if (selectedRole === 'student') {
        const { collection, query, where, getDocs } = await import('firebase/firestore');
        const q = query(
          collection(db, 'registrations'), 
          where('username', '==', email), 
          where('password', '==', password),
          where('status', '==', 'approved')
        );
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          const regData = querySnapshot.docs[0].data();
          // For simulation, we'll just navigate to report
          // In a real app, we'd want to create a session or use a real Auth user
          localStorage.setItem('student_session', JSON.stringify({
            name: regData.name,
            username: regData.username,
            role: 'student'
          }));
          navigate('/report');
        } else {
          setError('Username atau Password salah, atau pendaftaran Anda belum disetujui.');
        }
      } else {
        setError('Login username hanya tersedia untuk Siswa.');
      }
    } catch (err: any) {
      setError(err.message || 'Gagal masuk');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      const { user } = await signInWithPopup(auth, provider);
      
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (!userDoc.exists()) {
        // Use the selected role for new Google users
        // Special case: hardcoded admin email
        const roleToSet = user.email === 'valentino.aris@unm.ac.id' ? 'admin' : selectedRole;
        
        await setDoc(userDocRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          role: roleToSet
        });
        
        if (roleToSet === 'admin' || roleToSet === 'teacher') {
          navigate('/admin');
        } else {
          navigate('/report');
        }
      } else {
        const userData = userDoc.data();
        // Ensure role is admin if email matches, even if it was changed in DB
        const effectiveRole = user.email === 'valentino.aris@unm.ac.id' ? 'admin' : userData.role;
        
        if (effectiveRole === 'admin' || effectiveRole === 'teacher') {
          navigate('/admin');
        } else {
          navigate('/report');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Gagal masuk dengan Google');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-xl p-10 border border-slate-100"
      >
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Login Portal</h1>
          <p className="text-slate-500">Pilih akses Anda dan masuk ke sistem.</p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { id: 'student', label: 'Siswa', icon: GraduationCap, color: 'blue' },
            { id: 'teacher', label: 'Guru', icon: UserCircle, color: 'emerald' },
            { id: 'admin', label: 'Admin', icon: ShieldCheck, color: 'purple' },
          ].map((role) => (
            <button
              key={role.id}
              onClick={() => setSelectedRole(role.id as UserRole)}
              className={`flex flex-col items-center p-3 rounded-2xl border-2 transition-all ${
                selectedRole === role.id
                  ? `border-${role.color}-600 bg-${role.color}-50 text-${role.color}-600`
                  : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'
              }`}
            >
              <role.icon className={`w-6 h-6 mb-1`} />
              <span className="text-[10px] font-bold uppercase tracking-wider">{role.label}</span>
            </button>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm mb-6 border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Username / Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                required
                className="w-full pl-12 pr-5 py-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Username atau email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Kata Sandi</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="password"
                required
                className="w-full pl-12 pr-5 py-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
          
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full text-white font-bold py-4 rounded-xl transition-all shadow-lg disabled:opacity-50 ${
              selectedRole === 'student' ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-100' :
              selectedRole === 'teacher' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100' :
              'bg-purple-600 hover:bg-purple-700 shadow-purple-100'
            }`}
          >
            {isLoading ? 'Memproses...' : `Masuk sebagai ${selectedRole === 'student' ? 'Siswa' : selectedRole === 'teacher' ? 'Guru' : 'Admin'}`}
          </button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-slate-400">Atau lanjut dengan</span>
          </div>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full bg-white border border-slate-200 text-slate-700 font-bold py-4 rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center space-x-3"
        >
          <Chrome className="w-5 h-5 text-blue-600" />
          <span>Akun Google</span>
        </button>

        <div className="mt-6 p-4 bg-purple-50 rounded-2xl border border-purple-100">
          <p className="text-xs text-purple-700 font-medium text-center">
            <span className="font-bold">Info Admin:</span> Gunakan akun Google <span className="underline">valentino.aris@unm.ac.id</span> untuk masuk sebagai Admin secara otomatis.
          </p>
        </div>

        <p className="mt-8 text-center text-sm text-slate-500">
          Belum punya akun? <span className="text-blue-600 font-bold cursor-pointer hover:underline">Hubungi Admin</span>
        </p>
      </motion.div>
    </div>
  );
}
