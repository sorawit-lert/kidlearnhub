'use client';
import React, { useState } from 'react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './register.module.css'; // Import CSS Module

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'parent' | 'creator'>('parent'); 
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      setLoading(false);
      return;
    }

    try {
      await api.post('/auth/signup', { email, name, password, role });
      // ‼️ NOTE: เปลี่ยนจาก alert() เป็นการเก็บข้อความใน State
      // แต่เพื่อความง่ายตามโค้ดเดิม จะยังคง alert() ไว้
      // ในแอปจริง ควรใช้ state + component แสดงผล
      alert('Sign up successful! Please log in.');
      router.push('/auth/login');
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'An unexpected error occurred.';
      if (Array.isArray(errorMessage)) {
        setError(errorMessage.join(', '));
      } else {
        setError(errorMessage);
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.registerContainer}>
      <div className={`card shadow-lg ${styles.registerCard}`}>
        <div className="card-body p-5">
          {/* 🎨 THEME CHANGE: เพิ่ม 'text-primary' (Teal) ให้กับหัวข้อ */}
          <h2 className="card-title text-center mb-4 text-primary fw-bold">Create an Account</h2>

          <form onSubmit={handleSignup}>
            {error && <div className="alert alert-danger">{error}</div>}

            <div className="mb-3">
              <label htmlFor="nameInput" className="form-label">Full Name</label>
              <input
                id="nameInput"
                className="form-control form-control-lg"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="emailInput" className="form-label">Email Address</label>
              <input
                id="emailInput"
                type="email"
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
              <div className="form-text">At least 6 characters.</div>
            </div>

            {/* Role selector (ปุ่มนี้จะเป็นขอบสี Teal สวยอยู่แล้ว) */}
            <div className="mb-4">
              <label className="form-label d-block">Register as</label>
              <div className="btn-group" role="group" aria-label="Role selection">
                <input
                  type="radio"
                  className="btn-check"
                  name="role"
                  id="roleParent"
                  value="parent"
                  checked={role === 'parent'}
                  onChange={() => setRole('parent')}
                />
                <label className={`btn ${role === 'parent' ? styles.btnThemePrimaryActive : styles.btnThemePrimaryOutline}`} htmlFor="roleParent">Parent</label>

                <input
                  type="radio"
                  className="btn-check"
                  name="role"
                  id="roleCreator"
                  value="creator"
                  checked={role === 'creator'}
                  onChange={() => setRole('creator')}
                />
                <label className={`btn ${role === 'creator' ? styles.btnThemePrimaryActive : styles.btnThemePrimaryOutline}`} htmlFor="roleCreator">Creator</label>
              </div>
              <div className="form-text mt-2">
                Select <strong>Parent</strong> if you want to manage kids. Select <strong>Creator</strong> if you will upload or create learning content.
              </div>
            </div>

            <div className="d-grid">
              {/* 🎨 THEME CHANGE: เปลี่ยน 'btn-primary' เป็น 'btn-accent' (Yellow) และเพิ่ม 'fw-bold' */}
              <button className="btn btn-accent btn-lg fw-bold" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    {' '}Creating Account...
                  </>
                ) : (
                  'Sign Up'
                )}
              </button>
            </div>
          </form>

          <div className="text-center mt-4">
            <p>
              Already have an account?{' '}
              {/* ลิงก์นี้จะเป็นสี Teal โดยอัตโนมัติ */}
              <Link href="/auth/login" className={styles.themeLink}>Login</Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}