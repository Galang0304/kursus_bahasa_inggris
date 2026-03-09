import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react';
import { useState } from 'react';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate form submission
    console.log('Form submitted:', formData);
    setSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="bg-slate-900 py-24 text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold text-white mb-6"
          >
            Hubungi Kami
          </motion.h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg">
            Punya pertanyaan tentang kursus kami? Tim kami siap membantu Anda memulai perjalanan belajar bahasa Inggris Anda.
          </p>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Contact Info */}
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-8">Informasi Kontak</h2>
              <div className="space-y-8">
                <div className="flex items-start space-x-6">
                  <div className="bg-blue-100 p-4 rounded-2xl shrink-0">
                    <MapPin className="text-blue-600 w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 mb-1">Alamat Kantor</h3>
                    <p className="text-slate-600">Jl. Sudirman No. 123, Jakarta Pusat, Indonesia 10210</p>
                  </div>
                </div>
                <div className="flex items-start space-x-6">
                  <div className="bg-indigo-100 p-4 rounded-2xl shrink-0">
                    <Phone className="text-indigo-600 w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 mb-1">Telepon & WhatsApp</h3>
                    <p className="text-slate-600">+62 21 555 0123</p>
                    <p className="text-slate-600">+62 812 3456 7890 (WhatsApp)</p>
                  </div>
                </div>
                <div className="flex items-start space-x-6">
                  <div className="bg-emerald-100 p-4 rounded-2xl shrink-0">
                    <Mail className="text-emerald-600 w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 mb-1">Email</h3>
                    <p className="text-slate-600">info@brightenglish.co.id</p>
                    <p className="text-slate-600">support@brightenglish.co.id</p>
                  </div>
                </div>
                <div className="flex items-start space-x-6">
                  <div className="bg-amber-100 p-4 rounded-2xl shrink-0">
                    <Clock className="text-amber-600 w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 mb-1">Jam Operasional</h3>
                    <p className="text-slate-600">Senin - Jumat: 08.00 - 20.00</p>
                    <p className="text-slate-600">Sabtu: 09.00 - 15.00</p>
                    <p className="text-slate-600">Minggu: Tutup</p>
                  </div>
                </div>
              </div>

              {/* Map Placeholder */}
              <div className="mt-12 rounded-3xl overflow-hidden h-64 bg-slate-100 relative border border-slate-200">
                <div className="absolute inset-0 flex items-center justify-center text-slate-400 font-medium">
                  <div className="text-center">
                    <MapPin className="w-12 h-12 mx-auto mb-2 opacity-20" />
                    <p>Peta Lokasi Bright English Course</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="bg-slate-50 p-10 rounded-3xl border border-slate-100">
              <h2 className="text-3xl font-bold text-slate-900 mb-8">Kirim Pesan</h2>
              {submitted ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-green-100 text-green-700 p-8 rounded-2xl text-center"
                >
                  <div className="bg-green-200 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Send className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Pesan Terkirim!</h3>
                  <p>Terima kasih telah menghubungi kami. Tim kami akan segera merespons pesan Anda.</p>
                  <button 
                    onClick={() => setSubmitted(false)}
                    className="mt-6 text-green-700 font-bold underline"
                  >
                    Kirim pesan lain
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Nama Lengkap</label>
                      <input
                        type="text"
                        required
                        className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        placeholder="Masukkan nama Anda"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                      <input
                        type="email"
                        required
                        className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        placeholder="email@contoh.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Subjek</label>
                    <input
                      type="text"
                      required
                      className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      placeholder="Apa yang ingin Anda tanyakan?"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Pesan</label>
                    <textarea
                      required
                      rows={5}
                      className="w-full px-5 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      placeholder="Tuliskan pesan Anda di sini..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center justify-center space-x-2"
                  >
                    <span>Kirim Pesan</span>
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
