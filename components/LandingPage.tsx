'use client'
import Link from 'next/link'
import { MapPin, BarChart3, ShieldCheck, ArrowRight } from 'lucide-react'

export default function LandingPage() {
  return (
    // 1. CONTAINER UTAMA (Relative biar bisa tumpuk-tumpukan)
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      
      {/* 2. BACKGROUND IMAGE (Paling Belakang) */}
      <div 
        className="absolute inset-0 z-0"
        style={{
            backgroundImage: "url('/bg-laundry.jpg')", // <--- Pastikan nama file sesuai
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
        }}
      />

      {/* 3. OVERLAY (Lapisan Putih Transparan) */}
      {/* Ubah 'bg-white/80' jadi 'bg-black/60' kalau mau tema gelap */}
      <div className="absolute inset-0 z-0 bg-white/85 backdrop-blur-sm"></div>

      {/* 4. KONTEN (Paling Depan - z-10) */}
      <div className="relative z-10 flex flex-col min-h-screen">
        
        {/* NAVBAR */}
        <nav className="flex items-center justify-between px-6 py-4 border-b border-gray-200/50">
            <div className="flex items-center gap-2">
          
            <h1 className="font-bold text-xl text-blue-900 tracking-tight">SPK Laundry <span className="text-blue-500 font-light">Demo</span></h1>
            </div>
            <Link href="/api/auth/signin">
            <button className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-full hover:bg-blue-700 transition shadow-md shadow-blue-200">
                Masuk / Login
            </button>
            </Link>
        </nav>

        {/* HERO SECTION */}
        <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
            <div className="bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1 rounded-full mb-6 border border-blue-200 shadow-sm">
             Solusi Cerdas Bisnis Laundry
            </div>
            
            <h2 className="text-5xl md:text-7xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight max-w-4xl drop-shadow-sm">
            Tentukan Lokasi Bisnis <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">Tanpa Perlu Ribet</span>
            </h2>
            
            

            <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/api/auth/signin">
                <button className="px-8 py-4 text-lg font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-300 flex items-center gap-2 hover:scale-105 transform duration-200">
                Mulai Analisis <ArrowRight size={20} />
                </button>
            </Link>
            </div>
        </main>

        {/* FEATURES SECTION */}
        <section className="py-20 px-6 max-w-6xl mx-auto w-full">
            <div className="grid md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="p-8 bg-white/80 backdrop-blur rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:-translate-y-1 transition duration-300">
                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4">
                <BarChart3 size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Algoritma TOPSIS</h3>
                <p className="text-slate-500">Perhitungan matematis kompleks yang menyaring puluhan lokasi menjadi satu rekomendasi terbaik.</p>
            </div>

            {/* Card 2 */}
            <div className="p-8 bg-white/80 backdrop-blur rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:-translate-y-1 transition duration-300">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
                <MapPin size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Peta Interaktif</h3>
                <p className="text-slate-500">Visualisasi data geospasial real-time. Lihat sebaran kompetitor dan harga sewa dalam satu peta.</p>
            </div>

            {/* Card 3 */}
            <div className="p-8 bg-white/80 backdrop-blur rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:-translate-y-1 transition duration-300">
                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-4">
                <ShieldCheck size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Sistem Tervalidasi</h3>
                <p className="text-slate-500">Dilengkapi sistem login multi-role untuk menjaga keamanan dan validitas data survey lapangan.</p>
            </div>
            </div>
        </section>

        {/* FOOTER */}
        <footer className="py-8 text-center text-slate-500 text-sm border-t border-gray-200/50">
            <p>&copy; 2025 SPK Laundry Demo.</p>
        </footer>

      </div>
    </div>
  )
}