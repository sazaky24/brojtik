import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function FormPengajuan() {
  const [loadingData, setLoadingData] = useState(true);
  const [pengajuanAktif, setPengajuanAktif] = useState(null);

  const [pilihan1Tipe, setPilihan1Tipe] = useState('Dalam Negeri');
  const [pilihan1Lokasi, setPilihan1Lokasi] = useState('');
  const [pilihan2Tipe, setPilihan2Tipe] = useState('Dalam Negeri');
  const [pilihan2Lokasi, setPilihan2Lokasi] = useState('');
  const [dokumen, setDokumen] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  
  const [profilMahasiswaId, setProfilMahasiswaId] = useState(null);
  const [bebasSp, setBebasSp] = useState(false);

  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // 1. Ambil data profil mahasiswa
        const { data: profil } = await supabase
          .from('profil_mahasiswa')
          .select('id, bebas_sp')
          .eq('user_id', user.id)
          .single();

        if (profil) {
          setProfilMahasiswaId(profil.id);
          setBebasSp(profil.bebas_sp);

          // 2. PERBAIKAN: Ambil pengajuan TANPA limit atau filter status
          // Agar status apa pun (Disetujui/Ditolak/Menunggu) tetap terbaca
          const { data: pengajuan, error } = await supabase
            .from('pengajuan_magang')
            .select('*')
            .eq('mahasiswa_id', profil.id)
            .order('created_at', { ascending: false });

          if (error) {
            console.error("Terjadi masalah saat memuat data:", error.message);
          } else if (pengajuan && pengajuan.length > 0) {
            setPengajuanAktif(pengajuan[0]);
          } else {
            setPengajuanAktif(null); // Pastikan null jika memang belum ada data
          }
        }
      }
      setLoadingData(false);
    }
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoadingSubmit(true);

    if (!profilMahasiswaId) {
      alert("Error: Data profil mahasiswa Anda belum lengkap di database!");
      setLoadingSubmit(false); return;
    }

    // --- VALIDASI ALUR --- //
    if (pilihan1Tipe === 'Luar Negeri' && pilihan2Tipe === 'Luar Negeri') {
      alert("Sesuai aturan, Anda tidak boleh memilih Luar Negeri untuk kedua pilihan. Minimal 1 pilihan wajib di Dalam Negeri.");
      setLoadingSubmit(false); return;
    }

    if (pilihan1Lokasi.trim().toLowerCase() === pilihan2Lokasi.trim().toLowerCase()) {
      alert("Pilihan Prioritas 1 dan Pilihan 2 tidak boleh berada di kota/lokasi yang sama.");
      setLoadingSubmit(false); return;
    }

    const cekLuarMakassar = (tipe, lokasi) => tipe === 'Dalam Negeri' && lokasi.trim().toLowerCase() !== 'makassar';
    if (!bebasSp && (cekLuarMakassar(pilihan1Tipe, pilihan1Lokasi) || cekLuarMakassar(pilihan2Tipe, pilihan2Lokasi))) {
      alert("Anda memiliki riwayat SP. Penempatan Dalam Negeri hanya diperbolehkan di wilayah Kota Makassar.");
      setLoadingSubmit(false); return;
    }

    // --- PROSES SIMPAN --- //
    const isLuarNegeriAda = pilihan1Tipe === 'Luar Negeri' || pilihan2Tipe === 'Luar Negeri';

    const dataBaru = {
      mahasiswa_id: profilMahasiswaId,
      pilihan_1_tipe: pilihan1Tipe,
      pilihan_1_lokasi: pilihan1Lokasi,
      pilihan_2_tipe: pilihan2Tipe,
      pilihan_2_lokasi: pilihan2Lokasi,
      status_dokumen_ln: isLuarNegeriAda ? dokumen : false,
      status: 'Menunggu Verifikasi' // Default status saat pertama kali diajukan
    };

    const { error, data } = await supabase
      .from('pengajuan_magang')
      .insert([dataBaru])
      .select(); // Tambahkan .select() agar mengembalikan data yang baru di-insert

    if (error) {
      alert(`Gagal mengirim pengajuan: ${error.message}`);
    } else {
      alert("Sukses! Pengajuan lokasi magang Anda berhasil dikirim ke Program Studi.");
      // Langsung ubah tampilan layar dengan memasukkan data yang baru disimpan ke state aktif
      if (data && data.length > 0) {
        setPengajuanAktif(data[0]);
      }
    }
    setLoadingSubmit(false);
  };

  const isLuarNegeriTerpilih = pilihan1Tipe === 'Luar Negeri' || pilihan2Tipe === 'Luar Negeri';

  if (loadingData) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <svg className="w-8 h-8 animate-spin mx-auto mb-2 text-primary-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-gray-600 dark:text-gray-400">Memeriksa data pengajuan...</p>
        </div>
      </div>
    );
  }

  if (pengajuanAktif) {
    const getStatusBadge = () => {
      if (pengajuanAktif.status === 'Disetujui') return 'badge-success';
      if (pengajuanAktif.status === 'Ditolak') return 'badge-error';
      return 'badge-warning';
    };

    const getStatusMessage = () => {
      if (pengajuanAktif.status === 'Disetujui') return '✓ Lokasi Anda telah disetujui oleh Program Studi.';
      if (pengajuanAktif.status === 'Ditolak') return '✗ Pengajuan Anda ditolak. Silakan hubungi Program Studi.';
      return '⏳ Sedang menunggu verifikasi dari Admin Program Studi.';
    };

    return (
      <div>
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Status Pengajuan</h1>
          <p className="text-gray-600 dark:text-gray-400">Lihat status pengajuan lokasi magang Anda</p>
        </div>

        <div className="card-elevated max-w-2xl mb-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Status Saat Ini</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Diajukan: {new Date(pengajuanAktif.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <span className={`badge ${getStatusBadge()} text-base`}>
              {pengajuanAktif.status}
            </span>
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300 mb-6 p-4 rounded-lg bg-gray-100/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
            {getStatusMessage()}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white text-lg">📍 Pilihan Prioritas 1</h3>
              <span className="text-2xl">1️⃣</span>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Tipe</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {pengajuanAktif.pilihan_1_tipe}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Lokasi</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {pengajuanAktif.pilihan_1_lokasi}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white text-lg">📍 Pilihan 2 (Cadangan)</h3>
              <span className="text-2xl">2️⃣</span>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Tipe</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {pengajuanAktif.pilihan_2_tipe}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Lokasi</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {pengajuanAktif.pilihan_2_lokasi}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Pengajuan Lokasi Magang</h1>
        <p className="text-gray-600 dark:text-gray-400">Pilih 2 lokasi penempatan magang Anda</p>
      </div>

      <div className="card-elevated max-w-3xl">
        <div className="mb-6">
          <p className="text-sm text-gray-600 dark:text-gray-400 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg p-4">
            💡 Pilih 2 lokasi penempatan magang Anda. Penempatan industri akan ditentukan oleh Program Studi berdasarkan lokasi yang Anda pilih.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="p-5 rounded-xl border-2 border-primary-200 dark:border-primary-800 bg-primary-50 dark:bg-primary-900/10">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <span className="badge">1</span>
              Pilihan Prioritas 1
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <select 
                className="input col-span-1"
                value={pilihan1Tipe} 
                onChange={(e) => setPilihan1Tipe(e.target.value)}
              >
                <option value="Dalam Negeri">Dalam Negeri</option>
                <option value="Luar Negeri">Luar Negeri</option>
              </select>
              <input 
                type="text" 
                required
                className="input col-span-2"
                placeholder={pilihan1Tipe === 'Dalam Negeri' ? 'Nama Kota (e.g., Makassar, Bali)' : 'Nama Negara (e.g., Jepang)'}
                value={pilihan1Lokasi} 
                onChange={(e) => setPilihan1Lokasi(e.target.value)}
              />
            </div>
          </div>

          <div className="divider"></div>

          <div className="p-5 rounded-xl border-2 border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <span className="badge">2</span>
              Pilihan 2 (Cadangan)
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <select 
                className="input col-span-1"
                value={pilihan2Tipe} 
                onChange={(e) => setPilihan2Tipe(e.target.value)}
              >
                <option value="Dalam Negeri">Dalam Negeri</option>
                <option value="Luar Negeri">Luar Negeri</option>
              </select>
              <input 
                type="text" 
                required
                className="input col-span-2"
                placeholder={pilihan2Tipe === 'Dalam Negeri' ? 'Nama Kota (e.g., Jakarta, Bandung)' : 'Nama Negara (e.g., Malaysia)'}
                value={pilihan2Lokasi} 
                onChange={(e) => setPilihan2Lokasi(e.target.value)}
              />
            </div>
          </div>

          {isLuarNegeriTerpilih && (
            <div className="p-4 rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800">
              <label className="flex items-start gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  required 
                  checked={dokumen} 
                  onChange={(e) => setDokumen(e.target.checked)}
                  className="mt-1 h-5 w-5 text-primary-600 border-gray-300 rounded cursor-pointer"
                />
                <span className="text-sm text-amber-900 dark:text-amber-100 font-medium">
                  Karena Anda memilih opsi Luar Negeri, Anda <strong>WAJIB</strong> bersedia mengurus dokumen keberangkatan (Paspor, Visa, dll) secara mandiri.
                </span>
              </label>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button 
              type="submit" 
              disabled={loadingSubmit}
              className="btn-primary flex-1 text-base font-semibold"
            >
              {loadingSubmit ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Validasi & Mengirim...
                </>
              ) : (
                '✓ Kirim Pengajuan'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}