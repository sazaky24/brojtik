<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Validator;

class PengajuanController extends Controller
{
    public function store(Request $request)
    {
        // 1. Validasi Input Dasar (Memastikan data yang dikirim dari React lengkap)
        $validator = Validator::make($request->all(), [
            'mahasiswa_id' => 'required|uuid',
            'jenis_pkn' => 'required|in:Dalam Negeri,Luar Negeri',
            'kota_pilihan_1' => 'required_if:jenis_pkn,Dalam Negeri|string|nullable',
            'kota_pilihan_2' => 'required_if:jenis_pkn,Dalam Negeri|string|nullable',
            'negara_tujuan' => 'required_if:jenis_pkn,Luar Negeri|string|nullable',
            'status_dokumen_ln' => 'required_if:jenis_pkn,Luar Negeri|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // Konfigurasi Kunci Supabase dari .env (melalui config/services.php)
        $supabaseUrl = config('services.supabase.url');
        $supabaseKey = config('services.supabase.key');

        // 2. Ambil data profil mahasiswa dari database Supabase
        $profilResponse = Http::withHeaders([
            'apikey' => $supabaseKey,
            'Authorization' => 'Bearer ' . $supabaseKey,
        ])->get($supabaseUrl . '/rest/v1/profil_mahasiswa?id=eq.' . $request->mahasiswa_id);

        // Cek apakah data mahasiswa ada
        $mahasiswa = $profilResponse->json()[0] ?? null;
        if (!$mahasiswa) {
            return response()->json(['message' => 'Profil mahasiswa tidak ditemukan.'], 404);
        }

        // 3. Validasi Aturan Juknis: Semester Pelaksanaan per Program Studi
        $prodi = $mahasiswa['program_studi'];
        $semester = (int) $mahasiswa['semester'];
        $isSemesterValid = false;

        // Logika sesuai Bab III Pasal 3 di Juknis
        if (in_array($prodi, ['D3 Divisi Kamar', 'D3 Tata Hidang', 'D3 Seni Kuliner'])) {
            $isSemesterValid = in_array($semester, [3, 5]);
        } elseif ($prodi === 'D3 Perjalanan Wisata') {
            $isSemesterValid = ($semester === 4);
        } elseif (str_starts_with($prodi, 'D4')) { // Untuk D4 Perhotelan, dll.
            $isSemesterValid = in_array($semester, [4, 7]);
        }

        if (!$isSemesterValid) {
            return response()->json([
                'message' => "Pengajuan ditolak. Semester $semester tidak diizinkan untuk prodi $prodi melaksanakan PKN."
            ], 403);
        }

        // 4. Validasi Aturan Juknis: Bebas SP untuk PKN di luar Makassar
        if ($request->jenis_pkn === 'Dalam Negeri' && strtolower($request->kota_pilihan_1) !== 'makassar') {
            if ($mahasiswa['bebas_sp'] !== true) {
                return response()->json([
                    'message' => 'Pengajuan ditolak. Anda memilih kota di luar Makassar namun memiliki riwayat Surat Peringatan (SP).'
                ], 403);
            }
        }

        // 5. Lolos semua validasi, simpan data pengajuan ke Supabase
        $insertResponse = Http::withHeaders([
            'apikey' => $supabaseKey,
            'Authorization' => 'Bearer ' . $supabaseKey,
            'Content-Type' => 'application/json',
            'Prefer' => 'return=representation' // Agar API mengembalikan data yang baru di-insert
        ])->post($supabaseUrl . '/rest/v1/pengajuan_magang', [
            'mahasiswa_id' => $request->mahasiswa_id,
            'jenis_pkn' => $request->jenis_pkn,
            'kota_pilihan_1' => $request->kota_pilihan_1,
            'kota_pilihan_2' => $request->kota_pilihan_2,
            'negara_tujuan' => $request->negara_tujuan,
            'status_dokumen_ln' => $request->status_dokumen_ln ?? false,
            'status' => 'Draft', // Status awal sesuai SRS
        ]);

        if ($insertResponse->successful()) {
            return response()->json([
                'message' => 'Pengajuan magang berhasil dibuat.',
                'data' => $insertResponse->json()[0]
            ], 201);
        }

        // Jika Supabase gagal menyimpan
        return response()->json([
            'message' => 'Gagal menyimpan pengajuan ke database.',
            'error' => $insertResponse->json()
        ], 500);
    }
}