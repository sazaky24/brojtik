import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function DasborDosen() {
  const [daftarBimbingan, setDaftarBimbingan] = useState([]);
  const [mahasiswaTerpilih, setMahasiswaTerpilih] = useState(null);
  
  const [rencanaMagang, setRencanaMagang] = useState([]);
  const [logbook, setLogbook] = useState([]);

  // 1. Ambil daftar mahasiswa bimbingan yang magangnya disetujui (Metode 2 Langkah)
  useEffect(() => {
    const fetchMahasiswaBimbingan = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const dosenId = userData.user.id;

      // LANGKAH 1: Tarik data profil mahasiswa yang dibimbing dosen ini
      const { data: profilMhsData, error: errProfil } = await supabase
        .from('profil_mahasiswa')
        .select(`
          id,
          nim,
          akun:profiles!user_id(nama_lengkap)
        `)
        .eq('dosen_pa_id', dosenId);

      if (errProfil) {
        console.error("Error menarik data profil:", errProfil.message);
        return;
      }

      // Jika dosen ini belum punya mahasiswa bimbingan sama sekali
      if (!profilMhsData || profilMhsData.length === 0) {
        setDaftarBimbingan([]);
        return;
      }

      // Kumpulkan ID dari mahasiswa-mahasiswa tersebut
      const mhsIds = profilMhsData.map((mhs) => mhs.id);

      // LANGKAH 2: Tarik pengajuan magang dari mahasiswa-mahasiswa di atas
      const { data: pengajuanData, error: errPengajuan } = await supabase
        .from('pengajuan_magang')
        .select(`
          id, 
          mahasiswa_id,
          instansi:profiles!instansi_id(nama_lengkap)
        `)
        .eq('status', 'Disetujui')
        .in('mahasiswa_id', mhsIds); // Filter: pastikan ID mahasiswanya ada di daftar mhsIds

      if (errPengajuan) {
        console.error("Error menarik data pengajuan:", errPengajuan.message);
        return;
      }

      // LANGKAH 3: Gabungkan datanya agar rapi untuk ditampilkan di UI
      const daftarGabungan = pengajuanData.map(pengajuan => {
        // Cocokkan data pengajuan dengan data profilnya
        const profil = profilMhsData.find(p => p.id === pengajuan.mahasiswa_id);
        return {
          id: pengajuan.id,
          instansi: pengajuan.instansi,
          profil_mahasiswa: profil
        };
      });

      setDaftarBimbingan(daftarGabungan);
    };
    
    fetchMahasiswaBimbingan();
  }, []);

  // 2. Ambil data Internship Plan dan Logbook saat nama mahasiswa diklik
  const lihatDetailMahasiswa = async (pengajuan) => {
    setMahasiswaTerpilih(pengajuan);

    // Tarik Internship Plan
    const { data: rencanaData } = await supabase
      .from('rencana_magang')
      .select('*')
      .eq('pengajuan_id', pengajuan.id)
      .order('created_at', { ascending: true });
    setRencanaMagang(rencanaData || []);

    // Tarik Riwayat Logbook
    const { data: logbookData } = await supabase
      .from('logbook_magang')
      .select('*')
      .eq('pengajuan_id', pengajuan.id)
      .order('tanggal', { ascending: false });
    setLogbook(logbookData || []);
  };

  return (
    <div className="card-elevated max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-2 dark:text-white">Monitoring Magang Mahasiswa</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">Pantau perkembangan dan rencana magang mahasiswa bimbingan Anda</p>
      
      <div className="flex flex-col md:flex-row gap-8">
        {/* Kolom Kiri: Daftar Mahasiswa Bimbingan */}
        <div className="w-full md:w-1/3 border-r border-gray-200 dark:border-gray-700 pr-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Mahasiswa Bimbingan</h3>
          {daftarBimbingan.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400 italic">Belum ada mahasiswa bimbingan yang aktif magang.</p>
          ) : (
            <ul className="space-y-3">
              {daftarBimbingan.map((mhs) => {
                const dataProfil = Array.isArray(mhs.profil_mahasiswa) ? mhs.profil_mahasiswa[0] : mhs.profil_mahasiswa;
                const namaInstansi = mhs.instansi?.nama_lengkap || 'Instansi Belum Ditentukan';
                
                return (
                  <li key={mhs.id}>
                    <button 
                      onClick={() => lihatDetailMahasiswa(mhs)}
                      className={`w-full text-left p-4 rounded-lg border-2 transition ${
                        mahasiswaTerpilih?.id === mhs.id 
                          ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500 dark:border-indigo-400 shadow-md' 
                          : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                      }`}
                    >
                      <div className="font-semibold text-sm text-gray-900 dark:text-white">{dataProfil?.akun?.nama_lengkap || 'Tanpa Nama'}</div>
                      <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">NIM: {dataProfil?.nim}</div>
                      <div className="text-xs text-indigo-600 dark:text-indigo-400 mt-2">🏢 {namaInstansi}</div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Kolom Kanan: Tampilan Split (Internship Plan & Logbook) */}
        <div className="w-full md:w-2/3">
          {mahasiswaTerpilih ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
              
              {/* Kolom 1: Internship Plan (Kiri) */}
              <div className="card p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">🎯 Internship Plan</h3>
                <div className="space-y-4">
                  {rencanaMagang.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400 italic">Instansi belum memberikan target.</p>
                  ) : (
                    rencanaMagang.map((tugas) => (
                      <div key={tugas.id} className="flex items-start gap-3 text-sm bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                        <span className="mt-0.5 text-lg">{tugas.is_selesai ? '✅' : '⏳'}</span>
                        <span className={`flex-1 ${tugas.is_selesai ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300 font-medium'}`}>
                          {tugas.tugas_kegiatan}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Kolom 2: Riwayat Logbook (Kanan) */}
              <div className="card p-6 overflow-y-auto scrollbar-thin" style={{ maxHeight: '600px' }}>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">📝 Logbook Harian</h3>
                <div className="space-y-4">
                  {logbook.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400 italic">Mahasiswa belum mengisi logbook.</p>
                  ) : (
                    logbook.map((log) => (
                      <div key={log.id} className="p-4 border-l-4 border-l-indigo-500 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
                        <div className="font-bold text-xs text-indigo-600 dark:text-indigo-400 mb-2">
                          {new Date(log.tanggal).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{log.deskripsi_kegiatan}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400 dark:text-gray-500 italic bg-gray-50 dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
              Pilih mahasiswa di sebelah kiri untuk melihat laporan magangnya.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}