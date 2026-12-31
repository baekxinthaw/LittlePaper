import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Little Paper | Stationery & Gifts', description: 'A little joy in every page.' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
