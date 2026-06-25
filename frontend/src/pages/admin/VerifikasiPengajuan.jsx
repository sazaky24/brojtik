import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function VerifikasiPengajuan() {
  const [daftarPengajuan, setDaftarPengajuan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [kataKunci, setKataKunci] = useState('');

  // Mengambil data HANYA saat halaman pertama kali dibuka
  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      const { data, error } = await supabase
        .from('pengajuan_magang')
        // Menambahkan !mahasiswa_id untuk mencegah konflik relasi (Error 500)
        .select(`
          *,
          profil_mahasiswa!mahasiswa_id ( nim, program_studi )
        `)
        .order('created_at', { ascending: false });

      if (isMounted) {
        if (!error) {
          setDaftarPengajuan(data || []);
        } else {
          console.error("Gagal memuat data pengajuan:", error.message);
        }
        setLoading(false);
      }
    };

    loadData();

    // Cleanup function
    return () => {
      isMounted = false;
    };
  }, []);

  // Fungsi untuk Admin mengubah status
  const ubahStatus = async (id, statusBaru) => {
    const konfirmasi = window.confirm(`Yakin ingin mengubah status menjadi ${statusBaru}?`);
    if (!konfirmasi) return;

    // 1. Panggil Supabase dan tunggu benar-benar selesai
    const { error } = await supabase
      .from('pengajuan_magang')
      .update({ status: statusBaru })
      .eq('id', id);

    if (error) {
      alert('Gagal mengubah status di database: ' + error.message);
    } else {
      // 2. Berhasil, sekarang baru update UI
      alert('Status berhasil diperbarui!');
      
      // 3. Paksa pengambilan data terbaru dari database (Re-fetch)
      // Pastikan !mahasiswa_id juga ditambahkan di sini
      const { data: dataBaru } = await supabase
        .from('pengajuan_magang')
        .select(`*, profil_mahasiswa!mahasiswa_id ( nim, program_studi )`)
        .order('created_at', { ascending: false });
        
      setDaftarPengajuan(dataBaru || []);
    }
  };

  const daftarPengajuanTersaring = useMemo(() => {
    const keyword = kataKunci.trim().toLowerCase();
    if (!keyword) return daftarPengajuan;

    return daftarPengajuan.filter((item) => {
      const mhs = Array.isArray(item.profil_mahasiswa)
        ? item.profil_mahasiswa[0]
        : item.profil_mahasiswa;

      return [
        mhs?.nim,
        mhs?.program_studi,
        item.pilihan_1_lokasi,
        item.pilihan_1_tipe,
        item.pilihan_2_lokasi,
        item.pilihan_2_tipe,
        item.status,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(keyword);
    });
  }, [daftarPengajuan, kataKunci]);

  if (loading) return <p className="p-6 text-gray-500 dark:text-gray-400">Memuat data pengajuan...</p>;

  return (
    <div className="card-elevated">
      <h1 className="text-3xl font-bold mb-2 dark:text-white">Verifikasi Pengajuan Magang</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">Kelola dan verifikasi pengajuan magang dari mahasiswa</p>

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="w-full md:max-w-md">
          <label htmlFor="cari-pengajuan" className="label">
            Cari Pengajuan
          </label>
          <input
            id="cari-pengajuan"
            type="search"
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
            placeholder="Cari NIM, prodi, lokasi, tipe, atau status"
            className="input"
          />
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Menampilkan {daftarPengajuanTersaring.length} dari {daftarPengajuan.length} pengajuan
        </p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-900 dark:bg-gray-950 text-white">
            <tr>
              <th className="py-3 px-4 text-left text-sm font-semibold">NIM & Prodi</th>
              <th className="py-3 px-4 text-left text-sm font-semibold">Prioritas 1</th>
              <th className="py-3 px-4 text-left text-sm font-semibold">Prioritas 2 (Cadangan)</th>
              <th className="py-3 px-4 text-center text-sm font-semibold">Status</th>
              <th className="py-3 px-4 text-center text-sm font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {daftarPengajuanTersaring.length === 0 && (
              <tr>
                <td colSpan="5" className="py-6 px-4 text-center text-sm text-gray-500 dark:text-gray-400">
                  Tidak ada pengajuan yang cocok dengan pencarian.
                </td>
              </tr>
            )}

            {daftarPengajuanTersaring.map((item) => {
              const mhs = Array.isArray(item.profil_mahasiswa) ? item.profil_mahasiswa[0] : item.profil_mahasiswa;

              return (
                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-3 px-4">
                    <div className="text-sm text-gray-900 dark:text-white font-bold">{mhs?.nim || 'Tidak diketahui'}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{mhs?.program_studi || '-'}</div>
                  </td>
                  
                  <td className="py-3 px-4">
                    <div className="text-sm font-semibold text-blue-700 dark:text-blue-400">{item.pilihan_1_lokasi}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{item.pilihan_1_tipe}</div>
                  </td>
                  
                  <td className="py-3 px-4">
                    <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">{item.pilihan_2_lokasi}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{item.pilihan_2_tipe}</div>
                  </td>

                  <td className="py-3 px-4 text-center">
                    <span className={`badge ${
                      item.status === 'Disetujui' ? 'badge-success' : 
                      item.status === 'Ditolak' ? 'badge-error' : 'badge-warning'
                    }`}>
                      {item.status}
                    </span>
                  </td>

                  <td className="py-3 px-4 flex justify-center gap-2">
                    <button 
                      onClick={() => ubahStatus(item.id, 'Disetujui')}
                      className="btn-primary btn-small"
                    >
                      Setujui
                    </button>
                    <button 
                      onClick={() => ubahStatus(item.id, 'Ditolak')}
                      className="btn-danger btn-small"
                    >
                      Tolak
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
