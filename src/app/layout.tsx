import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "3D ALMATY", description: "Интерактивная 3D-карта и цифровой двойник Алматы" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
