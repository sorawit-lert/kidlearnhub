'use client';
import React, { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './dashboard.module.css';
import { setCurrentKid } from '@/lib/kidSession';

interface Kid {
  id: string | number;
  name: string;
  age?: number;
}

interface UserProfile {
  name: string;
  role: string;
  kids?: Kid[];
}

export default function ParentDashboard() {
  const [me, setMe] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    api.get('/users/me')
      .then(res => {
        if (res.data.role !== 'parent') {
          router.push('/');
        } else {
          setMe(res.data);
        }
      })
      .catch(() => router.push('/auth/login'))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        {/* 🎨 THEME CHANGE 1: เปลี่ยน 'text-primary' เป็น {styles.textThemePrimary} */}
        <div className={`spinner-border ${styles.textThemePrimary}`} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!me) return null;

  return (
    <div className={styles.dashboardContainer}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          {/* 🎨 THEME CHANGE 2: เพิ่ม {styles.textThemePrimary} และ fw-bold */}
          <h1 className={`mb-0 fw-bold ${styles.textThemePrimary}`}>Parent Dashboard</h1>
          <p className="lead mb-0 text-muted">Welcome, <strong>{me.name}</strong>!</p>
        </div>
        <div>
          <Link href="/profile" className="btn btn-outline-secondary">Manage Profile</Link>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            {/* 🎨 THEME CHANGE 3: เพิ่ม {styles.textThemePrimary} */}
            <h4 className={`card-title mb-0 ${styles.textThemePrimary}`}>Your Kids</h4>
            
            {/* 🎨 THEME CHANGE 4: เปลี่ยน 'btn-primary' เป็น {styles.btnThemeAccent} */}
            {/* <button className={`btn ${styles.btnThemeAccent}`}>+ Add Kid</button> */}
          </div>
          <hr />
          {me.kids && me.kids.length > 0 ? (
            <div className="list-group">
              {me.kids.map((kid) => (
                <div key={kid.id} className="list-group-item d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="mb-1">{kid.name}</h5>
                    <small>Age: {kid.age ?? '-'}</small>
                  </div>
                  <div className="btn-group">
                    {/* 🎨 THEME CHANGE 5: เปลี่ยน 'btn-outline-secondary' เป็น {styles.btnThemePrimaryOutline} */}
                    <button
                      className={`btn ${styles.btnThemePrimaryOutline} btn-sm`}
                      onClick={() => {
                        setCurrentKid({ id: String(kid.id), name: kid.name, age: kid.age });
                        router.push('/dashboard/kid');
                      }}
                    >
                      View Content
                    </button>
                    {/* <button className="btn btn-outline-danger btn-sm">Edit</button> */}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-4">
              <p className="text-muted">You haven't added any kids yet.</p>
              {/* 🎨 THEME CHANGE 6: เปลี่ยน 'btn-primary' เป็น {styles.btnThemeAccent} */}
              {/* <button className={`btn ${styles.btnThemeAccent}`}>Add Your First Kid</button> */}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}