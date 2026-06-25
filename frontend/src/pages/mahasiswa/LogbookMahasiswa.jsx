import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function LogbookMahasiswa() {
  const [pengajuanAktif, setPengajuanAktif] = useState(null);
  const [rencanaMagang, setRencanaMagang] = useState([]);
  const [logbook, setLogbook] = useState([]);
  
  const [formLogbook, setFormLogbook] = useState({ tanggal: '', deskripsi_kegiatan: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      // 1. Cari ID profil_mahasiswa dari user yang sedang login
      const { data: mhsData } = await supabase
        .from('profil_mahasiswa')
        .select('id')
        .eq('user_id', userData.user.id)
        .single();

      if (!mhsData) return;

      // 2. Cari pengajuan magang dia yang sudah "Disetujui"
      const { data: pengajuanData } = await supabase
        .from('pengajuan_magang')
        .select(`
          id, 
          instansi_id, 
          akun:profiles!instansi_id(nama_lengkap)
        `)
        .eq('mahasiswa_id', mhsData.id)
        .eq('status', 'Disetujui')
        .single();

      if (pengajuanData) {
        setPengajuanAktif(pengajuanData);
        
        // 3. Tarik Internship Plan dari Instansi
        const { data: rencanaData } = await supabase
          .from('rencana_magang')
          .select('*')
          .eq('pengajuan_id', pengajuanData.id)
          .order('created_at', { ascending: true });
        if (rencanaData) setRencanaMagang(rencanaData);

        // 4. Tarik Riwayat Logbook Mahasiswa
        const { data: logbookData } = await supabase
          .from('logbook_magang')
          .select('*')
          .eq('pengajuan_id', pengajuanData.id)
          .order('tanggal', { ascending: false });
        if (logbookData) setLogbook(logbookData);
      }
    };

    fetchData();
  }, []);

  const handleTambahLogbook = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { data, error } = await supabase
      .from('logbook_magang')
      .insert([{ 
        pengajuan_id: pengajuanAktif.id, 
        tanggal: formLogbook.tanggal, 
        deskripsi_kegiatan: formLogbook.deskripsi_kegiatan 
      }])
      .select()
      .single();

    if (!error) {
      alert("Logbook berhasil ditambahkan!");
      setLogbook([data, ...logbook]); // Tambah ke tampilan tanpa refresh
      setFormLogbook({ tanggal: '', deskripsi_kegiatan: '' }); // Kosongkan form
    } else {
      alert("Gagal menyimpan logbook: " + error.message);
    }
    setLoading(false);
  };

  if (!pengajuanAktif) {
    return (
      <div className="card text-center py-12">
        <span className="text-4xl mb-4 block">📭</span>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Logbook Magang</h2>
        <p className="text-gray-600 dark:text-gray-400">Anda belum memiliki pengajuan magang yang disetujui. Silakan tunggu verifikasi admin.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Logbook Kegiatan Magang</h1>
        <p className="text-gray-600 dark:text-gray-400">
          📍 Instansi: <span className="font-semibold text-primary-600 dark:text-primary-400">{pengajuanAktif?.akun?.nama_lengkap || 'Instansi Anda'}</span>
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Kolom Kiri: Internship Plan */}
        <div className="lg:col-span-1">
          <div className="card-elevated sticky top-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🎯</span>
              <h3 className="font-semibold text-gray-900 dark:text-white">Internship Plan</h3>
            </div>
            
            {rencanaMagang.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500 dark:text-gray-400">Instansi belum menambahkan rencana kegiatan</p>
              </div>
            ) : (
              <div className="space-y-2">
                {rencanaMagang.map((tugas) => (
                  <div key={tugas.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                    <span className="text-lg flex-shrink-0 mt-0.5">
                      {tugas.is_selesai ? '✅' : '⏳'}
                    </span>
                    <span className={`text-sm ${tugas.is_selesai ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300 font-medium'}`}>
                      {tugas.tugas_kegiatan}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Kolom Kanan: Form & Riwayat */}
        <div className="lg:col-span-2 space-y-6">
          {/* Form Tambah */}
          <div className="card-elevated">
            <div className="flex items-center gap-2 mb-6">
              <span className="text-2xl">📝</span>
              <h3 className="font-semibold text-gray-900 dark:text-white">Tulis Jurnal Hari Ini</h3>
            </div>

            <form onSubmit={handleTambahLogbook} className="space-y-4">
              <div>
                <label className="label">Tanggal Kegiatan</label>
                <input 
                  type="date" 
                  required 
                  value={formLogbook.tanggal}
                  onChange={(e) => setFormLogbook({...formLogbook, tanggal: e.target.value})}
                  className="input"
                />
              </div>

              <div>
                <label className="label">Deskripsi Pekerjaan / Pembelajaran</label>
                <textarea 
                  required 
                  rows="5"
                  value={formLogbook.deskripsi_kegiatan}
                  onChange={(e) => setFormLogbook({...formLogbook, deskripsi_kegiatan: e.target.value})}
                  placeholder="Ceritakan apa yang Anda kerjakan atau pelajari hari ini..."
                  className="input resize-none"
                />
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? (
                  <>
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Menyimpan...
                  </>
                ) : (
                  '✓ Simpan Logbook'
                )}
              </button>
            </form>
          </div>

          {/* Riwayat Logbook */}
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <span>📚</span>
              Riwayat Logbook
            </h3>

            {logbook.length === 0 ? (
              <div className="card text-center py-12">
                <span className="text-4xl block mb-2">📄</span>
                <p className="text-gray-600 dark:text-gray-400">Belum ada riwayat logbook</p>
              </div>
            ) : (
              <div className="space-y-3">
                {logbook.map((log) => (
                  <div key={log.id} className="card hover:shadow-lg transition">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-semibold text-primary-600 dark:text-primary-400 text-sm">
                        📅 {new Date(log.tanggal).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 text-sm whitespace-pre-wrap leading-relaxed">
                      {log.deskripsi_kegiatan}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}