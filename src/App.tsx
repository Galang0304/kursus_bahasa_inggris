import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { auth, db } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';

import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Registration from './pages/Registration';
import Login from './pages/Login';
import StudentReport from './pages/StudentReport';
import AdminDashboard from './pages/AdminDashboard';
import Contact from './pages/Contact';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
          setRole(userDoc.data().role);
        } else if (currentUser.email === 'valentino.aris@unm.ac.id') {
          setRole('admin');
        }
      } else {
        // Check for simulated student session
        const session = localStorage.getItem('student_session');
        if (session) {
          const sessionData = JSON.parse(session);
          setUser({ displayName: sessionData.name, email: sessionData.username, isSimulated: true });
          setRole('student');
        } else {
          setUser(null);
          setRole(null);
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Router>
        <div className="min-h-screen flex flex-col font-sans">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/registration" element={<Registration />} />
              <Route path="/login" element={<Login />} />
              <Route path="/contact" element={<Contact />} />
              
              {/* Protected Student Route */}
              <Route 
                path="/report" 
                element={user ? <StudentReport /> : <Navigate to="/login" />} 
              />
              
              {/* Protected Admin/Teacher Route */}
              <Route 
                path="/admin" 
                element={user && (role === 'admin' || role === 'teacher') ? <AdminDashboard /> : <Navigate to="/login" />} 
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </ErrorBoundary>
  );
}
