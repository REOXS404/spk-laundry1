// components/Map.js
'use client'

// 1. IMPORT Tooltip
import { MapContainer, TileLayer, Marker, Popup, Tooltip, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect } from 'react'

// ... (Kode createFlagIcon biarin aja sama kayak sebelumnya) ...
const createFlagIcon = (color, isTaken) => {
    // ... sama ...
    const size = isTaken ? 45 : 35 
    return L.divIcon({
      className: 'custom-flag-icon',
      html: `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${color}" stroke="black" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
          <line x1="4" y1="22" x2="4" y2="15"></line>
        </svg>
      `,
      iconSize: [size, size],
      iconAnchor: [4, size],
      popupAnchor: [0, -size]
    })
}

// Komponen Pembantu buat Auto-Zoom ke Hover (Opsional, biar keren)
const FlyToHover = ({ hoveredData }) => {
    const map = useMap()
    useEffect(() => {
        if (hoveredData) {
            // Terbang ke lokasi dengan animasi smooth
            map.flyTo([hoveredData.latitude, hoveredData.longitude], 16, { duration: 1.5 })
        }
    }, [hoveredData, map])
    return null
}

const Map = ({ data, hoveredId }) => { // 2. Terima Prop hoveredId
  const center = [-6.5999, 106.7995]

  // Cari data yang lagi di-hover buat efek flyTo (Opsional)
  const hoveredData = data.find(item => item.id === hoveredId)

  return (
    <MapContainer 
        center={center} 
        zoom={13} 
        maxZoom={25} 
        style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; OpenStreetMap contributors'
        maxZoom={25}
        maxNativeZoom={19}
      />

      {/* Efek Terbang (Kalau mau dipake, uncomment baris bawah) */}
      {/* <FlyToHover hoveredData={hoveredData} /> */}

      {data.map((lokasi, index) => {
        let color = '#ef4444'; 
        if (lokasi.status === 'TAKEN') color = '#2563eb';
        else if (lokasi.skor_akhir >= 0.6) color = '#16a34a';
        else if (lokasi.skor_akhir >= 0.4) color = '#eab308';

        // Cek apakah ini marker yang lagi disorot?
        const isHovered = hoveredId === lokasi.id;

        return (
          <Marker
            key={lokasi.id}
            position={[lokasi.latitude, lokasi.longitude]}
            icon={createFlagIcon(color, lokasi.status === 'TAKEN')}
            // 🔥 TRICK: Kalau di-hover, naikin z-index biar nongol paling depan
            zIndexOffset={isHovered ? 1000 : 0} 
          >
            {/* 🔥 TOOLTIP OTOMATIS */}
            {isHovered && (
                <Tooltip permanent direction="top" offset={[0, -45]} opacity={1}>
                    <div className="text-center">
                        <strong className="text-sm block">{lokasi.nama}</strong>
                        <span className="text-xs text-gray-600">Skor: {lokasi.skor_akhir?.toFixed(4)}</span>
                        <div className="text-xs font-bold text-blue-600 mt-1">Rp {lokasi.c4_sewa} Jt</div>
                    </div>
                </Tooltip>
            )}

            {/* Popup Biasa (Muncul kalau diklik) */}
            <Popup>
              <div className="text-center min-w-[150px]">
                <strong className="text-lg block mb-1">
                    {lokasi.status !== 'TAKEN' && <span className="text-gray-500">#{index + 1} </span>}
                    {lokasi.nama}
                </strong>
                {/* ... isi popup sama kayak sebelumnya ... */}
                <hr className="my-2"/>
                <div className="text-left text-sm">
                    Sewa: Rp {lokasi.c4_sewa} Jt <br/>
                    Penduduk: {lokasi.c1_jiwa}
                </div>
              </div>
            </Popup>
          </Marker>
        )
      })}
    </MapContainer>
  )
}

export default Map