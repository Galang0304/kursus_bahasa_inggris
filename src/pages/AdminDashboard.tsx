import { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, onSnapshot, doc, updateDoc, addDoc, query, orderBy, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { Registration, StudentReport, UserProfile, UserRole } from '../types';
import { Users, ClipboardList, FileText, Plus, Search, Check, X } from 'lucide-react';
import { motion } from 'motion/react';
import React from 'react';

export default function AdminDashboard() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [reports, setReports] = useState<StudentReport[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [activeTab, setActiveTab] = useState<'registrations' | 'reports' | 'users'>('registrations');
  const [userRole, setUserRole] = useState<string | null>(null);
  
  // Form state for new report
  const [showReportForm, setShowReportForm] = useState(false);
  const [newReport, setNewReport] = useState({
    studentId: '',
    studentName: '',
    reading: 0,
    writing: 0,
    speaking: 0,
    listening: 0,
    attendance: 0,
    feedback: ''
  });

  // Form state for user management
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [userData, setUserData] = useState({
    uid: '',
    email: '',
    displayName: '',
    role: 'student' as UserRole
  });

  useEffect(() => {
    const fetchRole = async () => {
      if (auth.currentUser) {
        const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
        if (userDoc.exists()) {
          setUserRole(userDoc.data().role);
        } else if (auth.currentUser.email === 'valentino.aris@unm.ac.id') {
          setUserRole('admin');
        }
      }
    };
    fetchRole();

    const unsubReg = onSnapshot(query(collection(db, 'registrations'), orderBy('createdAt', 'desc')), (snap) => {
      setRegistrations(snap.docs.map(d => ({ id: d.id, ...d.data() } as Registration)));
    });
    const unsubReports = onSnapshot(collection(db, 'reports'), (snap) => {
      setReports(snap.docs.map(d => ({ id: d.id, ...d.data() } as StudentReport)));
    });
    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setUsers(snap.docs.map(d => ({ ...d.data() } as UserProfile)));
    });

    return () => {
      unsubReg();
      unsubReports();
      unsubUsers();
    };
  }, []);

  const handleUpdateRegStatus = async (id: string, status: 'approved' | 'rejected') => {
    await updateDoc(doc(db, 'registrations', id), { status });
  };

  const handleAddReport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'reports'), {
        ...newReport,
        updatedAt: new Date().toISOString()
      });
      setShowReportForm(false);
      setNewReport({ studentId: '', studentName: '', reading: 0, writing: 0, speaking: 0, listening: 0, attendance: 0, feedback: '' });
    } catch (error) {
      console.error('Error adding report:', error);
      alert('Failed to add report');
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await updateDoc(doc(db, 'users', userData.uid), {
          email: userData.email,
          displayName: userData.displayName,
          role: userData.role
        });
      } else {
        // For adding new user, we use setDoc since we need to specify UID or let it be generated
        // Usually in Firebase Auth environment, UID comes from Auth. 
        // Here we'll allow admin to specify UID or use a random one if empty
        const uid = userData.uid || doc(collection(db, 'users')).id;
        await setDoc(doc(db, 'users', uid), {
          ...userData,
          uid
        });
      }
      setShowUserForm(false);
      setEditingUser(null);
      setUserData({ uid: '', email: '', displayName: '', role: 'student' });
    } catch (error) {
      console.error('Error saving user:', error);
      alert('Gagal menyimpan data pengguna');
    }
  };

  const handleDeleteUser = async (uid: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus pengguna ini?')) {
      try {
        await deleteDoc(doc(db, 'users', uid));
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Gagal menghapus pengguna');
      }
    }
  };

  const openEditUser = (user: UserProfile) => {
    setEditingUser(user);
    setUserData({
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      role: user.role
    });
    setShowUserForm(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-8 border-b border-slate-800">
          <h2 className="text-xl font-bold tracking-tight">
            {userRole === 'admin' ? 'Panel Admin' : userRole === 'teacher' ? 'Panel Guru' : 'Panel Dashboard'}
          </h2>
        </div>
        <nav className="flex-grow p-4 space-y-2">
          <button
            onClick={() => setActiveTab('registrations')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
              activeTab === 'registrations' ? 'bg-blue-600' : 'hover:bg-slate-800'
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            <span className="font-medium">Pendaftaran</span>
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
              activeTab === 'reports' ? 'bg-blue-600' : 'hover:bg-slate-800'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="font-medium">Laporan Siswa</span>
          </button>
          {userRole === 'admin' && (
            <button
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                activeTab === 'users' ? 'bg-blue-600' : 'hover:bg-slate-800'
              }`}
            >
              <Users className="w-5 h-5" />
              <span className="font-medium">Akun Pengguna</span>
            </button>
          )}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-12">
        <header className="flex justify-between items-center mb-12">
          <h1 className="text-3xl font-bold text-slate-900 capitalize">
            {activeTab === 'registrations' ? 'Pendaftaran' : activeTab === 'reports' ? 'Laporan Siswa' : 'Akun Pengguna'}
          </h1>
          {activeTab === 'reports' && (
            <button
              onClick={() => setShowReportForm(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold flex items-center space-x-2 hover:bg-blue-700 transition-all"
            >
              <Plus className="w-5 h-5" />
              <span>Tambah Laporan</span>
            </button>
          )}
          {activeTab === 'users' && (
            <button
              onClick={() => {
                setEditingUser(null);
                setUserData({ uid: '', email: '', displayName: '', role: 'student' });
                setShowUserForm(true);
              }}
              className="bg-purple-600 text-white px-6 py-3 rounded-xl font-bold flex items-center space-x-2 hover:bg-purple-700 transition-all"
            >
              <Plus className="w-5 h-5" />
              <span>Tambah Pengguna</span>
            </button>
          )}
        </header>

        {activeTab === 'registrations' && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Siswa & Kontak</th>
                  <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Program & Jadwal</th>
                  <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {registrations.map((reg) => (
                  <tr key={reg.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <p className="font-bold text-slate-900">{reg.name} ({reg.age} thn)</p>
                      <p className="text-sm text-slate-500">{reg.email}</p>
                      <p className="text-xs text-blue-600 font-medium">{reg.phone}</p>
                      <div className="flex space-x-2 mt-1">
                        <p className="text-[10px] text-slate-400">Ortu: {reg.parentName}</p>
                        {reg.username && <p className="text-[10px] text-purple-600 font-bold">User: {reg.username}</p>}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-sm font-medium text-slate-700">{reg.level}</p>
                      <p className="text-xs text-slate-400">{reg.schedule}</p>
                      <p className="text-[10px] font-bold text-slate-500 uppercase mt-1">{reg.timeSlot}</p>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        reg.status === 'approved' ? 'bg-green-100 text-green-700' :
                        reg.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {reg.status === 'approved' ? 'Disetujui' : reg.status === 'rejected' ? 'Ditolak' : 'Menunggu'}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      {reg.status === 'pending' && (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleUpdateRegStatus(reg.id!, 'approved')}
                            className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleUpdateRegStatus(reg.id!, 'rejected')}
                            className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {reports.map((report) => (
              <div key={report.id} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{report.studentName}</h3>
                    <p className="text-sm text-slate-500">ID: {report.studentId}</p>
                  </div>
                  <div className="bg-blue-50 px-3 py-1 rounded-lg">
                    <span className="text-blue-600 font-bold">
                      {((report.reading + report.writing + report.speaking + report.listening) / 4).toFixed(1)}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="text-xs">
                    <span className="text-slate-500 block">Reading</span>
                    <span className="font-bold text-slate-900">{report.reading}</span>
                  </div>
                  <div className="text-xs">
                    <span className="text-slate-500 block">Writing</span>
                    <span className="font-bold text-slate-900">{report.writing}</span>
                  </div>
                  <div className="text-xs">
                    <span className="text-slate-500 block">Speaking</span>
                    <span className="font-bold text-slate-900">{report.speaking}</span>
                  </div>
                  <div className="text-xs">
                    <span className="text-slate-500 block">Listening</span>
                    <span className="font-bold text-slate-900">{report.listening}</span>
                  </div>
                </div>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Kehadiran</span>
                    <span className="font-bold text-slate-900">{report.attendance}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full" style={{ width: `${report.attendance}%` }}></div>
                  </div>
                </div>
                <p className="text-sm text-slate-600 line-clamp-3 italic">"{report.feedback}"</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Pengguna</th>
                  <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Peran</th>
                  <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">UID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map((user) => (
                  <tr key={user.uid} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <p className="font-bold text-slate-900">{user.displayName || 'Tanpa Nama'}</p>
                      <p className="text-sm text-slate-500">{user.email}</p>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 
                        user.role === 'teacher' ? 'bg-emerald-100 text-emerald-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {user.role === 'admin' ? 'Admin' : user.role === 'teacher' ? 'Guru' : 'Siswa'}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-xs text-slate-400 font-mono">{user.uid}</td>
                    <td className="px-8 py-6">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => openEditUser(user)}
                          className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.uid)}
                          className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Report Form Modal */}
      {showReportForm && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white max-w-lg w-full rounded-3xl shadow-2xl p-10"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900">Laporan Siswa Baru</h2>
              <button onClick={() => setShowReportForm(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleAddReport} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">UID Siswa</label>
                <input
                  type="text"
                  required
                  className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                  value={newReport.studentId}
                  onChange={(e) => setNewReport({ ...newReport, studentId: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Nama Siswa</label>
                <input
                  type="text"
                  required
                  className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                  value={newReport.studentName}
                  onChange={(e) => setNewReport({ ...newReport, studentName: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Reading (0-9)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="9"
                    required
                    className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                    value={newReport.reading}
                    onChange={(e) => setNewReport({ ...newReport, reading: parseFloat(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Writing (0-9)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="9"
                    required
                    className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                    value={newReport.writing}
                    onChange={(e) => setNewReport({ ...newReport, writing: parseFloat(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Speaking (0-9)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="9"
                    required
                    className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                    value={newReport.speaking}
                    onChange={(e) => setNewReport({ ...newReport, speaking: parseFloat(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Listening (0-9)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="9"
                    required
                    className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                    value={newReport.listening}
                    onChange={(e) => setNewReport({ ...newReport, listening: parseFloat(e.target.value) })}
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Kehadiran (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                    value={newReport.attendance}
                    onChange={(e) => setNewReport({ ...newReport, attendance: parseInt(e.target.value) })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Umpan Balik Pengajar</label>
                <textarea
                  required
                  rows={4}
                  className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                  value={newReport.feedback}
                  onChange={(e) => setNewReport({ ...newReport, feedback: e.target.value })}
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition-all"
              >
                Simpan Laporan
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* User Form Modal */}
      {showUserForm && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white max-w-lg w-full rounded-3xl shadow-2xl p-10"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900">
                {editingUser ? 'Ubah Pengguna' : 'Tambah Pengguna Baru'}
              </h2>
              <button onClick={() => setShowUserForm(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSaveUser} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">UID (Opsional untuk baru)</label>
                <input
                  type="text"
                  disabled={!!editingUser}
                  className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-slate-50"
                  value={userData.uid}
                  onChange={(e) => setUserData({ ...userData, uid: e.target.value })}
                  placeholder="Biarkan kosong untuk generate otomatis"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-purple-500"
                  value={userData.displayName}
                  onChange={(e) => setUserData({ ...userData, displayName: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                <input
                  type="email"
                  required
                  className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-purple-500"
                  value={userData.email}
                  onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Peran</label>
                <select
                  className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-purple-500"
                  value={userData.role}
                  onChange={(e) => setUserData({ ...userData, role: e.target.value as UserRole })}
                >
                  <option value="student">Siswa</option>
                  <option value="teacher">Guru</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-purple-600 text-white font-bold py-4 rounded-xl hover:bg-purple-700 transition-all"
              >
                {editingUser ? 'Simpan Perubahan' : 'Tambah Pengguna'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
