'use client';
import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { getCurrentKid, clearCurrentKid } from '@/lib/kidSession';
import styles from './kid-dashboard.module.css';

export default function KidDashboard() {
  const router = useRouter();
  const [kid, setKid] = useState<any>(null);
  const [contents, setContents] = useState<any[]>([]); 
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdVisible, setIsAdVisible] = useState(true);

  // ... (ส่วน useEffect และ useMemo เหมือนเดิม ไม่ต้องแก้) ...
  useEffect(() => {
    const k = getCurrentKid();
    if (!k) {
      router.push('/dashboard/parent');
      return;
    }
    setKid(k);

    api.get('/contents')
      .then(res => {
        const all = res.data || [];
        const kidAge = Number(k.age);

        const filtered = all.filter((c: any) => {
          const fromOK = c.age_from == null || kidAge >= c.age_from;
          const toOK   = c.age_to   == null || kidAge <= c.age_to;
          return fromOK && toOK;
        });

        setContents(filtered);
      })
      .catch(err => {
        console.warn('Failed get contents', err);
        setContents([]);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const filteredContents = useMemo(() => {
    if (searchQuery.trim() === '') {
      return contents; 
    }
    const q = searchQuery.toLowerCase();
    return contents.filter((c: any) => {
      const titleMatch = c.title?.toLowerCase().includes(q) ?? false;
      const descMatch = c.description?.toLowerCase().includes(q) ?? false;
      const categoryMatch = c.category?.toLowerCase().includes(q) ?? false;
      return titleMatch || descMatch || categoryMatch;
    });
  }, [contents, searchQuery]); 

  // ... (ส่วน helper function: buildMediaUrl และ renderPoster - เหมือนเดิม) ...
  function buildMediaUrl(path?: string | null) {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    if (path.startsWith('/storage')) return `${api.defaults.baseURL}${path}`;
    if (path.startsWith('storage')) return `${api.defaults.baseURL}/${path}`;
    if (path.startsWith('uploads/')) return `${api.defaults.baseURL}/storage/${path}`;
    return `${api.defaults.baseURL}/${path.replace(/^\/+/, '')}`;
  }

  function renderPoster(c: any) {
    const thumb = c.renditions?.find((r: any) => r.type === 'thumbnail')
              ?? c.renditions?.find((r: any) => r.type === 'original' || r.type === 'mp4');
    const url = buildMediaUrl(thumb?.path ?? null);
    if (!url) {
      return <div style={{ height: 140, background: '#f5f5f5' }} />;
    }
    return <img src={url} alt={c.title} style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 'var(--bs-border-radius) var(--bs-border-radius) 0 0' }} />;
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <div className={`spinner-border ${styles.textThemePrimary}`} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!kid) return null;

  return (
    <>
      {/* ‼️‼️ LAYOUT CHANGE: เพิ่ม .dashboardContainer ครอบเนื้อหาหลัก ‼️‼️ */}
      <div className={styles.dashboardContainer}> 
        {/* (div ที่มี padding 'pb-5 mb-5' เดิม จะอยู่ "ข้างใน" ครับ) */}
        <div className="pb-5 mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h2 className={`fw-bold ${styles.textThemePrimary}`}>Kid: {kid.name}</h2>
              <p className="text-muted">Age: {kid.age ?? '-'}</p>
            </div>
            <div>
              <button
                className={`btn ${styles.btnThemePrimaryOutline} me-2`}
                onClick={() => {
                  clearCurrentKid();
                  router.push('/dashboard/parent');
                }}
              >
                Switch Kid
              </button>
            </div>
          </div>

          <div className="mb-3">
            <input
              type="text"
              className={`form-control ${styles.themeFormControl}`}
              placeholder="Search by title, description, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="row">
            {filteredContents.length > 0 ? filteredContents.map((c: any) => (
              <div className="col-md-6 mb-3" key={c.id}>
                <div className="card h-100 shadow-sm border-0">
                  {renderPoster(c)}
                  <div className="card-body d-flex flex-column">
                    <h5 className={`card-title ${styles.textThemePrimary}`}>{c.title}</h5>
                    <p className="card-text" style={{ flex: '0 0 auto' }}>{c.description}</p>
                    <div className="mt-auto">
                      <a className={`btn ${styles.btnThemeAccent} fw-bold`} href={`/contents/${c.id}`}>Open</a>
                    </div>
                  </div>
                </div>
              </div>
            )) : (
              <div className="col-12">
                <p className="text-muted">
                  {searchQuery.trim() !== ''
                    ? 'No content found matching your search.'
                    : 'No content available for this kid.'
                  }
                </p>
              </div>
            )}
          </div>
        </div>
      </div> {/* ‼️‼️ / จบ .dashboardContainer ‼️‼️ */}


      {/* (Ad Banner อยู่ "นอก" .dashboardContainer เพื่อให้กว้างเต็มจอ) */}
      {isAdVisible && (
        <div 
          className="fixed-bottom w-100 bg-light p-3 shadow-lg" 
          style={{ zIndex: 1020 }}
        >
          <div className="container d-flex justify-content-between align-items-center">
            <div className="text-dark">
              <small className="text-muted">Advertisement</small>
              <h5 className="mb-0">
                พื้นที่สำหรับโฆษณา
              </h5>
            </div>
            <button 
              type="button" 
              className="btn-close" 
              aria-label="Close"
              onClick={() => setIsAdVisible(false)} 
            >
            </button>
          </div>
        </div>
      )}
      
    </>
  );
}