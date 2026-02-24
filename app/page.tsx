'use client'
import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { signOut, useSession } from 'next-auth/react' 
import { Trash2, RefreshCw, RotateCcw, Pencil, Search, X, Eye, DollarSign } from 'lucide-react' 
import toast from 'react-hot-toast'
import UploadForm from '../components/UploadForm' 
import AddDataModal from '../components/AddDataModal'
import EditDataModal from '../components/EditDataModal'
import LandingPage from '../components/LandingPage'
import DetailModal from '../components/DetailModal' 

const MapWithNoSSR = dynamic(() => import('../components/Map'), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center h-full text-gray-500">Loading Peta...</div>
})

interface LaundryItem {
  id: number
  nama: string
  status: 'TAKEN' | 'AVAILABLE'
  skor_akhir: number
  c4_sewa: number
  images?: string[]
  image_url?: string
  latitude?: number
  longitude?: number
}

export default function Home() {
  const { data: session, status } = useSession()
  const [laundry, setLaundry] = useState<LaundryItem[]>([])
  const [loading, setLoading] = useState(true)
  
  const [activeFilter, setActiveFilter] = useState('ALL')
  const [hoveredId, setHoveredId] = useState<number | null>(null)
  
  const [editingItem, setEditingItem] = useState<LaundryItem | null>(null)
  const [detailItem, setDetailItem] = useState<LaundryItem | null>(null) 
  
  const [searchTerm, setSearchTerm] = useState('')

  const loadData = () => {
    setLoading(true)
    fetch('/api/laundry')
      .then((res) => res.json())
      .then((data) => {
        setLaundry(data)
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
        toast.error('Gagal memuat data')
      })
  }

  useEffect(() => { 
    if (status === 'authenticated') loadData() 
  }, [status])

  const handleDelete = async (id: number, nama: string) => {
    const yakin = confirm(`Yakin mau hapus data "${nama}"?`)
    if (!yakin) return
    const notification = toast.loading("Menghapus data...")
    try {
      const response = await fetch(`/api/laundry?id=${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Gagal menghapus')
      loadData() 
      toast.success("Data berhasil dihapus!", { id: notification })
    } catch (error) {
      toast.error("Gagal menghapus data", { id: notification })
    }
  }

  const handleDeleteAll = async () => {
    const code = prompt("KETIK 'RESET' untuk menghapus SEMUA data laundry.")
    if (code !== 'RESET') return
    const notification = toast.loading("Mereset database...")
    try {
      const response = await fetch('/api/laundry', { method: 'DELETE' })
      if (!response.ok) throw new Error('Gagal reset')
      loadData() 
      toast.success("Database bersih! Reset berhasil.", { id: notification })
    } catch (error) {
      toast.error("Gagal mereset database", { id: notification })
    }
  }

  const handleApprove = async (id: number) => {
    const notification = toast.loading("Memproses lokasi terpilih...")
    try {
      const res = await fetch(`/api/laundry/${id}`, { method: 'PATCH' })
      if (res.ok) { 
        loadData()
        toast.success("Lokasi berhasil disimpan!", { id: notification })
      } else { 
        throw new Error('Gagal approve') 
      }
    } catch (error) {
      toast.error("Gagal update data", { id: notification })
    }
  }

  // --- LOGIC FILTER UTAMA ---
  const searchedData = laundry.filter(item => 
    item.nama.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const takenList = searchedData.filter(i => i.status === 'TAKEN')
  
  // Data Available diurutkan dari skor tertinggi
  const available = searchedData.filter(i => i.status === 'AVAILABLE').sort((a, b) => b.skor_akhir - a.skor_akhir)
  
  //KATEGORI BARU: HIGH COST HIGH VALUE (Skor >= 0.6 DAN Harga > 45 Jt)
  const premiumTier = available.filter(i => i.skor_akhir >= 0.6 && i.c4_sewa > 45)

  // 👇 HIGH TIER BIASA (Skor >= 0.6 TAPI Harga <= 45 Jt) - Biar gak duplikat
  const highTier = available.filter(i => i.skor_akhir >= 0.6 && i.c4_sewa <= 45)
  
  const midTier = available.filter(i => i.skor_akhir >= 0.4 && i.skor_akhir < 0.6)
  const lowTier = available.filter(i => i.skor_akhir < 0.4)

  // --- LOGIC FILTER PETA ---
  const filteredMapData = searchedData.filter((item) => {
    if (activeFilter === 'ALL') return true
    if (activeFilter === 'TAKEN') return item.status === 'TAKEN'
    // Filter Premium
    if (activeFilter === 'PREMIUM') return item.status === 'AVAILABLE' && item.skor_akhir >= 0.6 && item.c4_sewa > 45;
    // Filter High Biasa
    if (activeFilter === 'HIGH') return item.status === 'AVAILABLE' && item.skor_akhir >= 0.6 && item.c4_sewa <= 45;
    if (activeFilter === 'MID') return item.status === 'AVAILABLE' && item.skor_akhir >= 0.4 && item.skor_akhir < 0.6;
    if (activeFilter === 'LOW') return item.status === 'AVAILABLE' && item.skor_akhir < 0.4;
    return true
  })

  const FolderGroup = ({ title, color, count, type, icon, children }: any) => {
    const isOpen = activeFilter === type
    return (
      <div className={`mb-2 border rounded-lg overflow-hidden shadow-sm transition-all ${isOpen ? 'ring-2 ring-offset-1 ring-blue-300' : 'bg-white'}`}>
        <button 
          onClick={() => setActiveFilter(isOpen ? 'ALL' : type)}
          className={`w-full px-4 py-3 flex justify-between items-center font-bold text-white transition-all ${color} ${!isOpen && 'opacity-80 hover:opacity-100'}`}
        >
          <div className="flex items-center gap-2">
            <span>{isOpen ? '📂' : (icon || '📁')}</span>
            <span>{title}</span>
          </div>
          <span className="bg-white/20 px-2 py-0.5 rounded text-sm min-w-[2rem] text-center">{count}</span>
        </button>
        {isOpen && <div className="p-2 space-y-2 bg-gray-50 border-t animate-in slide-in-from-top-2 duration-200">{children}</div>}
      </div>
    )
  }

  const LaundryCard = ({ item, rank, isTaken }: { item: LaundryItem; rank?: number; isTaken?: boolean }) => {
    const coverImage = (item.images && item.images.length > 0) ? item.images[0] : item.image_url;

    return (
      <div 
        onMouseEnter={() => setHoveredId(item.id)}
        onMouseLeave={() => setHoveredId(null)}
        className={`bg-white border rounded-lg hover:shadow-lg transition-all cursor-pointer relative group overflow-hidden ${
           hoveredId === item.id ? 'ring-2 ring-blue-400 bg-blue-50' : ''
        }`}
      >
        {coverImage && (
          <div className="h-32 w-full overflow-hidden relative">
            <img 
              src={coverImage} 
              alt={item.nama} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e: any) => e.target.style.display = 'none'}
            />
            {!isTaken && rank && (
              <div className="absolute top-2 right-2 bg-black/50 text-white text-[10px] px-2 py-1 rounded-full backdrop-blur-sm">
                #{rank}
              </div>
            )}
          </div>
        )}
  
        <div className="p-3">
          <div className="flex justify-between items-start">
            <div className="w-full">
              <div className="font-bold text-gray-800 text-sm flex justify-between items-center">
                <span>
                  {!isTaken && !coverImage && rank && <span className="mr-2 opacity-70">#{rank}</span>}
                  {item.nama}
                </span>
                
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={(e) => { e.stopPropagation(); setEditingItem(item) }} className="bg-white/80 p-1.5 rounded-full hover:bg-orange-100 text-gray-500 hover:text-orange-600 shadow-sm transition-colors" title="Edit"><Pencil size={12} /></button>
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(item.id, item.nama) }} className="bg-white/80 p-1.5 rounded-full hover:bg-red-100 text-gray-500 hover:text-red-600 shadow-sm transition-colors" title="Hapus"><Trash2 size={12} /></button>
                </div>
              </div>
  
              <div className="text-xs text-gray-500 mt-2 flex gap-2">
                <span className="bg-gray-100 px-2 py-1 rounded border font-medium">⭐ {item.skor_akhir?.toFixed(4)}</span>
                {/* Kalau harga mahal (>45), kasih warna merah di teks harga biar notice */}
                <span className={`px-2 py-1 rounded border font-medium ${item.c4_sewa > 45 ? 'bg-red-50 text-red-600 border-red-100' : 'bg-gray-100 text-green-700 border-gray-200'}`}>
                    💰 {item.c4_sewa} Jt
                </span>
              </div>
            </div>
          </div>
          
          <div className="mt-3 pt-2 border-t flex justify-between items-center">
             <button 
                onClick={(e) => { e.stopPropagation(); setDetailItem(item); }}
                className="text-[10px] flex items-center gap-1 text-gray-500 hover:text-blue-600 font-medium px-2 py-1 rounded hover:bg-blue-50 transition-colors"
            >
                <Eye size={12} /> Lihat Detail
            </button>

            {!isTaken && (
              <button 
                onClick={(e) => { e.stopPropagation(); handleApprove(item.id) }}
                className="text-[10px] bg-blue-600 text-white px-3 py-1.5 rounded-full hover:bg-blue-700 font-bold uppercase tracking-wider shadow-sm transition-transform active:scale-95"
              >
                Pilih Lokasi
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (status === 'loading') return <div className="flex items-center justify-center h-screen text-gray-500">Memuat Sesi...</div>
  if (status === 'unauthenticated') return <LandingPage />

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-gray-100">
      
      <EditDataModal 
        data={editingItem} 
        onClose={() => setEditingItem(null)} 
        onSuccess={() => { loadData(); setEditingItem(null) }} 
      />

      <DetailModal 
        data={detailItem} 
        onClose={() => setDetailItem(null)} 
      />

      <header className="bg-white border-b h-16 flex items-center justify-between px-6 shadow-sm z-30 flex-shrink-0">
        <div className="flex items-center gap-2">
          <h1 className="font-bold text-xl text-blue-900 tracking-tight">SPK Laundry <span className="text-blue-500 font-light">Demo</span></h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden md:block">
            <p className="text-sm font-bold text-gray-700">{session?.user?.name || 'Super Admin'}</p>
            <p className="text-xs text-gray-500 uppercase">{session?.user?.role || 'Guest'}</p>
          </div>
          <button onClick={() => signOut({ callbackUrl: '/' })} className="bg-red-50 text-red-600 px-4 py-2 rounded-md text-sm font-medium hover:bg-red-100 border border-red-200 transition-colors">Keluar 🚪</button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-full md:w-1/3 p-4 overflow-y-auto bg-gray-50 border-r border-gray-200 flex flex-col gap-4">
          <div className="space-y-3 p-4 bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="flex justify-between items-center border-b pb-2 mb-2">
              <h2 className="font-bold text-gray-700 text-sm">Manajemen Data</h2>
              <button onClick={handleDeleteAll} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 hover:bg-red-50 px-2 py-1 rounded transition"><RefreshCw size={12} /> Reset DB</button>
            </div>
            <UploadForm onSuccess={loadData} />
            <div className="pt-2 border-t mt-2"><AddDataModal onSuccess={loadData} /></div>
          </div>

          {loading ? (
            <div className="text-center py-10 text-gray-400">Sedang memuat data...</div>
          ) : (
            <div className="pb-10 space-y-1">
              <div className="flex justify-between items-center mb-3 px-1">
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider">List Lokasi</h2>
                {activeFilter !== 'ALL' && (
                  <button onClick={() => setActiveFilter('ALL')} className="group flex items-center gap-1.5 px-3 py-1 text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-200 rounded-full hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                    <RotateCcw size={12} className="group-hover:-rotate-180 transition-transform duration-500" /> Reset
                  </button>
                )}
              </div>

              <div className="mb-4 px-1">
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Cari nama laundry..." 
                    className="w-full pl-9 pr-10 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                  {searchTerm && (
                    <button onClick={() => setSearchTerm('')} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 transition-colors">
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>

              {searchedData.length === 0 ? (
                <div className="text-center py-10 text-gray-400"><p>Tidak ada data yang cocok</p></div>
              ) : (
                <>
                  <FolderGroup title="Terpilih / Approved" color="bg-blue-600 hover:bg-blue-700" count={takenList.length} type="TAKEN">
                    {takenList.map(item => <LaundryCard key={item.id} item={item} isTaken={true} />)}
                    {takenList.length === 0 && <p className="text-center text-xs text-gray-400 p-2 italic">Tidak ada data</p>}
                  </FolderGroup>

                  {/* 👇 FOLDER BARU: HIGH COST HIGH VALUE (UNGU) 👇 */}
                  <FolderGroup title="High Cost High Value" color="bg-purple-600 hover:bg-purple-700" count={premiumTier.length} type="PREMIUM" icon="💎">
                    {premiumTier.map((item, idx) => <LaundryCard key={item.id} item={item} rank={idx + 1} />)}
                    {premiumTier.length === 0 && <p className="text-center text-xs text-gray-400 p-2 italic">Tidak ada laundry sultan</p>}
                  </FolderGroup>

                  <FolderGroup title="High Rating (Standard)" color="bg-green-600 hover:bg-green-700" count={highTier.length} type="HIGH">
                    {highTier.map((item, idx) => <LaundryCard key={item.id} item={item} rank={premiumTier.length + idx + 1} />)}
                  </FolderGroup>

                  <FolderGroup title="Medium Rating (0.4 - 0.6)" color="bg-yellow-500 hover:bg-yellow-600" count={midTier.length} type="MID">
                    {midTier.map((item, idx) => <LaundryCard key={item.id} item={item} rank={premiumTier.length + highTier.length + idx + 1} />)}
                  </FolderGroup>

                  <FolderGroup title="Low Rating (< 0.4)" color="bg-red-500 hover:bg-red-600" count={lowTier.length} type="LOW">
                    {lowTier.map((item, idx) => <LaundryCard key={item.id} item={item} rank={premiumTier.length + highTier.length + midTier.length + idx + 1} />)}
                  </FolderGroup>
                </>
              )}
            </div>
          )}
        </div>

        <div className="w-full md:w-2/3 h-full relative">
          <MapWithNoSSR data={filteredMapData} hoveredId={hoveredId} />
        </div>
      </div>
    </div>
  )
}