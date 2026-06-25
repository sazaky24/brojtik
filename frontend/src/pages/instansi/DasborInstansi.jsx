import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function DasborInstansi() {
  const [daftarMahasiswa, setDaftarMahasiswa] = useState([]);
  const [mahasiswaTerpilih, setMahasiswaTerpilih] = useState(null);
  
  const [rencanaMagang, setRencanaMagang] = useState([]);
  const [logbook, setLogbook] = useState([]); // State baru untuk logbook
  const [tugasBaru, setTugasBaru] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchMahasiswa = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const instansiId = userData.user.id;

      const { data, error } = await supabase
        .from('pengajuan_magang')
        .select(`
          id, 
          status,
          instansi_id,
          profil_mahasiswa!mahasiswa_id ( 
            nim, 
            program_studi, 
            akun:profiles!user_id(nama_lengkap) 
          )
        `)
        .eq('status', 'Disetujui')
        .eq('instansi_id', instansiId);
        
      if (!error) {
        setDaftarMahasiswa(data || []);
      }
    };
    
    fetchMahasiswa();
  }, []);

  const pilihMahasiswa = async (pengajuan) => {
    setMahasiswaTerpilih(pengajuan);
    
    // 1. Tarik Internship Plan
    const { data: rencanaData } = await supabase
      .from('rencana_magang')
      .select('*')
      .eq('pengajuan_id', pengajuan.id)
      .order('created_at', { ascending: true });
    setRencanaMagang(rencanaData || []);

    // 2. Tarik Riwayat Logbook Mahasiswa (FUNGSI BARU)
    const { data: logbookData } = await supabase
      .from('logbook_magang')
      .select('*')
      .eq('pengajuan_id', pengajuan.id)
      .order('tanggal', { ascending: false });
    setLogbook(logbookData || []);
  };

  const tambahTugas = async (e) => {
    e.preventDefault();
    if (!tugasBaru.trim()) return;
    setLoading(true);

    const { data, error } = await supabase
      .from('rencana_magang')
      .insert([{ pengajuan_id: mahasiswaTerpilih.id, tugas_kegiatan: tugasBaru }])
      .select()
      .single();

    if (!error) {
      setRencanaMagang([...rencanaMagang, data]);
      setTugasBaru('');
    }
    setLoading(false);
  };

  const toggleTugas = async (idTugas, statusSaatIni) => {
    const { error } = await supabase
      .from('rencana_magang')
      .update({ is_selesai: !statusSaatIni })
      .eq('id', idTugas);

    if (!error) {
      setRencanaMagang(prev => 
        prev.map(tugas => tugas.id === idTugas ? { ...tugas, is_selesai: !statusSaatIni } : tugas)
      );
    }
  };

  return (
    <div className="card-elevated max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-2 dark:text-white">Dasbor Instansi - Monitoring Magang</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">Kelola internship plan dan pantau progress logbook mahasiswa</p>
      
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Kolom Kiri: Daftar Mahasiswa */}
        <div className="w-full lg:w-1/4 border-r border-gray-200 dark:border-gray-700 pr-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Mahasiswa Aktif</h3>
          <ul className="space-y-3">
            {daftarMahasiswa.map((mhs) => {
              const dataProfil = Array.isArray(mhs.profil_mahasiswa) ? mhs.profil_mahasiswa[0] : mhs.profil_mahasiswa;
              const namaLengkap = dataProfil?.akun?.nama_lengkap || 'Tanpa Nama';
              
              return (
                <li key={mhs.id}>
                  <button 
                    onClick={() => pilihMahasiswa(mhs)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition ${
                      mahasiswaTerpilih?.id === mhs.id 
                        ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500 dark:border-blue-400 shadow-md' 
                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                    }`}
                  >
                    <div className="font-semibold text-sm text-gray-900 dark:text-white">{namaLengkap}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">{dataProfil?.nim}</div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Kolom Kanan: Area Kerja Terbelah (Checklist & Logbook) */}
        <div className="w-full lg:w-3/4">
          {mahasiswaTerpilih ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
              
              {/* Bagian Checklist (Internship Plan) */}
              <div className="card p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">🎯 Kelola Internship Plan</h3>
                
                <form onSubmit={tambahTugas} className="flex flex-col gap-3 mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
                  <input 
                    type="text" 
                    value={tugasBaru}
                    onChange={(e) => setTugasBaru(e.target.value)}
                    placeholder="Ketik tugas baru..." 
                    className="input"
                  />
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="btn-primary"
                  >
                    {loading ? 'Menambah...' : 'Tambah Tugas'}
                  </button>
                </form>

                <div className="space-y-3 overflow-y-auto scrollbar-thin" style={{ maxHeight: '450px' }}>
                  {rencanaMagang.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400 italic">Belum ada tugas.</p>
                  ) : (
                    rencanaMagang.map((tugas) => (
                      <div key={tugas.id} className="flex items-start gap-3 p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                        <input 
                          type="checkbox" 
                          checked={tugas.is_selesai}
                          onChange={() => toggleTugas(tugas.id, tugas.is_selesai)}
                          className="mt-1 h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 rounded cursor-pointer"
                        />
                        <p className={`text-sm font-medium flex-1 ${tugas.is_selesai ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-800 dark:text-gray-200'}`}>
                          {tugas.tugas_kegiatan}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Bagian Logbook Mahasiswa (Baru Ditambahkan) */}
              <div className="card p-6 overflow-y-auto scrollbar-thin" style={{ maxHeight: '580px' }}>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">📝 Logbook Harian Mahasiswa</h3>
                <div className="space-y-4">
                  {logbook.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400 italic">Mahasiswa ini belum mengisi logbook.</p>
                  ) : (
                    logbook.map((log) => (
                      <div key={log.id} className="p-4 border-l-4 border-l-blue-500 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
                        <div className="font-bold text-xs text-blue-600 dark:text-blue-400 mb-2">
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
              Pilih mahasiswa di sebelah kiri untuk melihat dan mengelola data.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}