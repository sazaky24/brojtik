import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    namaLengkap: '',
    nim: '',
    programStudi: '',
    semester: '5'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (formData.password !== formData.confirmPassword) {
      setError('Password tidak cocok!');
      setLoading(false);
      return;
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
    });

    if (authError) {
      setError(`Gagal mendaftar: ${authError.message}`);
      setLoading(false);
      return;
    }

    if (authData.user) {
      const { error: profileError } = await supabase.from('profiles').insert([
        { 
          id: authData.user.id, 
          email: formData.email, 
          nama_lengkap: formData.namaLengkap, 
          role: 'mahasiswa' 
        }
      ]);

      const { error: mhsError } = await supabase.from('profil_mahasiswa').insert([
        { 
          user_id: authData.user.id, 
          nim: formData.nim, 
          program_studi: formData.programStudi, 
          semester: Number(formData.semester),
          bebas_sp: true
        }
      ]);

      if (profileError || mhsError) {
        setError(`Gagal simpan profil: ${profileError?.message || mhsError?.message}`);
      } else {
        setSuccess('Pendaftaran berhasil! Mengalihkan ke login...');
        setTimeout(() => navigate('/'), 2000);
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center px-4 py-12">
      {/* Decorative blurs */}
      <div className="absolute top-0 -left-40 w-80 h-80 bg-primary-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 dark:opacity-10"></div>
      <div className="absolute -bottom-8 right-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 dark:opacity-10"></div>
      
      <div className="relative w-full max-w-md">
        <div className="glass rounded-3xl p-8 md:p-10 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="mb-4 flex justify-center">
              <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-white text-2xl">✍️</span>
              </div>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-blue-600 bg-clip-text text-transparent mb-2">
              Daftar Akun
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Bergabunglah dengan sistem magang kami</p>
          </div>

          {/* Alerts */}
          {error && (
            <div className="p-3 mb-4 rounded-lg text-sm font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 animate-fade-in">
              ❌ {error}
            </div>
          )}

          {success && (
            <div className="p-3 mb-4 rounded-lg text-sm font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800 animate-fade-in">
              ✅ {success}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="label">Nama Lengkap</label>
              <input 
                type="text" 
                name="namaLengkap" 
                required 
                placeholder="Masukkan nama lengkap Anda"
                onChange={handleChange} 
                value={formData.namaLengkap}
                className="input"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">NIM</label>
                <input 
                  type="text" 
                  name="nim" 
                  required 
                  placeholder="Nomor induk"
                  onChange={handleChange} 
                  value={formData.nim}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Program Studi</label>
                <input 
                  type="text" 
                  name="programStudi" 
                  required 
                  placeholder="Prodi Anda"
                  onChange={handleChange} 
                  value={formData.programStudi}
                  className="input"
                />
              </div>
            </div>

            <div>
              <label className="label">Semester</label>
              <select 
                name="semester" 
                required 
                onChange={handleChange} 
                value={formData.semester}
                className="input appearance-none bg-right pr-8"
                style={{backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em'}}
              >
                {[...Array(14)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>Semester {i + 1}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Email</label>
              <input 
                type="email" 
                name="email" 
                required 
                placeholder="nama@email.com"
                onChange={handleChange} 
                value={formData.email}
                className="input"
              />
            </div>

            <div>
              <label className="label">Password</label>
              <input 
                type="password" 
                name="password" 
                required 
                placeholder="••••••••"
                minLength="6"
                onChange={handleChange} 
                value={formData.password}
                className="input"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Minimal 6 karakter</p>
            </div>

            <div>
              <label className="label">Konfirmasi Password</label>
              <input 
                type="password" 
                name="confirmPassword" 
                required 
                placeholder="••••••••"
                minLength="6"
                onChange={handleChange} 
                value={formData.confirmPassword}
                className="input"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary w-full text-base font-semibold shadow-lg mt-6"
            >
              {loading ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Mendaftarkan...
                </>
              ) : (
                'Daftar Sekarang'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-4">
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"></div>
            <span className="text-xs text-gray-500 dark:text-gray-500 font-medium">ATAU</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"></div>
          </div>

          {/* Login Link */}
          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Sudah punya akun?
            </p>
            <Link 
              to="/" 
              className="btn-secondary w-full justify-center font-semibold"
            >
              Login di Sini
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}