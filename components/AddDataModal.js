'use client'
import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import toast from 'react-hot-toast'

export default function AddDataModal({ onSuccess }) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])
  
  const [formData, setFormData] = useState({
    nama: '', latitude: '', longitude: '',
    c1_jiwa: '', c2_akses: '1', c3_visib: '1',
    c4_sewa: '', c5_saing: '',
    images: ['', '', '', '', ''] 
  })

  // 👇 FUNGSI SAKTI CONVERT GDRIVE (Sama kayak di UploadForm) 👇
  const transformGoogleDriveLink = (url) => {
    if (!url) return ""
    const cleanUrl = url.trim()
    
    // 👇👇 INI YANG BENER (Ada backslash \w) 👇👇
    // Regex ini nyari ID setelah '/d/' atau 'id=' yang isinya huruf/angka/strip
    const regex = /(?:\/d\/|id=)([\w-]{25,})/ 
    
    const match = cleanUrl.match(regex)
    
    if (match && match[1]) {
        // Kita pake format thumbnail google yg paling bandel (anti limit)
        return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1000`
    }
    
    return cleanUrl
  }

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const notification = toast.loading("Menyimpan data...")

    try {
      if (!formData.nama || !formData.latitude) throw new Error("Data tidak lengkap")

      // 👇 PROSES LINK IMAGE DULU SEBELUM DIKIRIM 👇
      const processedImages = formData.images
        .map(url => transformGoogleDriveLink(url)) // Convert GDrive link
        .filter(url => url.trim() !== '') // Hapus yang kosong

      const payload = {
        ...formData,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        c1_jiwa: parseInt(formData.c1_jiwa),
        c2_akses: parseInt(formData.c2_akses),
        c3_visib: parseInt(formData.c3_visib),
        c4_sewa: parseInt(formData.c4_sewa),
        c5_saing: parseInt(formData.c5_saing),
        images: processedImages // <--- Pake yang udah diproses
      }

      const res = await fetch('/api/laundry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      
      if (res.ok) {
        toast.success("Data berhasil disimpan!", { id: notification })
        setIsOpen(false)
        setFormData({ 
            nama: '', latitude: '', longitude: '', 
            c1_jiwa: '', c2_akses: '1', c3_visib: '1', 
            c4_sewa: '', c5_saing: '', 
            images: ['', '', '', '', ''] 
        }) 
        if (onSuccess) onSuccess() 
      } else {
        toast.error("Gagal menyimpan data.", { id: notification })
      }
    } catch (error) {
      console.error(error)
      toast.error("Gagal: Cek kelengkapan data.", { id: notification })
    } finally {
      setLoading(false)
    }
  }

  // --- RENDER ---
  return (
    <>
      <button 
        type="button" 
        onClick={() => setIsOpen(true)}
        className="w-full bg-green-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-green-700 transition shadow-sm mb-3 flex items-center justify-center gap-2"
      >
         Tambah Data Manual
      </button>

      {isOpen && mounted && createPortal(
        <div className="modal-overlay-fix">
          <div className="modal-content-box animate-in zoom-in-95 duration-200">
            
            <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white z-10 rounded-t-xl">
              <h3 className="text-xl font-bold text-gray-800">Input Data Laundry</h3>
              <button 
                type="button"
                onClick={() => setIsOpen(false)} 
                className="text-gray-400 hover:text-red-500 text-3xl leading-none"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Nama Lokasi</label>
                <input required name="nama" type="text" className="w-full p-2 border rounded mt-1 outline-none focus:ring-2 focus:ring-green-500" value={formData.nama} onChange={handleChange} placeholder="Contoh: Laundry Berkah" />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Foto Lokasi (Max 5 URL)</label>
                <div className="text-xs text-gray-400 mb-1">Support link Google Drive (View) langsung paste aja.</div>
                {formData.images.map((url, index) => (
                  <input 
                    key={index}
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
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Latitude</label>
                  <input required name="latitude" type="number" step="any" className="w-full p-2 border rounded mt-1" value={formData.latitude} onChange={handleChange} placeholder="-6.xxxx" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Longitude</label>
                  <input required name="longitude" type="number" step="any" className="w-full p-2 border rounded mt-1" value={formData.longitude} onChange={handleChange} placeholder="106.xxxx" />
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg border border-blue-100 space-y-3">
                <h4 className="font-semibold text-blue-800 text-sm border-b border-blue-200 pb-1">Data Kriteria (TOPSIS)</h4>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-xs font-bold text-gray-600">Penduduk (Jiwa)</label>
                        <input required name="c1_jiwa" type="number" className="w-full p-2 border rounded text-sm" value={formData.c1_jiwa} onChange={handleChange} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-600">Sewa (Juta)</label>
                        <input required name="c4_sewa" type="number" className="w-full p-2 border rounded text-sm" value={formData.c4_sewa} onChange={handleChange} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-600">Kompetitor (Unit)</label>
                        <input required name="c5_saing" type="number" className="w-full p-2 border rounded text-sm" value={formData.c5_saing} onChange={handleChange} />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-xs font-bold text-gray-600">Akses (1-5)</label>
                        <select name="c2_akses" className="w-full p-2 border rounded text-sm" value={formData.c2_akses} onChange={handleChange}>
                            {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-600">Visibilitas (1-5)</label>
                        <select name="c3_visib" className="w-full p-2 border rounded text-sm" value={formData.c3_visib} onChange={handleChange}>
                            {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                    </div>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsOpen(false)} className="flex-1 py-2 border rounded text-gray-600 hover:bg-gray-50 font-semibold">Batal</button>
                <button type="submit" disabled={loading} className="flex-1 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-bold shadow-md">
                    {loading ? 'Menyimpan...' : 'Simpan Data'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}