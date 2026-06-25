<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class SupabaseAuth
{
    public function handle(Request $request, Closure $next)
    {
        $token = $request->bearerToken();

        if (!$token) {
            return response()->json(['message' => 'Akses Ditolak. Token tidak ditemukan.'], 401);
        }

        // Validasi token langsung ke Supabase
        $supabaseUrl = config('services.supabase.url');
        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'apikey' => config('services.supabase.key')
        ])->get($supabaseUrl . '/auth/v1/user');

        if ($response->failed()) {
            return response()->json(['message' => 'Token tidak valid atau sudah kedaluwarsa.'], 401);
        }

        // Simpan data user yang login agar bisa dipakai di Controller
        $request->merge(['supabase_user' => $response->json()]);

        return $next($request);
    }
}