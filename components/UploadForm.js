'use client'
import { useState } from 'react'
import Papa from 'papaparse' 
import toast from 'react-hot-toast'

export default function UploadForm({ onSuccess }) {
  const [loading, setLoading] = useState(false)

  // 👇 FUNGSI BARU: PAKE LOGIC THUMBNAIL (LEBIH SAKTI) 👇
  const transformGoogleDriveLink = (url) => {
    if (!url) return ""
    const cleanUrl = url.trim()

    // Regex buat nyari ID Google Drive (support macem-macem format link)
    // Bisa detect dari /file/d/XXXX atau id=XXXX
    const regex = /(?:\/d\/|id=)([-w]{25,})/
    const match = cleanUrl.match(regex)

    if (match && match[1]) {
        const id = match[1]
        // Pakai endpoint 'thumbnail' dengan size 1000px (sz=w1000)
        // Ini lebih reliable daripada uc?export=view
        return `https://drive.google.com/thumbnail?id=${id}&sz=w1000`
    }
    
    // Kalau bukan GDrive, balikin link aslinya
    return cleanUrl
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    setLoading(true)
    const notification = toast.loading("Memproses CSV & Link Gambar...")

    Papa.parse(file, {
      header: true, 
      skipEmptyLines: true, 
      complete: async (results) => {
        
        const processedData = results.data.map(item => {
            const rawImages = item.images ? String(item.images) : ""
            
            // 1. Split jadi array (pisahkan koma)
            // Regex ini pinter: pisahin koma TAPI cuekin koma di dalem tanda kutip
            let imgArr = rawImages.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/)
            
            // 2. Bersihin tanda kutip & spasi, lalu convert link GDrive
            imgArr = imgArr.map(url => {
                let clean = url.trim().replace(/^"|"$/g, '') // Hapus kutip di awal/akhir
                return transformGoogleDriveLink(clean)
            })

            // Filter yang kosong
            imgArr = imgArr.filter(url => url !== "")

            return {
                ...item,
                images: imgArr.join(', ') // Balikin jadi string buat dikirim ke backend
            }
        })

        if (processedData.length === 0) {
            toast.error("File CSV kosong", { id: notification })
            setLoading(false)
            return
        }

        try {
            const res = await fetch('/api/laundry', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(processedData) 
            })

            if (res.ok) {
                toast.success(`Sukses! ${processedData.length} data masuk.`, { id: notification })
                if (onSuccess) onSuccess()
                e.target.value = null 
            } else {
                const errorData = await res.json()
                throw new Error(errorData.error || "Gagal upload")
            }
        } catch (error) {
            console.error(error)
            toast.error(`Error: ${error.message}`, { id: notification })
        } finally {
            setLoading(false)
        }
      },
      error: (error) => {
        toast.error("Gagal baca CSV", { id: notification })
        setLoading(false)
      }
    })
  }

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">Upload Data CSV</label>
      <div className="flex items-center gap-2">
        <input 
          type="file" 
          accept=".csv"
          onChange={handleFileUpload}
          disabled={loading}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50"
        />
        {loading && <span className="text-xs text-blue-600 animate-pulse font-bold">Lagi mikir...</span>}
      </div>
      
      <div className="mt-2 text-xs text-gray-400 leading-relaxed bg-gray-50 p-2 rounded border">
        <strong>Tips Google Drive:</strong><br/>
        1. Pastikan akses file di GDrive = <b>"Anyone with the link"</b>.<br/>
        2. Copy link biasa (yang ada /view?usp=sharing), sistem akan otomatis convert.<br/>
        3. Format CSV kolom images: <code>"link1, link2"</code> (pakai kutip).
      </div>
    </div>
  )
}