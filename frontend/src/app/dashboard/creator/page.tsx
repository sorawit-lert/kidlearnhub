'use client';
import React, { useEffect, useState, useMemo } from 'react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// 🎨 THEME CHANGE 1: Import CSS Module
import styles from './creator-dashboard.module.css';

type Rendition = { id: string; type: string; path: string };
type ContentItem = {
  id: string;
  title: string;
  description?: string;
  category?: string;
  renditions?: Rendition[];
  createdAt?: string;
};

export default function CreatorDashboard() {
  const [me, setMe] = useState<any>(null);
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');

  // ... (profile edit modal states)
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profileBusy, setProfileBusy] = useState(false);

  // ... (password change controls)
  const [changePassword, setChangePassword] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // ... (buildMediaUrl function - no change)
  function buildMediaUrl(path?: string | null) {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    if (path.startsWith('/storage')) return `${api.defaults.baseURL}${path}`;
    if (path.startsWith('storage')) return `${api.defaults.baseURL}/${path}`;
    if (path.startsWith('uploads/')) return `${api.defaults.baseURL}/storage/${path}`;
    return `${api.defaults.baseURL}/${path.replace(/^\/+/, '')}`;
  }

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    api.get('/users/me')
      .then(res => {
        if (!mounted) return;
        setMe(res.data);
        if (res.data?.role !== 'creator') {
          router.push('/');
          return;
        }
        return api.get('/contents/mine');
      })
      .then(res => {
        if (!mounted) return;
        if (res && res.data) setContents(res.data);
      })
      .catch(err => {
        console.error('Creator dashboard error', err);
        router.push('/auth/login');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => { mounted = false; };
  }, [router]);

  const filteredContents = useMemo(() => {
    if (searchQuery.trim() === '') {
      return contents; // ถ้าช่องค้นหาว่าง, แสดงทั้งหมด
    }
    const q = searchQuery.toLowerCase();
    return contents.filter((c: ContentItem) => {
      const titleMatch = c.title?.toLowerCase().includes(q) ?? false;
      const descMatch = c.description?.toLowerCase().includes(q) ?? false;
      const categoryMatch = c.category?.toLowerCase().includes(q) ?? false;
      return titleMatch || descMatch || categoryMatch;
    });
  }, [contents, searchQuery]); // dependencies

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <div className={`spinner-border ${styles.textThemePrimary}`} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!me) return null; // redirecting or loading

  async function handleDelete(id: string) {
    if (!confirm('Delete this content? This action cannot be undone.')) return;
    setBusyId(id);
    try {
      await api.delete(`/contents/${id}`);
      setContents(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error('Failed to delete content', err);
      alert('Failed to delete content');
    } finally {
      setBusyId(null);
    }
  }

  function renderPoster(c: ContentItem) {
    const thumb = c.renditions?.find(r => r.type === 'thumbnail') ?? c.renditions?.find(r => r.type === 'original' || r.type === 'mp4');
    const url = buildMediaUrl(thumb?.path ?? null);
    if (!url) {
      // 🎨 THEME CHANGE 3: เพิ่มขอบมนให้ placeholder
      return <div className={styles.cardImageTop} style={{ height: 140, background: '#f5f5f5' }} />;
    }
    return (
      // 🎨 THEME CHANGE 4: เพิ่ม {styles.cardImageTop} (ขอบมน)
      <img src={url} alt={c.title} className={styles.cardImageTop} style={{ width: '100%', height: 140, objectFit: 'cover' }} />
    );
  }

  // ... (openEditProfile function - no change)
  const openEditProfile = () => {
    setProfileName(me?.name ?? '');
    setProfileEmail(me?.email ?? '');
    setChangePassword(false);
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowEditProfile(true);
  };
  
  // ... (handleSaveProfile function - no change)
  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!profileName.trim() || !profileEmail.trim()) return alert('Please fill in name and email.');
    if (changePassword) {
      if (!oldPassword) return alert('Please enter your current password.');
      if (!newPassword || newPassword.length < 6) return alert('New password must be at least 6 characters.');
      if (newPassword !== confirmPassword) return alert('New password and confirm password do not match.');
    }

    setProfileBusy(true);
    try {
      const payload: any = { name: profileName.trim(), email: profileEmail.trim() };
      if (changePassword) {
        payload.oldPassword = oldPassword;
        payload.newPassword = newPassword;
      }
      const res = await api.put('/users/me', payload);
      setMe(res.data);
      setShowEditProfile(false);
      alert('Profile updated successfully');
    } catch (err: any) {
      console.error('Failed to update profile', err);
      const msg = err?.response?.data?.message || err?.message || 'Update failed';
      alert(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setProfileBusy(false);
    }
  };


  return (
    <div className={styles.dashboardContainer}>
      <div className="py-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h2 className={`mb-0 fw-bold ${styles.textThemePrimary}`}>Creator Dashboard</h2>
            <small className="text-muted">Welcome, <strong>{me.name}</strong></small>
          </div>
          <div>
            <Link href="/contents/upload" className={`btn ${styles.btnThemeAccent} fw-bold me-2`}>Create Content</Link>
            <button className={`btn ${styles.btnThemePrimaryOutline} me-2`} onClick={openEditProfile}>Edit Profile</button>
          </div>
        </div>

        {/* ‼️ 5. เพิ่มช่องค้นหา (Search Input) */}
        <div className="mb-3">
          <input
            type="text"
            className={`form-control ${styles.themeFormControl}`}
            placeholder="Search your content by title, description, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div>
          {/* ‼️ 6. อัปเดต Logic การแสดงผล (Empty State) */}
          {contents.length === 0 ? (
            // กรณีไม่มี content เลย
            <div className="alert alert-info">You have no contents yet. Click "Create Content" to add your first one.</div>
          ) : filteredContents.length === 0 ? (
            // กรณีมี content แต่ค้นหาไม่เจอ
            <div className="alert alert-secondary text-center">
              No content found matching your search.
            </div>
          ) : (
            // ‼️ 7. Render รายการจาก `filteredContents` (แทน `contents`)
            <div className="row g-3">
              {filteredContents.map(c => (
                <div className="col-md-6" key={c.id}>
                  <div className="card h-100 shadow-sm border-0">
                    {renderPoster(c)}
                    <div className="card-body d-flex flex-column">
                      <h5 className={`card-title ${styles.textThemePrimary}`}>{c.title}</h5>
                      <p className="card-text text-truncate" style={{ maxHeight: 48 }}>{c.description ?? ''}</p>
                      <div className="mt-auto d-flex justify-content-between align-items-center">
                        <div>
                          <Link href={`/contents/${c.id}`} className={`btn ${styles.btnThemePrimaryOutline} btn-sm me-2`}>View</Link>
                          <Link href={`/contents/${c.id}/edit`} className="btn btn-outline-warning btn-sm me-2">Edit</Link>
                        </div>
                        <div>
                          <button
                            className="btn btn-danger btn-sm"
                            disabled={busyId === c.id}
                            onClick={() => handleDelete(c.id)}
                          >
                            {busyId === c.id ? (
                              <span className="spinner-border spinner-border-sm" role="status" />
                            ) : 'Delete'}
                          </button>
                        </div>
                      </div>
                      <div className="mt-2">
                        <small className="text-muted">Created: {c.createdAt ? new Date(c.createdAt).toLocaleString() : '-'}</small>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ... (Edit Profile Modal - เหมือนเดิม) ... */}
        {showEditProfile && (
          <div className="modal-backdrop show" style={{ position: 'fixed', inset: 0, zIndex: 1050, backgroundColor: 'transparent' , opacity: 1, backdropFilter: 'blur(2px)' }}>
            <div className="d-flex justify-content-center align-items-start" style={{ paddingTop: 80 }}>
              <div className="card" style={{ width: 640 }}>
                <div className="card-body">
                  <h5 className={`card-title mb-3 ${styles.textThemePrimary}`}>Edit Profile</h5>
                  <form onSubmit={handleSaveProfile}>
                    {/* ... (Modal Form Fields - เหมือนเดิม) ... */}
                    <div className="mb-3">
                      <label className="form-label">Full Name</label>
                      <input type="text" className="form-control" value={profileName} onChange={e => setProfileName(e.target.value)} disabled={profileBusy} />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Email</label>
                      <input type="email" className="form-control" value={profileEmail} onChange={e => setProfileEmail(e.target.value)} disabled={profileBusy} />
                    </div>
                    <hr />
                    <div className="form-check mb-3">
                      <input 
                        className={`form-check-input ${styles.themeCheckInput}`} 
                        type="checkbox" 
                        id="changePasswordCheck" 
                        checked={changePassword} 
                        onChange={e => setChangePassword(e.target.checked)} 
                        disabled={profileBusy} 
                      />
                      <label className="form-check-label" htmlFor="changePasswordCheck">Change password</label>
                    </div>
                    {changePassword && (
                      <>
                        <div className="mb-3">
                          <label className="form-label">Current Password</label>
                          <input type="password" className="form-control" value={oldPassword} onChange={e => setOldPassword(e.target.value)} disabled={profileBusy} />
                        </div>
                        <div className="mb-3">
                          <label className="form-label">New Password</label>
                          <input type="password" className="form-control" value={newPassword} onChange={e => setNewPassword(e.target.value)} disabled={profileBusy} />
                        </div>
                        <div className="mb-3">
                          <label className="form-label">Confirm New Password</label>
                          <input type="password" className="form-control" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} disabled={profileBusy} />
                        </div>
                      </>
                    )}
                    <div className="d-flex justify-content-end gap-2">
                      <button type="button" className="btn btn-secondary" onClick={() => setShowEditProfile(false)} disabled={profileBusy}>Cancel</button>
                      <button type="submit" className={`btn ${styles.btnThemeAccent} fw-bold`} disabled={profileBusy}>
                        {profileBusy ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" />
                            Saving...
                          </>
                        ) : 'Save'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
