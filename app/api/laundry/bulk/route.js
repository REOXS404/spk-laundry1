import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'

const prisma = global.prisma || new PrismaClient()
if (process.env.NODE_ENV !== 'production') global.prisma = prisma

export async function POST(request) {
  try {
    const body = await request.json() // Terima data JSON dari frontend
    
    // Pastikan body adalah array (banyak data)
    if (!Array.isArray(body)) {
      return NextResponse.json({ error: "Format data harus array" }, { status: 400 })
    }

    // Bersihkan data biar sesuai format Database (Konversi string ke angka)
    const dataSiapMasuk = body.map(item => ({
      nama: item.nama,
      latitude: parseFloat(item.latitude),
      longitude: parseFloat(item.longitude),
      c1_jiwa: parseInt(item.c1_jiwa),
      c2_akses: parseInt(item.c2_akses),
      c3_visib: parseInt(item.c3_visib),
      c4_sewa: parseInt(item.c4_sewa),
      c5_saing: parseInt(item.c5_saing),
      // image_url & companyId kita biarin null dulu buat MVP
    }))

    // Masukin ke Supabase (Create Many)
    await prisma.laundry.createMany({
      data: dataSiapMasuk,
      skipDuplicates: true, // Biar gak error kalau ada data dobel (opsional)
    })

    return NextResponse.json({ message: "Sukses upload data!" })

  } catch (error) {
    console.error("Gagal upload:", error)
    return NextResponse.json({ error: "Gagal menyimpan data" }, { status: 500 })
  }
}