import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'
import prisma from "@/lib/prisma" 

if (process.env.NODE_ENV !== 'production') global.prisma = prisma

// GET - Ambil Data
export async function GET() {
  const rawData = await prisma.laundry.findMany()

  const KRITERIA = {
    c1_jiwa:  { bobot: 0.40, jenis: 'benefit' },
    c2_akses: { bobot: 0.15, jenis: 'benefit' },
    c3_visib: { bobot: 0.10, jenis: 'benefit' },
    c4_sewa:  { bobot: 0.25, jenis: 'cost' },
    c5_saing: { bobot: 0.10, jenis: 'cost' }
  };

  let pembagi = {};
  for (let key in KRITERIA) {
    let sumKuadrat = 0;
    rawData.forEach(item => { sumKuadrat += Math.pow(item[key], 2); });
    pembagi[key] = Math.sqrt(sumKuadrat) || 1; 
  }

  let idealPositif = {};
  let idealNegatif = {};

  for (let key in KRITERIA) {
    let nilaiTerbobot = rawData.map(item => (item[key] / pembagi[key]) * KRITERIA[key].bobot);
    if (KRITERIA[key].jenis === 'benefit') {
      idealPositif[key] = Math.max(...nilaiTerbobot);
      idealNegatif[key] = Math.min(...nilaiTerbobot);
    } else { 
      idealPositif[key] = Math.min(...nilaiTerbobot);
      idealNegatif[key] = Math.max(...nilaiTerbobot);
    }
  }

  const finalData = rawData.map((item) => {
    let dPlus = 0;
    let dMin = 0;

    for (let key in KRITERIA) {
      let normalTerbobot = (item[key] / pembagi[key]) * KRITERIA[key].bobot;
      dPlus += Math.pow(idealPositif[key] - normalTerbobot, 2);
      dMin += Math.pow(normalTerbobot - idealNegatif[key], 2);
    }

    dPlus = Math.sqrt(dPlus);
    dMin = Math.sqrt(dMin);
    let skor = (dMin + dPlus) === 0 ? 0 : dMin / (dMin + dPlus);

    if (item.c5_saing < 2) {
      skor = skor * 0.80; 
    }

    return { ...item, skor_akhir: skor };
  });

  finalData.sort((a, b) => b.skor_akhir - a.skor_akhir);
  return NextResponse.json(finalData)
}

// POST - Simpan Data (FIX CSV IMAGE PARSING)
export async function POST(request) {
  try {
    const body = await request.json()
    
    // CASE 1: Upload Excel/CSV (Array)
    if (Array.isArray(body)) {
      const dataSiapMasuk = body.map(item => {
        
        // 👇👇 LOGIC BARU: LEBIH AMAN & KUAT 👇👇
        let imagesArray = [];
        
        // Cek apakah properti 'images' ada isinya?
        // Kita paksa ubah ke String dulu biar aman, lalu trim
        const imageString = item.images ? String(item.images).trim() : "";

        if (imageString !== "") {
             // Split berdasarkan koma, lalu bersihkan spasi di tiap link
             imagesArray = imageString.split(',').map(url => url.trim());
        }
        // 👆👆 SELESAI LOGIC 👆👆

        return {
          nama: item.nama || "Tanpa Nama", // Default value biar ga error
          latitude: parseFloat(item.latitude || 0),
          longitude: parseFloat(item.longitude || 0),
          c1_jiwa: parseInt(item.c1_jiwa || 0),
          c2_akses: parseInt(item.c2_akses || 1),
          c3_visib: parseInt(item.c3_visib || 1),
          c4_sewa: parseInt(item.c4_sewa || 0),
          c5_saing: parseInt(item.c5_saing || 0),
          status: 'AVAILABLE',
          images: imagesArray // Masukkan array hasil parsing
        }
      })

      // Simpan Banyak Data
      await prisma.laundry.createMany({
        data: dataSiapMasuk,
        skipDuplicates: true,
      })

      return NextResponse.json({ message: "Sukses upload data Excel!" })
    }
    
    // CASE 2: Input Manual (Object)
    else {
      if (!body.nama || !body.latitude || !body.longitude) {
        return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 })
      }

      const newData = await prisma.laundry.create({
        data: {
          nama: body.nama,
          latitude: parseFloat(body.latitude),
          longitude: parseFloat(body.longitude),
          c1_jiwa: parseInt(body.c1_jiwa),
          c2_akses: parseInt(body.c2_akses),
          c3_visib: parseInt(body.c3_visib),
          c4_sewa: parseInt(body.c4_sewa),
          c5_saing: parseInt(body.c5_saing),
          images: body.images || [], 
          status: 'AVAILABLE'
        }
      })

      return NextResponse.json(newData)
    }

  } catch (error) {
    console.error("Gagal simpan data:", error)
    // Tampilkan pesan error detail biar tau salahnya dimana
    return NextResponse.json({ error: "Gagal menyimpan: " + error.message }, { status: 500 })
  }
}

// PUT - Edit Data
export async function PUT(request) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  try {
    const body = await request.json()
    
    if (!id) return NextResponse.json({ error: "ID tidak ditemukan" }, { status: 400 })

    const updated = await prisma.laundry.update({
      where: { id: parseInt(id) },
      data: {
        nama: body.nama,
        latitude: parseFloat(body.latitude),
        longitude: parseFloat(body.longitude),
        c1_jiwa: parseInt(body.c1_jiwa),
        c2_akses: parseInt(body.c2_akses),
        c3_visib: parseInt(body.c3_visib),
        c4_sewa: parseInt(body.c4_sewa),
        c5_saing: parseInt(body.c5_saing),
        images: body.images || [], 
      }
    })
    
    return NextResponse.json(updated)
  } catch (error) {
    console.error("Gagal edit:", error)
    return NextResponse.json({ error: "Gagal mengupdate data" }, { status: 500 })
  }
}

// PATCH & DELETE
export async function PATCH(request, { params }) {
  const id = parseInt(params.id)
  try {
    const updated = await prisma.laundry.update({ where: { id: id }, data: { status: 'TAKEN' } })
    return NextResponse.json(updated)
  } catch (error) { return NextResponse.json({ error: "Gagal update status" }, { status: 500 }) }
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  try {
    if (id) {
      await prisma.laundry.delete({ where: { id: parseInt(id) } })
      return NextResponse.json({ message: "Data berhasil dihapus" })
    } else {
      await prisma.laundry.deleteMany({}) 
      return NextResponse.json({ message: "Semua data berhasil direset" })
    }
  } catch (error) { return NextResponse.json({ error: "Gagal menghapus data" }, { status: 500 }) }
}