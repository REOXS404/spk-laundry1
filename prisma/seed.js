const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  // Data Laundry Bogor
  const dataLaundry = [
    { nama: "L1 Stasiun Bogor Hub", latitude: -6.5999, longitude: 106.7995, c1_jiwa: 9500, c2_akses: 5, c3_visib: 5, c4_sewa: 150, c5_saing: 25 },
    { nama: "L2 Kebun Raya Side", latitude: -6.6025, longitude: 106.8050, c1_jiwa: 3500, c2_akses: 4, c3_visib: 5, c4_sewa: 90, c5_saing: 5 },
    { nama: "L3 Air Mancur Area", latitude: -6.5950, longitude: 106.7950, c1_jiwa: 5000, c2_akses: 4, c3_visib: 4, c4_sewa: 60, c5_saing: 8 },
    { nama: "L4 Botani Square", latitude: -6.6060, longitude: 106.8100, c1_jiwa: 7000, c2_akses: 5, c3_visib: 5, c4_sewa: 180, c5_saing: 15 },
    { nama: "L5 Surya Kencana", latitude: -6.6150, longitude: 106.8150, c1_jiwa: 6500, c2_akses: 2, c3_visib: 4, c4_sewa: 75, c5_saing: 12 },
    { nama: "L6 Warung Jambu", latitude: -6.5850, longitude: 106.8000, c1_jiwa: 4500, c2_akses: 5, c3_visib: 4, c4_sewa: 55, c5_saing: 6 },
    { nama: "L7 Yasmin Sector", latitude: -6.5700, longitude: 106.7800, c1_jiwa: 4000, c2_akses: 4, c3_visib: 3, c4_sewa: 45, c5_saing: 4 },
    { nama: "L8 Tajur Tas", latitude: -6.6200, longitude: 106.8200, c1_jiwa: 3000, c2_akses: 3, c3_visib: 5, c4_sewa: 40, c5_saing: 3 },
    { nama: "L9 Sawojajar", latitude: -6.5900, longitude: 106.7900, c1_jiwa: 5500, c2_akses: 3, c3_visib: 3, c4_sewa: 50, c5_saing: 7 },
    { nama: "L10 Empang Arab", latitude: -6.6100, longitude: 106.7900, c1_jiwa: 6000, c2_akses: 2, c3_visib: 3, c4_sewa: 40, c5_saing: 9 }
  ]

  console.log(' Mulai menanam data...')

  // Hapus data lama dulu biar gak dobel (Opsional, tapi bagus)
  await prisma.laundry.deleteMany({}) 

  for (const item of dataLaundry) {
    const laundry = await prisma.laundry.create({
      data: item,
    })
    console.log(`✅ Berhasil dibuat: ${laundry.nama}`)
  }

  console.log('🏁 Selesai! Data sudah masuk database.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })