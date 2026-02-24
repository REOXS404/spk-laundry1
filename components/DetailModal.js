'use client'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { X, MapPin, Users, DollarSign, Eye, Store, Maximize2 } from 'lucide-react'

export default function DetailModal({ data, onClose }) {
  const [zoomImage, setZoomImage] = useState(null)

  if (!data) return null

  // Helper: Ambil semua foto (prioritas array images, fallback ke image_url lama)
  const allImages = (data.images && data.images.length > 0) 
    ? data.images 
    : (data.image_url ? [data.image_url] : [])

  return createPortal(
    <div className="modal-overlay-fix">
      
      {/* 1. KOTAK MODAL UTAMA (Render Duluan) */}
      <div className="modal-content-box animate-in zoom-in-95 duration-200 max-w-2xl border-t-4 border-blue-600 relative z-[100000]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white z-10 rounded-t-xl">
          <div>
             <h3 className="text-xl font-bold text-gray-800">{data.nama}</h3>
             <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
               <MapPin size={12}/> {data.latitude}, {data.longitude}
             </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 text-3xl leading-none">&times;</button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[70vh]">
          
          {/* GALERI FOTO */}
          <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
            📸 Galeri Foto <span className="bg-gray-100 text-gray-500 text-[10px] px-2 py-0.5 rounded-full">{allImages.length}</span>
            <span className="text-[10px] font-normal text-gray-400 ml-auto italic">(Klik foto untuk memperbesar)</span>
          </h4>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-6">
            {allImages.length > 0 ? (
                allImages.map((img, idx) => (
                    <div 
                        key={idx} 
                        onClick={() => setZoomImage(img)}
                        className={`rounded-lg overflow-hidden border shadow-sm bg-gray-100 relative group cursor-zoom-in ${idx === 0 ? 'col-span-2 row-span-2 h-64' : 'h-32'}`}
                    >
                        <img 
                            src={img} 
                            alt={`Foto ${idx+1}`} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                            onError={(e) => e.target.style.display = 'none'} 
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                            <Maximize2 className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" size={24} />
                        </div>
                    </div>
                ))
            ) : (
                <div className="col-span-3 text-center py-10 bg-gray-50 text-gray-400 italic rounded-lg border border-dashed">
                    Tidak ada foto tersedia
                </div>
            )}
          </div>

          {/* INFORMASI DETAIL */}
          <h4 className="font-bold text-gray-700 mb-3">Detail Kriteria</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
             <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                <div className="flex items-center gap-2 text-blue-600 mb-1"><Users size={16}/> <span className="text-xs font-bold uppercase">Penduduk</span></div>
                <p className="text-lg font-bold text-gray-800">{data.c1_jiwa} <span className="text-xs font-normal text-gray-500">Jiwa</span></p>
             </div>
             <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                <div className="flex items-center gap-2 text-green-600 mb-1"><DollarSign size={16}/> <span className="text-xs font-bold uppercase">Harga Sewa</span></div>
                <p className="text-lg font-bold text-gray-800">{data.c4_sewa} <span className="text-xs font-normal text-gray-500">Juta/Thn</span></p>
             </div>
             <div className="p-3 bg-orange-50 rounded-lg border border-orange-100">
                <div className="flex items-center gap-2 text-orange-600 mb-1"><Store size={16}/> <span className="text-xs font-bold uppercase">Kompetitor</span></div>
                <p className="text-lg font-bold text-gray-800">{data.c5_saing} <span className="text-xs font-normal text-gray-500">Unit</span></p>
             </div>
             <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
                <div className="flex items-center gap-2 text-purple-600 mb-1"><MapPin size={16}/> <span className="text-xs font-bold uppercase">Akses Jalan</span></div>
                <p className="text-lg font-bold text-gray-800">{data.c2_akses} <span className="text-xs font-normal text-gray-500">/ 5</span></p>
             </div>
             <div className="p-3 bg-pink-50 rounded-lg border border-pink-100">
                <div className="flex items-center gap-2 text-pink-600 mb-1"><Eye size={16}/> <span className="text-xs font-bold uppercase">Visibilitas</span></div>
                <p className="text-lg font-bold text-gray-800">{data.c3_visib} <span className="text-xs font-normal text-gray-500">/ 5</span></p>
             </div>
          </div>

          <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200 text-center">
            <p className="text-sm text-yellow-800 font-medium mb-1">Skor Keputusan (TOPSIS)</p>
            <p className="text-3xl font-black text-yellow-600">
                {data.skor_akhir?.toFixed(4)}
            </p>
          </div>

        </div>
        
        <div className="p-5 border-t bg-gray-50 flex justify-end">
            <button onClick={onClose} className="px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 font-medium shadow-sm transition-transform active:scale-95">Tutup</button>
        </div>
      </div>

      {/* 2. FITUR LIGHTBOX (ZOOM) - PINDAH KESINI BIAR PALING ATAS (Z-INDEX 100001) */}
      {zoomImage && (
        <div 
            className="fixed inset-0 z-[100001] bg-black/95 flex items-center justify-center p-4 animate-in fade-in duration-200 backdrop-blur-sm"
            onClick={() => setZoomImage(null)}
        >
            <button 
                onClick={() => setZoomImage(null)}
                className="absolute top-5 right-5 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-all z-[100002]"
            >
                <X size={32} />
            </button>

            <img 
                src={zoomImage} 
                alt="Zoom Preview" 
                className="max-w-full max-h-[90vh] object-contain rounded-md shadow-2xl scale-100 animate-in zoom-in-95 duration-300 relative z-[100001]"
                onClick={(e) => e.stopPropagation()} 
            />
            
            <p className="absolute bottom-5 text-white/50 text-sm z-[100001]">Klik di luar gambar untuk kembali</p>
        </div>
      )}

    </div>,
    document.body
  )
}