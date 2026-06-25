# 📖 Panduan Aplikasi Styling ke Halaman Lain

Dokumen ini menjelaskan cara mengaplikasikan styling baru ke halaman-halaman lain seperti FormPengajuan, VerifikasiPengajuan, dll.

---

## 🎯 Quick Reference - Class Names

### Buttons
```jsx
<button className="btn-primary">Simpan</button>
<button className="btn-secondary">Batal</button>
<button className="btn-danger">Hapus</button>
<button className="btn-ghost">Tutup</button>
<button className="btn-small">Kecil</button>
```

### Cards & Containers
```jsx
<div className="card">Konten normal</div>
<div className="card-elevated">Konten penting</div>
<div className="glass rounded-2xl p-6">Glass effect</div>
```

### Forms
```jsx
<label className="label">Nama</label>
<input className="input" placeholder="..." />
<select className="input">
  <option>Pilih</option>
</select>
<textarea className="input">...</textarea>

// Error state
<input className="input input-error" />
```

### Badges & Status
```jsx
<span className="badge">Default</span>
<span className="badge-success">✓ Berhasil</span>
<span className="badge-warning">⏳ Pending</span>
<span className="badge-error">✗ Error</span>
```

### Text & Typography
```jsx
<h1>Heading 1 (36px Bold)</h1>
<h2>Heading 2 (30px Bold)</h2>
<h3>Heading 3 (24px Semibold)</h3>
<h4>Heading 4 (20px Semibold)</h4>
<p>Paragraph (Tertiary gray)</p>
<a href="#">Link (Primary blue)</a>
```

### Layout
```jsx
// Grid
<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  <div className="card">Kolom 1</div>
  <div className="card">Kolom 2</div>
</div>

// Flex
<div className="flex items-center justify-between gap-4">
  <span>Left</span>
  <span>Right</span>
</div>

// Spacing
<div className="mb-6 mt-4 p-6">Content</div>
```

---

## 📝 Example: Transformasi FormPengajuan

### BEFORE (Lama)
```jsx
<div>
  <h2>Form Pengajuan</h2>
  <form>
    <div>
      <label>Tipe Magang</label>
      <select onChange={(e) => setPilihan1Tipe(e.target.value)}>
        <option>Dalam Negeri</option>
        <option>Luar Negeri</option>
      </select>
    </div>
    <button type="submit">Ajukan</button>
  </form>
</div>
```

### AFTER (Baru) ✨
```jsx
<div>
  <div className="mb-8">
    <h1 className="mb-2">Pengajuan Magang</h1>
    <p className="text-gray-600 dark:text-gray-400">
      Ajukan tempat magang pilihan Anda
    </p>
  </div>

  <div className="card-elevated">
    <h2 className="text-xl font-semibold mb-6">Pilihan Lokasi</h2>
    
    <form className="space-y-6">
      {/* Pilihan 1 */}
      <div className="space-y-3">
        <h3 className="font-semibold text-gray-900 dark:text-white">
          Pilihan Pertama
        </h3>
        
        <div>
          <label className="label">Tipe Magang</label>
          <select 
            value={pilihan1Tipe}
            onChange={(e) => setPilihan1Tipe(e.target.value)}
            className="input"
          >
            <option>Dalam Negeri</option>
            <option>Luar Negeri</option>
          </select>
        </div>

        <div>
          <label className="label">Lokasi</label>
          <input
            type="text"
            value={pilihan1Lokasi}
            onChange={(e) => setPilihan1Lokasi(e.target.value)}
            className="input"
            placeholder="Masukkan lokasi..."
          />
        </div>
      </div>

      {/* Divider */}
      <div className="divider"></div>

      {/* Buttons */}
      <div className="flex gap-3 pt-4">
        <button type="submit" className="btn-primary flex-1">
          Ajukan Pengajuan
        </button>
        <button type="button" className="btn-secondary flex-1">
          Batal
        </button>
      </div>
    </form>
  </div>
</div>
```

---

## 📊 Example: Transformasi VerifikasiPengajuan (Admin)

### BEFORE (Lama)
```jsx
<div>
  <h2>Verifikasi Pengajuan</h2>
  <table>
    <tr>
      <th>Nama</th>
      <th>Status</th>
      <th>Action</th>
    </tr>
    {pengajuan.map(p => (
      <tr>
        <td>{p.nama}</td>
        <td>{p.status}</td>
        <td>
          <button>Setuju</button>
          <button>Tolak</button>
        </td>
      </tr>
    ))}
  </table>
</div>
```

### AFTER (Baru) ✨
```jsx
<div>
  <div className="mb-8">
    <h1 className="mb-2">Verifikasi Pengajuan</h1>
    <p className="text-gray-600 dark:text-gray-400">
      Kelola dan verifikasi pengajuan magang dari mahasiswa
    </p>
  </div>

  <div className="grid gap-4">
    {pengajuan && pengajuan.map(p => (
      <div key={p.id} className="card-elevated">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {p.nama}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              NIM: {p.nim}
            </p>
          </div>
          <div>
            {p.status === 'Menunggu' && (
              <span className="badge-warning">⏳ Menunggu</span>
            )}
            {p.status === 'Disetujui' && (
              <span className="badge-success">✓ Disetujui</span>
            )}
            {p.status === 'Ditolak' && (
              <span className="badge-error">✗ Ditolak</span>
            )}
          </div>
        </div>

        <div className="space-y-2 mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
          <p className="text-sm">
            <span className="font-semibold text-gray-900 dark:text-white">
              Tipe Magang:
            </span>
            <span className="ml-2 text-gray-600 dark:text-gray-400">
              {p.tipe}
            </span>
          </p>
          <p className="text-sm">
            <span className="font-semibold text-gray-900 dark:text-white">
              Lokasi:
            </span>
            <span className="ml-2 text-gray-600 dark:text-gray-400">
              {p.lokasi}
            </span>
          </p>
        </div>

        {p.status === 'Menunggu' && (
          <div className="flex gap-3">
            <button 
              onClick={() => handleSetuju(p.id)}
              className="btn-primary flex-1"
            >
              ✓ Setuju
            </button>
            <button 
              onClick={() => handleTolak(p.id)}
              className="btn-danger flex-1"
            >
              ✗ Tolak
            </button>
          </div>
        )}
      </div>
    ))}
  </div>
</div>
```

---

## 🎨 Example: Transformasi Logbook Harian

### BEFORE (Lama)
```jsx
<div>
  <h2>Logbook Harian</h2>
  <form>
    <input type="date" />
    <textarea placeholder="Kegiatan hari ini..."></textarea>
    <button>Simpan</button>
  </form>
  <div>
    {logbooks.map(log => (
      <div key={log.id}>
        <h3>{log.tanggal}</h3>
        <p>{log.kegiatan}</p>
      </div>
    ))}
  </div>
</div>
```

### AFTER (Baru) ✨
```jsx
<div>
  <div className="mb-8">
    <h1 className="mb-2">Logbook Harian</h1>
    <p className="text-gray-600 dark:text-gray-400">
      Catat kegiatan magang Anda setiap hari
    </p>
  </div>

  <div className="grid lg:grid-cols-3 gap-6">
    {/* Form Tambah */}
    <div className="lg:col-span-1">
      <div className="card-elevated sticky top-6">
        <h2 className="text-lg font-semibold mb-4">Tambah Catatan</h2>
        
        <form onSubmit={handleSimpan} className="space-y-4">
          <div>
            <label className="label">Tanggal</label>
            <input
              type="date"
              value={formData.tanggal}
              onChange={(e) => 
                setFormData({...formData, tanggal: e.target.value})
              }
              className="input"
            />
          </div>

          <div>
            <label className="label">Kegiatan</label>
            <textarea
              value={formData.kegiatan}
              onChange={(e) => 
                setFormData({...formData, kegiatan: e.target.value})
              }
              className="input min-h-32 resize-none"
              placeholder="Jelaskan kegiatan yang dilakukan..."
            ></textarea>
          </div>

          <div>
            <label className="label">Durasi (jam)</label>
            <input
              type="number"
              min="1"
              max="8"
              value={formData.durasi}
              onChange={(e) => 
                setFormData({...formData, durasi: e.target.value})
              }
              className="input"
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            Simpan Catatan
          </button>
        </form>
      </div>
    </div>

    {/* List Logbook */}
    <div className="lg:col-span-2 space-y-4">
      {logbooks && logbooks.length > 0 ? (
        logbooks.map(log => (
          <div key={log.id} className="card hover:shadow-lg">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  📅 {new Date(log.tanggal).toLocaleDateString('id-ID')}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Durasi: {log.durasi} jam
                </p>
              </div>
              <button
                onClick={() => handleHapus(log.id)}
                className="btn-ghost btn-small"
              >
                Hapus
              </button>
            </div>

            <p className="text-gray-700 dark:text-gray-300 text-sm">
              {log.kegiatan}
            </p>
          </div>
        ))
      ) : (
        <div className="card text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            Belum ada catatan logbook
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            Mulai tambahkan kegiatan harian Anda
          </p>
        </div>
      )}
    </div>
  </div>
</div>
```

---

## 🔧 Common Patterns

### Loading State
```jsx
{isLoading ? (
  <div className="card text-center py-8">
    <svg className="w-8 h-8 animate-spin mx-auto mb-2" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
    <p className="text-gray-600 dark:text-gray-400">Memuat...</p>
  </div>
) : (
  // Content here
)}
```

### Error Message
```jsx
{error && (
  <div className="p-4 mb-4 rounded-lg text-sm font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800">
    ❌ {error}
  </div>
)}
```

### Success Message
```jsx
{success && (
  <div className="p-4 mb-4 rounded-lg text-sm font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800">
    ✅ {success}
  </div>
)}
```

### Empty State
```jsx
{items.length === 0 ? (
  <div className="card text-center py-12">
    <span className="text-4xl mb-2 block">📭</span>
    <h3 className="font-semibold text-gray-900 dark:text-white">
      Tidak ada data
    </h3>
    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
      Mulai dengan membuat item baru
    </p>
  </div>
) : (
  // Content here
)}
```

### Modal/Dialog
```jsx
{showModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70">
    <div className="card-elevated w-full max-w-md mx-4 animate-fade-in">
      <h2 className="text-xl font-semibold mb-4">Konfirmasi</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-6">
        Apakah Anda yakin?
      </p>
      <div className="flex gap-3">
        <button onClick={handleCancel} className="btn-secondary flex-1">
          Batal
        </button>
        <button onClick={handleConfirm} className="btn-primary flex-1">
          Ya, Lanjutkan
        </button>
      </div>
    </div>
  </div>
)}
```

---

## 📋 Checklist Update Pages

- [ ] FormPengajuan.jsx
  - [ ] Ganti inputs dengan `.input`
  - [ ] Ganti buttons dengan `.btn-*`
  - [ ] Wrap dengan `.card-elevated`
  - [ ] Update headings
  - [ ] Add badges untuk status
  
- [ ] LogbookMahasiswa.jsx
  - [ ] Same as above
  
- [ ] VerifikasiPengajuan.jsx
  - [ ] Replace table dengan card grid
  - [ ] Add status badges
  - [ ] Better spacing
  
- [ ] ManajemenAkun.jsx
  - [ ] Update forms
  - [ ] Add loading states
  
- [ ] ManajemenInstansi.jsx
  - [ ] Same pattern
  
- [ ] DasborDosen.jsx
  - [ ] Same pattern
  
- [ ] DasborInstansi.jsx
  - [ ] Same pattern

---

## 🚀 Tips & Tricks

### 1. Jangan Lupa Dark Mode
Selalu test dengan:
```bash
# Di DevTools browser:
# Toggle dark class pada <html>
```

### 2. Responsive Design
```jsx
{/* Full width on mobile, side-by-side on desktop */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <div className="card">Item 1</div>
  <div className="card">Item 2</div>
  <div className="card">Item 3</div>
</div>
```

### 3. Smooth Loading
```jsx
// Add loading skeleton
<div className="card animate-pulse">
  <div className="h-4 bg-gray-300 rounded w-3/4 mb-4"></div>
  <div className="h-4 bg-gray-300 rounded"></div>
</div>
```

### 4. Hover Effects
Buttons & cards otomatis punya hover effect dari CSS.
Untuk custom:
```jsx
<div className="transition-all duration-200 hover:shadow-lg">
  Konten
</div>
```

---

**Happy styling! 🎨**
