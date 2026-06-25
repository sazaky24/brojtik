import { useMemo, useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function ManajemenInstansi() {
  const [instansi, setInstansi] = useState([]);
  const [formData, setFormData] = useState({ nama_perusahaan: '', alamat: '', kompetensi: '' });
  const [kataKunci, setKataKunci] = useState('');

  // Pindahkan fungsi langsung ke dalam useEffect agar tidak ada variabel eksternal yang dipantau
  useEffect(() => {
    const fetchInstansi = async () => {
      const { data } = await supabase.from('profil_instansi').select('*');
      if (data) setInstansi(data);
    };

    fetchInstansi();
  }, []); // Array kosong berarti hanya jalan 1x saat komponen muncul

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('profil_instansi').insert([formData]);
    if (!error) {
      setFormData({ nama_perusahaan: '', alamat: '', kompetensi: '' });
      // Panggil ulang fetch di sini untuk memperbarui tampilan
      const { data } = await supabase.from('profil_instansi').select('*');
      if (data) setInstansi(data);
    } else {
      alert("Gagal menambah data: " + error.message);
    }
  };

  const instansiTersaring = useMemo(() => {
    const keyword = kataKunci.trim().toLowerCase();
    if (!keyword) return instansi;

    return instansi.filter((item) =>
      [
        item.nama_perusahaan,
        item.alamat,
        item.kompetensi,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(keyword)
    );
  }, [instansi, kataKunci]);

  return (
    <div className="card-elevated">
      <h1 className="text-3xl font-bold mb-2 dark:text-white">Daftar Instansi Mitra</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">Kelola data instansi mitra untuk program magang</p>
      
      <form onSubmit={handleSubmit} className="mb-8 border-b border-gray-200 dark:border-gray-700 pb-8 space-y-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Tambah Instansi Baru</h3>
        
        <div>
          <label className="label">Nama Perusahaan</label>
          <input 
            className="input"
            placeholder="Nama Perusahaan" 
            value={formData.nama_perusahaan} 
            onChange={e => setFormData({...formData, nama_perusahaan: e.target.value})} 
            required 
          />
        </div>
        
        <div>
          <label className="label">Alamat</label>
          <input 
            className="input"
            placeholder="Alamat" 
            value={formData.alamat} 
            onChange={e => setFormData({...formData, alamat: e.target.value})} 
          />
        </div>
        
        <div>
          <label className="label">Kompetensi Utama</label>
          <input 
            className="input"
            placeholder="Kompetensi Utama (e.g. IT, Perhotelan)" 
            value={formData.kompetensi} 
            onChange={e => setFormData({...formData, kompetensi: e.target.value})} 
          />
        </div>
        
        <button className="btn-primary w-full">Tambah Instansi</button>
      </form>

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="w-full md:max-w-md">
          <label htmlFor="cari-instansi" className="label">
            Cari Instansi
          </label>
          <input
            id="cari-instansi"
            type="search"
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
            placeholder="Cari nama perusahaan, alamat, atau kompetensi"
            className="input"
          />
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Menampilkan {instansiTersaring.length} dari {instansi.length} instansi
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-900 dark:bg-gray-950 text-white">
            <tr>
              <th className="p-4 text-left font-semibold">Nama Perusahaan</th>
              <th className="p-4 text-left font-semibold">Alamat</th>
              <th className="p-4 text-left font-semibold">Kompetensi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {instansiTersaring.length === 0 && (
              <tr>
                <td colSpan="3" className="p-6 text-center text-sm text-gray-500 dark:text-gray-400">
                  Tidak ada instansi yang cocok dengan pencarian.
                </td>
              </tr>
            )}

            {instansiTersaring.map(item => (
              <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="p-4 font-medium text-gray-900 dark:text-white">{item.nama_perusahaan}</td>
                <td className="p-4 text-gray-700 dark:text-gray-300">{item.alamat}</td>
                <td className="p-4 text-gray-700 dark:text-gray-300">{item.kompetensi}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
