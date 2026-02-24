import type { Metadata } from "next";
import "./globals.css";
import Providers from "../components/Providers"; // Import Provider

export const metadata: Metadata = {
  title: "SPK Laundry",
  description: "Sistem Pendukung Keputusan Pemilihan Lokasi Laundry",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body style={{ fontFamily: 'sans-serif' }}>
        {/* Di sini kita PASANG Providernya */}
        <Providers>
            {children}
        </Providers>
      </body>
    </html>
  );
}