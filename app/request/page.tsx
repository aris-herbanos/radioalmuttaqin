"use client";

import { useState } from "react";
import { submitRequest } from "./actions";
import Link from "next/link";

export default function PublicRequestPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    const formData = new FormData(event.currentTarget);
    setIsSubmitting(true);
    setError(null);
    
    try {
      const result = await submitRequest(formData);
      if (result.success) {
        setIsSuccess(true);
      } else {
        setError(result.error || "Gagal mengirim request. Coba lagi nanti ya.");
      }
    } catch (err) {
      setError("Terjadi kesalahan koneksi ke server.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen station-sky flex items-center justify-center p-6 text-center">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl max-w-sm border border-emerald-100 animate-in fade-in zoom-in duration-300">
          <div className="text-7xl mb-6">✨</div>
          <h2 role="status" className="text-2xl font-black text-emerald-900 uppercase tracking-tight">Jazakallah Khair!</h2>
          <p className="text-emerald-600 mt-3 font-medium">Permintaan antum sudah terkirim ke meja penyiar. Silakan tunggu giliran ya.</p>
          <button 
            onClick={() => setIsSuccess(false)}
            className="mt-8 w-full py-4 bg-emerald-600 text-white rounded-2xl font-black shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-95"
          >
            KIRIM REQUEST LAGI
          </button>
          <Link href="/" className="block mt-6 text-xs font-bold text-gray-400 hover:text-emerald-600 uppercase tracking-widest">
            &larr; Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="request-screen min-h-screen station-sky py-4 sm:py-10 px-3 sm:px-4">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-3 sm:mb-6">
          <h1 className="station-title">Permintaan <span>Siaran</span></h1>
          <details className="text-sm text-teal-100">
            <summary className="cursor-pointer py-3">Panduan permintaan siaran</summary>
            <p className="pb-3 leading-6">Cantumkan penyanyi, qari, atau penceramah bersama judul. Cek <Link className="underline" href="/jadwal">jadwal siaran (WIB)</Link> sebelum mengirim.</p>
          </details>
        </div>

        <form onSubmit={handleSubmit} className="station-form station-card p-5 sm:p-9 space-y-5 relative overflow-hidden">
          {error && (
            <div role="alert" className="p-4 bg-red-50 text-red-700 rounded-xl text-sm font-bold border border-red-100">
              ⚠️ {error}
            </div>
          )}

          <div>
            <label htmlFor="request-listener" className="block text-sm font-semibold text-slate-800 mb-2">Nama Lengkap</label>
            <input id="request-listener"
              name="name" maxLength={100}
              required 
              placeholder="Contoh: Akhi Fulan"
              className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all font-medium"
            />
          </div>

          <div>
            <label htmlFor="request-category" className="block text-sm font-semibold text-slate-800 mb-2">Pilih Kategori</label>
            <div className="relative">
              <select id="request-category"
                name="category" 
                className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all appearance-none font-medium cursor-pointer"
              >
                <option value="Nasyid">🎵 Nasyid</option>
                <option value="Murottal">📖 Murottal (Quran)</option>
                <option value="Ceramah">🎙️ Ceramah / Kajian</option>
              </select>
              <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-600">▼</div>
            </div>
          </div>

          <div>
            <label htmlFor="request-title" className="block text-sm font-semibold text-slate-800 mb-2">Judul atau tema</label>
            <input id="request-title"
              name="song_title" maxLength={200}  /* DIUBAH: Sesuai dengan kolom di Prisma */
              required 
              placeholder="Judul atau Nama Qori/Ustadz"
              className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all font-medium"
            />
          </div>

          <div>
            <label htmlFor="request-message" className="block text-sm font-semibold text-slate-800 mb-2">Pesan / Salam (Opsional)</label>
            <textarea id="request-message"
              name="message" maxLength={1000}
              rows={3}
              placeholder="Tuliskan salam atau pesan antum di sini..."
              className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all font-medium"
            ></textarea>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full py-4 bg-teal-700 text-white rounded-2xl font-bold text-base hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200 disabled:bg-gray-300 disabled:shadow-none active:scale-95"
          >
            {isSubmitting ? "MENGIRIM..." : "Kirim permintaan"}
          </button>
        </form>
      </div>
    </div>
  );
}