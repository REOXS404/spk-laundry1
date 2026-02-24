// middleware.ts
export { default } from "next-auth/middleware"

export const config = {
  // Kosongkan matcher biar dia gak nge-blokir halaman apapun secara otomatis.
  // Kita serahkan urusan proteksi ke logic "if (status === ...)" di dalam page.tsx
  matcher: [] 
}