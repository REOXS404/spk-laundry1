import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'

const prisma = global.prisma || new PrismaClient()
if (process.env.NODE_ENV !== 'production') global.prisma = prisma

// API buat update status jadi TAKEN
export async function PATCH(request, { params }) {
  const id = parseInt(params.id)
  
  try {
    const updated = await prisma.laundry.update({
      where: { id: id },
      data: { status: 'TAKEN' }
    })
    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json({ error: "Gagal update" }, { status: 500 })
  }
}