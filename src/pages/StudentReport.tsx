import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { auth, db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { StudentReport as ReportType } from '../types';
import { GraduationCap, Calendar, MessageSquare, TrendingUp, Award } from 'lucide-react';

export default function StudentReport() {
  const [report, setReport] = useState<ReportType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'reports'),
      where('studentId', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setReport({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as ReportType);
      }
      setLoading(false);
    }, (error) => {
      console.error('Report fetch error:', error);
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

  if (!report) {
    return (
      <div className="min-h-screen bg-slate-50 py-20 px-4">
        <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-xl p-12 text-center border border-slate-100">
          <div className="bg-blue-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8">
            <Calendar className="text-blue-600 w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Belum Ada Laporan</h2>
          <p className="text-slate-600 leading-relaxed">
            Laporan kemajuan akademik Anda belum diunggah oleh pengajar Anda. Silakan periksa kembali setelah penilaian bulanan Anda.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Kemajuan Akademik</h1>
            <p className="text-slate-500">Selamat datang kembali, {report.studentName}</p>
          </div>
          <div className="mt-4 md:mt-0 bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100">
            <span className="text-sm text-slate-500 font-medium">Terakhir Diperbarui: </span>
            <span className="text-sm font-bold text-slate-900">{new Date(report.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Student Identity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 lg:col-span-1"
          >
            <div className="bg-blue-50 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
              <GraduationCap className="text-blue-600 w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Identitas Siswa</p>
            <div className="space-y-3">
              <div>
                <span className="text-xs text-slate-500 block">Nama Lengkap</span>
                <span className="font-bold text-slate-900">{report.studentName}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">ID Siswa</span>
                <span className="font-mono text-xs text-slate-700">{report.studentId}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Status Akademik</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Aktif
                </span>
              </div>
            </div>
          </motion.div>

          {/* Scores Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 lg:col-span-2"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <div className="bg-indigo-50 w-12 h-12 rounded-xl flex items-center justify-center">
                  <TrendingUp className="text-indigo-600 w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Nilai Kemampuan</h3>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Rata-rata</p>
                <p className="text-2xl font-bold text-blue-600">
                  {((report.reading + report.writing + report.speaking + report.listening) / 4).toFixed(1)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {[
                { label: 'Reading', score: report.reading, color: 'bg-blue-600' },
                { label: 'Writing', score: report.writing, color: 'bg-emerald-600' },
                { label: 'Speaking', score: report.speaking, color: 'bg-purple-600' },
                { label: 'Listening', score: report.listening, color: 'bg-amber-600' },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <div className="relative w-20 h-20 mx-auto mb-3 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="40"
                        cy="40"
                        r="36"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        className="text-slate-100"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r="36"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        strokeDasharray={226}
                        strokeDashoffset={226 - (226 * item.score) / 9}
                        className={`${item.color.replace('bg-', 'text-')} transition-all duration-1000`}
                      />
                    </svg>
                    <span className="absolute text-xl font-bold text-slate-900">{item.score}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{item.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100"
          >
            <div className="bg-emerald-50 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
              <Calendar className="text-emerald-600 w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Kehadiran</p>
            <h3 className="text-4xl font-bold text-slate-900">{report.attendance}%</h3>
            <div className="mt-4 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full" style={{ width: `${report.attendance}%` }}></div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100"
          >
            <div className="bg-amber-50 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
              <Award className="text-amber-600 w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Pencapaian</p>
            <h3 className="text-4xl font-bold text-slate-900">
              {((report.reading + report.writing + report.speaking + report.listening) / 4) >= 7.0 ? 'Elite' : 'Standard'}
            </h3>
            <p className="text-xs text-slate-500 mt-4 font-medium">Terus pertahankan kerja keras Anda!</p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden"
        >
          <div className="p-8 border-b border-slate-50 flex items-center space-x-4">
            <div className="bg-slate-100 p-3 rounded-xl">
              <MessageSquare className="text-slate-600 w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Umpan Balik Pengajar</h3>
          </div>
          <div className="p-8">
            <p className="text-slate-600 leading-relaxed italic text-lg">
              "{report.feedback}"
            </p>
            <div className="mt-8 flex items-center space-x-4">
              <div className="w-12 h-12 rounded-full bg-slate-200"></div>
              <div>
                <p className="font-bold text-slate-900">Departemen Akademik</p>
                <p className="text-sm text-slate-500">Bright English Institute</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
