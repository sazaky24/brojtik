import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import DashboardLayout from './components/layout/DashboardLayout';
import FormPengajuan from './pages/mahasiswa/FormPengajuan'; 
import VerifikasiPengajuan from './pages/admin/VerifikasiPengajuan';
import ManajemenAkun from './pages/admin/ManajemenAkun';
import ManajemenInstansi from './pages/admin/ManajemenInstansi';
import Register from './pages/Register';
import DasborInstansi from './pages/instansi/DasborInstansi';
import LogbookMahasiswa from './pages/mahasiswa/LogbookMahasiswa';
import DasborDosen from './pages/dosen/DasborDosen';

function DashboardMahasiswa() {
  return (
    <DashboardLayout role="mahasiswa">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Selamat Datang, Mahasiswa 👋</h1>
        <p className="text-gray-600 dark:text-gray-400">Kelola pengajuan dan logbook magang Anda dengan mudah</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-elevated">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">📝 Pengajuan Magang</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Ajukan tempat magang pilihan Anda</p>
            </div>
            <span className="text-3xl">📋</span>
          </div>
          <div className="mb-4">
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div className="bg-gradient-to-r from-primary-500 to-blue-500 h-2 rounded-full" style={{width: '60%'}}></div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">3 dari 5 langkah selesai</p>
          </div>
          <a href="/mahasiswa/pengajuan" className="btn-primary text-sm">Lanjutkan Pengajuan →</a>
        </div>

        <div className="card-elevated">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">📖 Logbook Harian</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Catat kegiatan magang Anda setiap hari</p>
            </div>
            <span className="text-3xl">📚</span>
          </div>
          <div className="flex items-center gap-2 mb-4">
            <span className="badge-success text-xs">Aktif</span>
            <span className="text-xs text-gray-600 dark:text-gray-400">12 entries minggu ini</span>
          </div>
          <a href="/mahasiswa/logbook" className="btn-primary text-sm">Buka Logbook →</a>
        </div>
      </div>

      <div className="mt-8 card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">📌 Tips Pengajuan Magang</h3>
        <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
          <li className="flex gap-3">
            <span className="text-primary-500 font-bold">✓</span>
            <span>Pastikan data akademik Anda sudah terisi lengkap</span>
          </li>
          <li className="flex gap-3">
            <span className="text-primary-500 font-bold">✓</span>
            <span>Pilih minimal 2 instansi pilihan untuk kesempatan lebih besar</span>
          </li>
          <li className="flex gap-3">
            <span className="text-primary-500 font-bold">✓</span>
            <span>Logbook harus diisi setiap hari selama periode magang</span>
          </li>
        </ul>
      </div>
    </DashboardLayout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* ===================== */}
        {/* RUTE MAHASISWA        */}
        {/* ===================== */}
        <Route path="/mahasiswa" element={<DashboardMahasiswa />} />
        <Route path="/mahasiswa/pengajuan" element={
          <DashboardLayout role="mahasiswa">
            <FormPengajuan />
          </DashboardLayout>
        } />
        <Route path="/mahasiswa/logbook" element={
          <DashboardLayout role="mahasiswa">
            <LogbookMahasiswa />
          </DashboardLayout>
        } />

        {/* ===================== */}
        {/* RUTE ADMIN            */}
        {/* ===================== */}
        <Route path="/admin" element={
          <DashboardLayout role="admin">
            <VerifikasiPengajuan />
          </DashboardLayout>
        } />
        <Route path="/admin/akun" element={
          <DashboardLayout role="admin">
            <ManajemenAkun />
          </DashboardLayout>
        } />
        <Route path="/admin/instansi" element={
          <DashboardLayout role="admin">
            <ManajemenInstansi />
          </DashboardLayout>
        } />

        {/* ===================== */}
        {/* RUTE DOSEN            */}
        {/* ===================== */}
        <Route path="/dosen" element={
          <DashboardLayout role="dosen">
            <DasborDosen />
          </DashboardLayout>
        } />

        {/* ===================== */}
        {/* RUTE INSTANSI         */}
        {/* ===================== */}
        <Route path="/instansi" element={
          <DashboardLayout role="instansi">
            <DasborInstansi />
          </DashboardLayout>
        } />

        {/* Mencegah Error "No routes matched location /dashboard" */}
        <Route path="/dashboard" element={<Navigate to="/" replace />} />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;