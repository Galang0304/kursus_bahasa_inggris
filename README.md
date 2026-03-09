# Bright English Course Institute

Website lembaga kursus bahasa Inggris — menampilkan informasi kursus, pendaftaran siswa online, portal login, laporan akademik, dan admin dashboard.

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS 4, React Router 7, Framer Motion
- **Backend:** Express.js (serve frontend)
- **Database:** Firebase Firestore (NoSQL, real-time)
- **Auth:** Firebase Authentication (Email/Password & Google OAuth)
- **Build Tool:** Vite 6

---

## Cara Setup di Komputer Lain (Setelah Clone dari GitHub)

### Prasyarat

- [Node.js](https://nodejs.org/) versi 18 atau lebih baru
- [Git](https://git-scm.com/)
- Akun [Firebase](https://console.firebase.google.com/) (gratis)

### Langkah 1 — Clone Repository

```bash
git clone https://github.com/Galang0304/kursus_bahasa_inggris.git
cd kursus_bahasa_inggris
```

### Langkah 2 — Install Dependencies

```bash
npm install
```

### Langkah 3 — Setup Firebase

Karena project ini menggunakan Firebase untuk database dan autentikasi, kamu perlu menyiapkan Firebase project:

#### 3a. Buat Firebase Project

1. Buka [Firebase Console](https://console.firebase.google.com/)
2. Klik **"Add project"** → beri nama project → **Create**
3. Setelah project dibuat, klik **gear icon ⚙️** → **Project settings**

#### 3b. Tambahkan Web App

1. Di Project settings, scroll ke bawah → klik icon **`</>`** (Web)
2. Beri nama app (misal: "bright-english") → klik **Register app**
3. Firebase akan menampilkan config seperti ini:

```js
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.firebasestorage.app",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

4. Salin nilai-nilai tersebut ke file `firebase-applet-config.json`:

```json
{
  "projectId": "your-project-id",
  "appId": "1:123456789:web:abc123",
  "apiKey": "AIzaSy...",
  "authDomain": "your-project.firebaseapp.com",
  "firestoreDatabaseId": "(default)",
  "storageBucket": "your-project.firebasestorage.app",
  "messagingSenderId": "123456789",
  "measurementId": ""
}
```

> **Catatan:** Untuk `firestoreDatabaseId`, gunakan `"(default)"` kecuali kamu membuat database Firestore dengan ID khusus.

#### 3c. Aktifkan Firebase Authentication

1. Di Firebase Console → **Authentication** → **Get started**
2. Tab **Sign-in method** → aktifkan:
   - **Email/Password** → Enable → Save
   - **Google** → Enable → pilih support email → Save

#### 3d. Buat Firestore Database

1. Di Firebase Console → **Firestore Database** → **Create database**
2. Pilih lokasi server (misal: `asia-southeast2` untuk Indonesia)
3. Pilih **Start in test mode** (untuk development) → **Create**
4. Setelah database dibuat, buat 3 collection secara manual atau biarkan otomatis terbuat saat aplikasi digunakan:
   - `users` — profil pengguna (uid, email, displayName, role)
   - `registrations` — data pendaftaran siswa
   - `reports` — laporan akademik siswa

#### 3e. (Opsional) Buat Akun Admin Pertama

1. Di Firebase Console → **Authentication** → **Add user**
2. Masukkan email & password untuk admin
3. Salin **UID** user yang baru dibuat
4. Di **Firestore** → collection `users` → **Add document**:
   - Document ID: `(paste UID tadi)`
   - Fields:
     - `uid` (string): UID tadi
     - `email` (string): email admin
     - `displayName` (string): nama admin
     - `role` (string): `admin`

### Langkah 4 — (Opsional) Setup Gemini API Key

Jika ingin menggunakan fitur AI:

1. Salin `.env.example` menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Isi `GEMINI_API_KEY` di file `.env.local` dengan API key dari [Google AI Studio](https://aistudio.google.com/apikey)

### Langkah 5 — Jalankan Aplikasi

```bash
npm run dev
```

Aplikasi akan berjalan di **http://localhost:3000**

---

## Struktur Halaman

| Halaman | URL | Akses |
|---------|-----|-------|
| Home | `/` | Publik |
| About | `/about` | Publik |
| Services | `/services` | Publik |
| Contact | `/contact` | Publik |
| Registration | `/registration` | Publik |
| Login | `/login` | Publik |
| Student Report | `/report` | Login (Student) |
| Admin Dashboard | `/admin` | Login (Admin/Teacher) |

## Build untuk Production

```bash
npm run build
```

Hasil build ada di folder `dist/`.
