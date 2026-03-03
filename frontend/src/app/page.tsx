// ‼️ 1. เปลี่ยนเป็น Client Component
'use client';

import Link from 'next/link';
// ‼️ 2. Import Hooks ที่จำเป็น
import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function Home() {
  // ‼️ 3. สร้าง State เพื่อเก็บ Token และสถานะการโหลด
  const [token, setToken] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  
  const pathname = usePathname();

  // ‼️ 4. ใช้ useEffect เพื่อดึง Token จาก localStorage 
  //    (จะทำงาน "หลังจาก" ที่ Component โหลดบน Client แล้วเท่านั้น)
  useEffect(() => {
    setIsClient(true);
    setToken(localStorage.getItem('kidlearn_token'));
  }, [pathname]); // ให้เช็คใหม่ทุกครั้งที่ URL เปลี่ยน (เหมือนใน MainNav)

  return (
    <div className="d-flex flex-column justify-content-center align-items-center text-center hero-vh-100">
      
      <div className="container">

        {/* ... (ส่วนหัวข้อและคำโปรยเหมือนเดิม) ... */}
        <h1 className="display-3 fw-bold mb-3">
          Welcome to KidLearn Hub
        </h1>
        <p className="lead text-muted mb-4">
          Your trusted hub for safe and fun learning.
        </p>


        {/* ‼️ 5. เพิ่มเงื่อนไขการแสดงผล ‼️
            - 'isClient && !token' หมายถึง:
            - 1. ต้องแน่ใจว่าโค้ดรันบน Client แล้ว (isClient)
            - 2. และ ต้องไม่มี Token ( !token )
            - ... ถึงจะแสดงปุ่ม "Get Started" และ "Login"
        */}
        {isClient && !token && (
          <div className="d-grid gap-2 d-sm-flex justify-content-sm-center">
            
            <Link href="/auth/register" className="btn btn-accent btn-lg px-4 gap-3 fw-bold">
              Get Started
            </Link>
            <Link href="/auth/login" className="btn btn-outline-secondary btn-lg px-4">
              Login
            </Link>
          </div>
        )}

        {/* ถ้า isClient เป็น true และ token "มี" อยู่, ส่วนนี้จะ render เป็น null (ว่างเปล่า) */}

      </div>
    </div>
  );
}