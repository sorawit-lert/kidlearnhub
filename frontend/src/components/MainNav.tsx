'use client';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import React, { useState, useEffect } from 'react';

// 🎨 THEME CHANGE 1: Import CSS Module
import styles from './MainNav.module.css';

export default function MainNav() {
  const router = useRouter();
  const pathname = usePathname();
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    setToken(localStorage.getItem('kidlearn_token'));
    setRole(localStorage.getItem('kidlearn_role'));
  }, [pathname]); 

  function logout() {
    localStorage.removeItem('kidlearn_token');
    localStorage.removeItem('kidlearn_role');
    setToken(null);
    setRole(null);
    router.push('/');
    router.refresh(); 
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm py-3 sticky-top">
      <div className="container">
        
        {/* 🎨 THEME CHANGE 2: 'text-primary' -> {styles.textThemePrimary} */}
        <Link href="/" className={`navbar-brand fw-bold fs-4 ${styles.textThemePrimary}`}>
          KidLearn Hub
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link href="/" className="nav-link">Home</Link>
            </li>
          </ul>

          <div className="d-flex align-items-center">
            {token ? (
              <>
                <span className="navbar-text me-3">Welcome!</span>
                
                {/* 🎨 THEME CHANGE 3: 'btn-outline-primary' -> {styles.btnThemePrimaryOutline} */}
                {role === 'parent' && <Link href="/dashboard/parent" className={`btn ${styles.btnThemePrimaryOutline} me-2`}>Parent Dashboard</Link>}
                {role === 'creator' && <Link href="/dashboard/creator" className={`btn ${styles.btnThemePrimaryOutline} me-2`}>Creator Dashboard</Link>}
                {role === 'admin' && <Link href="/dashboard/admin" className="btn btn-outline-dark me-2">Admin Panel</Link>} {/* (คงสีดำไว้สำหรับ Admin) */}
                {role === 'kid' && <Link href="/dashboard/kid" className={`btn ${styles.btnThemePrimaryOutline} me-2`}>My Activities</Link>}
                
                <button className="btn btn-secondary" onClick={logout}>Logout</button>
              </>
            ) : (
              <>
                {/* 🎨 THEME CHANGE 4: เพิ่ม {styles.themeLink} (Teal) */}
                <Link href="/auth/login" className={`nav-link me-2 ${styles.themeLink}`}>Login</Link>
                
                {/* 🎨 THEME CHANGE 5: 'btn-accent' -> {styles.btnThemeAccent} (Yellow) */}
                <Link href="/auth/register" className={`btn ${styles.btnThemeAccent} fw-bold`}>Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}