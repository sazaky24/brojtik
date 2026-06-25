import requests
import sys
import os

# Konfigurasi
MODEL = "qwen3.5:4b"
URL = "http://localhost:11434/api/generate"

def process_file(filename, instruction):
    # 1. Baca isi file
    if not os.path.exists(filename):
        print(f"Error: File '{filename}' tidak ditemukan.")
        return
    
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # 2. Susun prompt untuk AI
    prompt = f"""
    Kamu adalah asisten pengedit kode.
    File: {filename}
    Isi saat ini:
    ---
    {content}
    ---
    Instruksi: {instruction}
    
    Tugas: Berikan kode baru yang sudah diperbaiki. Tuliskan kode lengkapnya saja tanpa penjelasan tambahan agar bisa langsung saya simpan ke file.
    """

    # 3. Kirim ke Ollama
    payload = {"model": MODEL, "prompt": prompt, "stream": False}
    response = requests.post(URL, json=payload)
    
    if response.status_code == 200:
        new_code = response.json()['response'].strip()
        # Bersihkan jika AI memberikan markdown block
        new_code = new_code.replace("```python", "").replace("```javascript", "").replace("```", "").strip()
        
        # 4. Tulis ulang ke file
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(new_code)
        print(f"Sukses! File '{filename}' telah diperbarui oleh {MODEL}.")
    else:
        print(f"Error AI: {response.status_code}")

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Penggunaan: python my_ai.py <nama_file> \"<instruksi>\"")
    else:
        process_file(sys.argv[1], sys.argv[2])