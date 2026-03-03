// src/app/layout.tsx
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/globals.css'; // 🎨 CSS ที่เราแก้ไข จะถูกโหลดที่นี่
import MainNav from '@/components/MainNav';
import Script from 'next/script'; // ‼️ ต้อง Import Script เพื่อให้ปุ่ม Hamburger ทำงาน

export const metadata = {
  title: 'KidLearn Hub',
  description: 'KidLearn Hub - learning media for kids',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <MainNav />
        {/* 🎨 THEME CHANGE: ลบ 'container' และ 'mt-4' ออก
            เพื่อให้แต่ละหน้า (เช่น Home) ควบคุม layout ของตัวเองได้ */}
        <main>{children}</main>

        {/* ‼️ IMPORTANT: เพิ่ม Bootstrap JS ตรงนี้
            เพื่อให้ปุ่ม Hamburger (Toggler) ใน Navbar ทำงานได้ */}
        <Script
          src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"
          integrity="sha384-geWF76RCwLtnZ8qwWowPQNguL3RmwHVBC9FhGdlKrxdiJJigb/j/68SIy3Te4Bkz"
          crossOrigin="anonymous"
        />
      </body>
    </html>
  );
}