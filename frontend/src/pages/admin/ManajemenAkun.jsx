import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabaseClient';

const FORM_AKUN_AWAL = {
  email: '',
  password: '',
  namaLengkap: '',
  role: 'mahasiswa',
  nim: '',
  programStudi: '',
  semester: '1',
  bebasSp: true,
};

const ROLE_OPTIONS = [
  { value: 'mahasiswa', label: 'Mahasiswa' },
  { value: 'dosen', label: 'Dosen' },
  { value: 'admin', label: 'Admin' },
  { value: 'instansi', label: 'Instansi' },
];

const buatSignupClient = () =>
  createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

export default function ManajemenAkun() {
  const [daftarAkun, setDaftarAkun] = useState([]);
  const [daftarDosen, setDaftarDosen] = useState([]); // State baru untuk daftar Dosen
  const [formAkun, setFormAkun] = useState(FORM_AKUN_AWAL);
  const [loadingTambahAkun, setLoadingTambahAkun] = useState(false);
  const [kataKunci, setKataKunci] = useState('');

  useEffect(() => {
    let ignore = false;

    // 1. Tarik data akun dengan spesifikasi !user_id agar tidak error 500
    const akunRequest = supabase
      .from('profiles')
      .select(`
        *,
        profil_mahasiswa!user_id ( nim, program_studi, bebas_sp, dosen_pa_id )
      `)
      .order('created_at', { ascending: false });

    // 2. Tarik data dosen untuk kebutuhan dropdown
    const dosenRequest = supabase
      .from('profiles')
      .select('id, nama_lengkap')
      .eq('role', 'dosen');

    Promise.all([akunRequest, dosenRequest]).then(([akunResult, dosenResult]) => {
      if (ignore) return;

      const { data: akunData, error: akunError } = akunResult;
      const { data: dosenData, error: dosenError } = dosenResult;

      if (!akunError) {
        setDaftarAkun(akunData || []);
      } else {
        console.error("Gagal menarik data akun:", akunError.message);
      }

      if (!dosenError) {
        setDaftarDosen(dosenData || []);
      } else {
        console.error("Gagal menarik data dosen:", dosenError.message);
      }
    });

    return () => {
      ignore = true;
    };
  }, []);

  const handleFormAkunChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormAkun((prevData) => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const tambahAkun = async (e) => {
    e.preventDefault();
    setLoadingTambahAkun(true);

    const email = formAkun.email.trim();
    const namaLengkap = formAkun.namaLengkap.trim();
    const nim = formAkun.nim.trim();
    const programStudi = formAkun.programStudi.trim();

    try {
      const signupClient = buatSignupClient();
      const { data: authData, error: authError } = await signupClient.auth.signUp({
        email,
        password: formAkun.password,
      });

      if (authError) {
        alert('Gagal membuat akun: ' + authError.message);
        return;
      }

      if (!authData.user) {
        alert('Gagal membuat akun: data user tidak ditemukan.');
        return;
      }

      if (authData.user.identities && authData.user.identities.length === 0) {
        alert('Email ini sudah terdaftar atau sedang menunggu konfirmasi.');
        return;
      }

      const profilBaru = {
        id: authData.user.id,
        email,
        nama_lengkap: namaLengkap,
        role: formAkun.role,
      };

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .insert([profilBaru])
        .select()
        .single();

      if (profileError) {
        alert('Akun auth berhasil dibuat, tetapi gagal menyimpan profil: ' + profileError.message);
        return;
      }

      let profilMahasiswaBaru = null;
      if (formAkun.role === 'mahasiswa') {
        const { data: mhsData, error: mhsError } = await supabase
          .from('profil_mahasiswa')
          .insert([
            {
              user_id: authData.user.id,
              nim,
              program_studi: programStudi,
              semester: Number(formAkun.semester),
              bebas_sp: formAkun.bebasSp,
            },
          ])
          .select('nim, program_studi, bebas_sp, dosen_pa_id')
          .single();

        if (mhsError) {
          alert('Profil berhasil dibuat, tetapi data mahasiswa gagal disimpan: ' + mhsError.message);
          return;
        }

        profilMahasiswaBaru = mhsData;
      }

      const akunBaru = {
        ...profileData,
        profil_mahasiswa: profilMahasiswaBaru ? [profilMahasiswaBaru] : [],
      };

      setDaftarAkun((prevData) => [akunBaru, ...prevData]);

      if (formAkun.role === 'dosen') {
        setDaftarDosen((prevData) => [
          { id: profileData.id, nama_lengkap: profileData.nama_lengkap },
          ...prevData,
        ]);
      }

      setFormAkun(FORM_AKUN_AWAL);
      alert('Akun berhasil ditambahkan!');
    } catch (error) {
      alert('Terjadi kesalahan saat menambah akun: ' + error.message);
    } finally {
      setLoadingTambahAkun(false);
    }
  };

  const ubahRole = async (id, roleBaru) => {
    const konfirmasi = window.confirm(`Yakin ingin mengubah role akun ini menjadi ${roleBaru}?`);
    if (!konfirmasi) return;

    const { error } = await supabase.from('profiles').update({ role: roleBaru }).eq('id', id);

    if (error) {
      alert('Gagal mengubah role: ' + error.message);
    } else {
      alert('Role berhasil diperbarui!');
      setDaftarAkun((prevData) => 
        prevData.map((akun) => akun.id === id ? { ...akun, role: roleBaru } : akun)
      );
    }
  };

  const ubahStatusSP = async (userId, isBebasSp) => {
    const statusTeks = isBebasSp ? "Bebas SP" : "Kena SP (Dibatasi di Makassar)";
    const konfirmasi = window.confirm(`Ubah status mahasiswa ini menjadi: ${statusTeks}?`);
    if (!konfirmasi) return;

    const { error } = await supabase.from('profil_mahasiswa').update({ bebas_sp: isBebasSp }).eq('user_id', userId);

    if (error) {
      alert('Gagal mengubah status SP: ' + error.message);
    } else {
      alert('Status SP berhasil diperbarui!');
      setDaftarAkun((prevData) => 
        prevData.map((akun) => {
          if (akun.id === userId && akun.profil_mahasiswa) {
            const profilMhs = Array.isArray(akun.profil_mahasiswa) 
              ? [{ ...akun.profil_mahasiswa[0], bebas_sp: isBebasSp }]
              : { ...akun.profil_mahasiswa, bebas_sp: isBebasSp };
            return { ...akun, profil_mahasiswa: profilMhs };
          }
          return akun;
        })
      );
    }
  };

  // FUNGSI BARU: Untuk menetapkan Dosen PA ke mahasiswa
  const assignDosenPA = async (userId, dosenId) => {
    const { error } = await supabase
      .from('profil_mahasiswa')
      .update({ dosen_pa_id: dosenId })
      .eq('user_id', userId);

    if (error) {
      alert("Gagal menetapkan dosen: " + error.message);
    } else {
      alert("Dosen PA berhasil ditetapkan!");
      // Update state lokal agar tampilan langsung berubah tanpa refresh
      setDaftarAkun((prevData) => 
        prevData.map((akun) => {
          if (akun.id === userId && akun.profil_mahasiswa) {
            const profilMhs = Array.isArray(akun.profil_mahasiswa) 
              ? [{ ...akun.profil_mahasiswa[0], dosen_pa_id: dosenId }]
              : { ...akun.profil_mahasiswa, dosen_pa_id: dosenId };
            return { ...akun, profil_mahasiswa: profilMhs };
          }
          return akun;
        })
      );
    }
  };

  const hapusAkun = async (id, nama) => {
    const konfirmasi = window.confirm(`PERINGATAN! Yakin ingin menghapus akun "${nama || 'ini'}" secara permanen? Semua data pengajuan mahasiswa ini juga akan hilang.`);
    if (!konfirmasi) return;

    const { error } = await supabase.rpc('hapus_pengguna', { target_user_id: id });

    if (error) {
      alert('Gagal menghapus akun: ' + error.message);
    } else {
      alert('Akun berhasil dihapus secara permanen dari sistem!');
      setDaftarAkun((prevData) => prevData.filter((akun) => akun.id !== id));
    }
  };

  const daftarAkunTersaring = useMemo(() => {
    const keyword = kataKunci.trim().toLowerCase();
    if (!keyword) return daftarAkun;

    return daftarAkun.filter((akun) => {
      const profilMhs = Array.isArray(akun.profil_mahasiswa)
        ? akun.profil_mahasiswa[0]
        : akun.profil_mahasiswa;

      return [
        akun.nama_lengkap,
        akun.email,
        akun.role,
        profilMhs?.nim,
        profilMhs?.program_studi,
        profilMhs ? (profilMhs.bebas_sp ? 'bebas sp' : 'kena sp') : null,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(keyword);
    });
  }, [daftarAkun, kataKunci]);

  return (
    <div className="card-elevated">
      <h1 className="text-3xl font-bold mb-2 dark:text-white">Manajemen Akun Pengguna</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">Kelola akun pengguna, role, dan status</p>

      <form onSubmit={tambahAkun} className="mb-8 border-b border-gray-200 dark:border-gray-700 pb-8">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Tambah Akun Baru</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label className="label">Nama Lengkap</label>
            <input
              type="text"
              name="namaLengkap"
              value={formAkun.namaLengkap}
              onChange={handleFormAkunChange}
              required
              className="input"
            />
          </div>

          <div>
            <label className="label">Email</label>
            <input
              type="email"
              name="email"
              value={formAkun.email}
              onChange={handleFormAkunChange}
              required
              className="input"
            />
          </div>

          <div>
            <label className="label">Password</label>
            <input
              type="password"
              name="password"
              value={formAkun.password}
              onChange={handleFormAkunChange}
              minLength="6"
              required
              placeholder="Minimal 6 karakter"
              className="input"
            />
          </div>

          <div>
            <label className="label">Role</label>
            <select
              name="role"
              value={formAkun.role}
              onChange={handleFormAkunChange}
              className="input"
            >
              {ROLE_OPTIONS.map((role) => (
                <option key={role.value} value={role.value}>{role.label}</option>
              ))}
            </select>
          </div>
        </div>

        {formAkun.role === 'mahasiswa' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            <div>
              <label className="label">NIM</label>
              <input
                type="text"
                name="nim"
                value={formAkun.nim}
                onChange={handleFormAkunChange}
                required
                className="input"
              />
            </div>

            <div>
              <label className="label">Program Studi</label>
              <input
                type="text"
                name="programStudi"
                value={formAkun.programStudi}
                onChange={handleFormAkunChange}
                required
                className="input"
              />
            </div>

            <div>
              <label className="label">Semester</label>
              <input
                type="number"
                name="semester"
                value={formAkun.semester}
                onChange={handleFormAkunChange}
                required
                min="1"
                max="14"
                className="input"
              />
            </div>

            <label className="md:col-span-3 flex items-center gap-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                name="bebasSp"
                checked={formAkun.bebasSp}
                onChange={handleFormAkunChange}
                className="h-5 w-5 text-blue-600 border-gray-300 dark:border-gray-600 rounded cursor-pointer"
              />
              Bebas SP
            </label>
          </div>
        )}

        <div className="mt-8 flex justify-end">
          <button
            type="submit"
            disabled={loadingTambahAkun}
            className="btn-primary"
          >
            {loadingTambahAkun ? 'Menambahkan...' : 'Tambah Akun'}
          </button>
        </div>
      </form>

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="w-full md:max-w-md">
          <label htmlFor="cari-akun" className="label">
            Cari Akun
          </label>
          <input
            id="cari-akun"
            type="search"
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
            placeholder="Cari nama, email, role, NIM, atau prodi"
            className="input"
          />
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Menampilkan {daftarAkunTersaring.length} dari {daftarAkun.length} akun
        </p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-900 dark:bg-gray-950 text-white">
            <tr>
              <th className="py-3 px-4 text-left text-sm font-semibold">Nama Lengkap</th>
              <th className="py-3 px-4 text-left text-sm font-semibold">Email</th>
              <th className="py-3 px-4 text-center text-sm font-semibold">Hak Akses</th>
              <th className="py-3 px-4 text-center text-sm font-semibold">Status SP</th>
              <th className="py-3 px-4 text-center text-sm font-semibold">Dosen PA</th>
              <th className="py-3 px-4 text-center text-sm font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {daftarAkunTersaring.length === 0 && (
              <tr>
                <td colSpan="6" className="py-6 px-4 text-center text-sm text-gray-500 dark:text-gray-400">
                  Tidak ada akun yang cocok dengan pencarian.
                </td>
              </tr>
            )}

            {daftarAkunTersaring.map((akun) => {
              const isMahasiswa = akun.role === 'mahasiswa';
              const adaProfilMhs = akun.profil_mahasiswa && (!Array.isArray(akun.profil_mahasiswa) || akun.profil_mahasiswa.length > 0);
              const dataMhs = adaProfilMhs ? (Array.isArray(akun.profil_mahasiswa) ? akun.profil_mahasiswa[0] : akun.profil_mahasiswa) : null;
              
              return (
                <tr key={akun.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-3 px-4 text-sm text-gray-900 dark:text-white font-medium">
                    {akun.nama_lengkap || 'Belum diatur'}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">{akun.email}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`badge ${
                      akun.role === 'admin' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' : 
                      akun.role === 'instansi' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'badge-success'
                    } uppercase text-xs`}>
                      {akun.role}
                    </span>
                  </td>
                  
                  <td className="py-3 px-4 text-center">
                    {isMahasiswa ? (
                      dataMhs ? (
                        <select 
                          className={`text-sm rounded px-3 py-1.5 font-semibold focus:outline-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 ${
                            dataMhs.bebas_sp ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                          }`}
                          value={dataMhs.bebas_sp ? 'bebas' : 'sp'}
                          onChange={(e) => ubahStatusSP(akun.id, e.target.value === 'bebas')}
                        >
                          <option value="bebas">Bebas SP</option>
                          <option value="sp">Kena SP</option>
                        </select>
                      ) : (
                        <span className="text-red-500 text-xs italic font-semibold">Profil Belum Lengkap</span>
                      )
                    ) : (
                      <span className="text-gray-400 dark:text-gray-500 text-xs italic">-</span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-center">
                    {isMahasiswa && dataMhs ? (
                      <select 
                        className="input text-sm py-1.5"
                        value={dataMhs.dosen_pa_id || ""}
                        onChange={(e) => assignDosenPA(akun.id, e.target.value)}
                      >
                        <option value="">Pilih Dosen PA...</option>
                        {daftarDosen.map(d => (
                          <option key={d.id} value={d.id}>{d.nama_lengkap}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-gray-400 dark:text-gray-500 text-xs italic">-</span>
                    )}
                  </td>

                  <td className="py-3 px-4 flex justify-center items-center gap-2">
                    <select 
                      className="input text-sm py-1.5"
                      value=""
                      onChange={(e) => { if(e.target.value) ubahRole(akun.id, e.target.value); }}
                    >
                      <option value="" disabled>Ubah Role...</option>
                      <option value="mahasiswa">Mahasiswa</option>
                      <option value="dosen">Dosen</option>
                      <option value="admin">Admin</option>
                      <option value="instansi">Instansi</option>
                    </select>

                    <button 
                      onClick={() => hapusAkun(akun.id, akun.nama_lengkap)}
                      className="btn-danger btn-small"
                      title="Hapus Permanen"
                    >
                      Hapus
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
