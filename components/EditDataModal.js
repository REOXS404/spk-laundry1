'use client'
import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import toast from 'react-hot-toast'

export default function EditDataModal({ data, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  
  // State awal (kosong dulu)
  const [formData, setFormData] = useState({
    nama: '', latitude: '', longitude: '',
    c1_jiwa: '', c2_akses: '1', c3_visib: '1',
    c4_sewa: '', c5_saing: '',
    images: ['', '', '', '', ''] 
  })

  // 👇 FUNGSI SAKTI GOOGLE DRIVE 👇
  const transformGoogleDriveLink = (url) => {
    if (!url || typeof url !== 'string') return ""
    const cleanUrl = url.trim()
    const regex = /(?:\/d\/|id=)([\w-]{25,})/
    const match = cleanUrl.match(regex)
    if (match && match[1]) {
        return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1000`
    }
    return cleanUrl
  }

  // 👇 EFFEK LOAD DATA LAMA (PENTING BUAT EDIT!) 👇
  useEffect(() => {
    setMounted(true)
    if (data) {
      // Ambil foto dari database, kalau kurang dari 5, isi slot kosong
      const existingImages = data.images || []
      const loadedImages = [
        existingImages[0] || '',
        existingImages[1] || '',
        existingImages[2] || '',
        existingImages[3] || '',
        existingImages[4] || ''
      ]

      setFormData({
        nama: data.nama,
        latitude: data.latitude,
        longitude: data.longitude,
        c1_jiwa: data.c1_jiwa,
        c2_akses: data.c2_akses,
        c3_visib: data.c3_visib,
        c4_sewa: data.c4_sewa,
        c5_saing: data.c5_saing,
        images: loadedImages // <--- Isi form dengan foto lama
      })
    }
  }, [data])

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const notification = toast.loading("Mengupdate data...")

    try {
      // Proses Link Image (Convert GDrive & Hapus yg kosong)
      const processedImages = formData.images
        .map(url => transformGoogleDriveLink(url)) 
        .filter(url => url && url.trim() !== '')

      const payload = {
        ...formData,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        c1_jiwa: parseInt(formData.c1_jiwa),
        c2_akses: parseInt(formData.c2_akses),
        c3_visib: parseInt(formData.c3_visib),
        c4_sewa: parseInt(formData.c4_sewa),
        c5_saing: parseInt(formData.c5_saing),
        images: processedImages 
      }

      // 👇 PAKE METHOD PUT (UPDATE) BUKAN POST 👇
      const res = await fetch(`/api/laundry?id=${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        toast.success("Data berhasil diupdate!", { id: notification })
        if (onSuccess) onSuccess()
        onClose()
      } else {
        const errorData = await res.json()
        throw new Error(errorData.error || "Gagal update data")
      }
    } catch (error) {
      console.error(error)
      toast.error(error.message || "Terjadi kesalahan", { id: notification })
    } finally {
      setLoading(false)
    }
  }

  // Kalau gak ada data, jangan munculin apa-apa
  if (!data || !mounted) return null

  return createPortal(
    <div className="modal-overlay-fix">
      <div className="modal-content-box animate-in zoom-in-95 duration-200 border-t-4 border-orange-500">
        
        <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white z-10 rounded-t-xl">
          <h3 className="text-xl font-bold text-gray-800">Edit Data Laundry</h3>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-red-500 text-3xl leading-none">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nama Lokasi</label>
            <input required name="nama" type="text" className="w-full p-2 border rounded mt-1 outline-none focus:ring-2 focus:ring-orange-500" value={formData.nama} onChange={handleChange} />
          </div>

          {/* INPUT FOTO */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Foto Lokasi (Max 5 URL)</label>
            {formData.images.map((url, index) => (
              <div key={index} className="flex gap-2 items-center">
                  <input 
                    type="text" 
                    className="w-full p-2 border rounded mt-1 text-xs text-gray-600 placeholder:italic mb-1" 
                    value={url} 
                    onChange={(e) => {
                       const newImages = [...formData.images];
                       newImages[index] = e.target.value;
                       setFormData({...formData, images: newImages});
                    }} 
                    placeholder={`Link Foto ${index + 1}`} 
                  />
                  {/* PREVIEW KECIL */}
                  {url && (
                      <div className="w-10 h-10 rounded border overflow-hidden flex-shrink-0 mt-1 bg-gray-100">
                          <img 
                            src={transformGoogleDriveLink(url)} 
                            className="w-full h-full object-cover" 
                            onError={(e) => e.target.style.display='none'}
                            alt="preview"
                          />
                      </div>
                  )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700">Latitude</label><input required name="latitude" type="number" step="any" className="w-full p-2 border rounded mt-1" value={formData.latitude} onChange={handleChange} /></div>
            <div><label className="block text-sm font-medium text-gray-700">Longitude</label><input required name="longitude" type="number" step="any" className="w-full p-2 border rounded mt-1" value={formData.longitude} onChange={handleChange} /></div>
          </div>

          <div className="p-4 bg-orange-50 rounded-lg border border-orange-100 space-y-3">
            <h4 className="font-semibold text-orange-800 text-sm border-b border-orange-200 pb-1">Edit Kriteria</h4>
            <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-bold text-gray-600">Penduduk</label><input required name="c1_jiwa" type="number" className="w-full p-2 border rounded text-sm" value={formData.c1_jiwa} onChange={handleChange} /></div>
                <div><label className="text-xs font-bold text-gray-600">Sewa</label><input required name="c4_sewa" type="number" className="w-full p-2 border rounded text-sm" value={formData.c4_sewa} onChange={handleChange} /></div>
                <div><label className="text-xs font-bold text-gray-600">Kompetitor</label><input required name="c5_saing" type="number" className="w-full p-2 border rounded text-sm" value={formData.c5_saing} onChange={handleChange} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-bold text-gray-600">Akses</label><select name="c2_akses" className="w-full p-2 border rounded text-sm" value={formData.c2_akses} onChange={handleChange}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}</option>)}</select></div>
                <div><label className="text-xs font-bold text-gray-600">Visibilitas</label><select name="c3_visib" className="w-full p-2 border rounded text-sm" value={formData.c3_visib} onChange={handleChange}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}</option>)}</select></div>
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-2 border rounded text-gray-600 hover:bg-gray-50 font-semibold">Batal</button>
            <button type="submit" disabled={loading} className="flex-1 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 font-bold shadow-md">
                {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  )
}