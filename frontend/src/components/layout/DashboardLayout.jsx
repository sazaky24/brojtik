import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';

export default function DashboardLayout({ children, role }) {
  const navigate = useNavigate();
  const location = useLocation(); 
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const getActiveClass = (path) => {
    const isActive = location.pathname === path;
    return isActive
      ? "block w-full text-left py-3 px-4 rounded-xl bg-primary-500/20 dark:bg-primary-500/10 text-primary-600 dark:text-primary-300 font-semibold transition-all duration-200 border-l-3 border-primary-500" 
      : "block w-full text-left py-3 px-4 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-all duration-200 text-gray-700 dark:text-gray-300 font-medium hover:text-gray-900 dark:hover:text-white"; 
  };
  
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      navigate('/'); 
    } else {
      alert('Gagal logout: ' + error.message);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 font-sans overflow-hidden">
      
      {/* Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 md:hidden bg-black/40"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <div 
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-transform duration-300 ease-in-out shadow-lg md:shadow-none ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-6 flex justify-between items-center border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-lg font-bold">📚</span>
            </div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white text-sm">SIMAG</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Pariwisata</p>
            </div>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 text-2xl leading-none transition"
          >
            ✕
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-2 mt-6 overflow-y-auto scrollbar-thin">
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase px-2 mb-3">Menu</p>
          
          {role === 'admin' && (
            <>
              <Link to="/admin" className={getActiveClass('/admin')}>
                <div className="flex items-center gap-3">
                  <span className="text-lg">✓</span>
                  <span>Verifikasi Pengajuan</span>
                </div>
              </Link>
              <Link to="/admin/akun" className={getActiveClass('/admin/akun')}>
                <div className="flex items-center gap-3">
                  <span className="text-lg">👥</span>
                  <span>Manajemen Akun</span>
                </div>
              </Link>
              <Link to="/admin/instansi" className={getActiveClass('/admin/instansi')}>
                <div className="flex items-center gap-3">
                  <span className="text-lg">🏢</span>
                  <span>Manajemen Instansi</span>
                </div>
              </Link>
            </>
          )}

          {role === 'mahasiswa' && (
            <>
              <Link to="/mahasiswa/pengajuan" className={getActiveClass('/mahasiswa/pengajuan')}>
                <div className="flex items-center gap-3">
                  <span className="text-lg">📝</span>
                  <span>Pengajuan Magang</span>
                </div>
              </Link>
              <Link to="/mahasiswa/logbook" className={getActiveClass('/mahasiswa/logbook')}>
                <div className="flex items-center gap-3">
                  <span className="text-lg">📖</span>
                  <span>Logbook Harian</span>
                </div>
              </Link>
            </>
          )}

          {role === 'instansi' && (
            <Link to="/instansi" className={getActiveClass('/instansi')}>
              <div className="flex items-center gap-3">
                <span className="text-lg">📊</span>
                <span>Monitoring Magang</span>
              </div>
            </Link>
          )}

          {role === 'dosen' && (
            <Link to="/dosen" className={getActiveClass('/dosen')}>
              <div className="flex items-center gap-3">
                <span className="text-lg">🎓</span>
                <span>Monitoring Bimbingan</span>
              </div>
            </Link>
          )}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <button 
            onClick={handleLogout}
            className="btn-danger w-full justify-center text-sm font-semibold"
          >
            Keluar
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div 
        className={`flex-1 flex flex-col transition-all duration-300 ease-in-out ${
          isSidebarOpen ? 'md:ml-64 ml-0' : 'ml-0'
        }`}
      >
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30">
          <div className="px-6 py-4 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                title="Buka/Tutup Menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
                </svg>
              </button>
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white capitalize hidden sm:block">
                Dashboard
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-gray-900 dark:text-white capitalize">{role}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Aktif</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                {role.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="p-6 md:p-8 flex-1 overflow-y-auto scrollbar-thin">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}