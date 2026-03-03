'use client';
import React, { useState } from 'react';
import api from '@/lib/api';
import { setToken } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './login.module.css'; // Import CSS Module

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/login', { email, password });
      const token = res.data.access_token;
      setToken(token);
      
      const me = await api.get('/users/me');
      const role = me.data.role;
      localStorage.setItem('kidlearn_role', role);
      
      switch (role) {
        case 'parent':
          router.push('/dashboard/parent');
          break;
        case 'creator':
          router.push('/dashboard/creator');
          break;
        case 'admin':
          router.push('/dashboard/admin');
          break;
        case 'kid':
          router.push('/dashboard/kid');
          break;
        default:
          router.push('/profile');
      }
    } catch (err: any) {
      setError('Login failed. Please check your email and password.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.loginContainer}>
      <div className={`card shadow-lg ${styles.loginCard}`}>
        <div className="card-body p-5">
          {/* 🎨 THEME CHANGE: เพิ่ม 'text-primary' (Teal) ให้กับหัวข้อ */}
          <h2 className="card-title text-center mb-4 text-primary fw-bold">Welcome Back!</h2>
          
          <form onSubmit={handleLogin}>
            {error && <div className="alert alert-danger">{error}</div>}
            
            <div className="mb-3">
              <label htmlFor="emailInput" className="form-label">Email Address</label>
              <input
                id="emailInput"
                className="form-control form-control-lg"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="mb-4">
              <label htmlFor="passwordInput" className="form-label">Password</label>
              <input
                id="passwordInput"
                className="form-control form-control-lg"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <div className="d-grid">
              {/* 🎨 THEME CHANGE: เปลี่ยน 'btn-primary' เป็น 'btn-accent' (Yellow) และเพิ่ม 'fw-bold' */}
              <button className="btn btn-accent btn-lg fw-bold" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    {' '}Loading...
                  </>
                ) : (
                  'Login'
                )}
              </button>
            </div>
          </form>

          <div className="text-center mt-4">
            <p>
              Don't have an account?{' '}
              {/* ลิงก์นี้จะเป็นสี Teal โดยอัตโนมัติจาก globals.css */}
              <Link href="/auth/register" className={styles.themeLink}>Sign Up</Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}