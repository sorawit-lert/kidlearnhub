// src/app/dashboard/admin/page.tsx
'use client';
import React, { useEffect, useState } from 'react';
import api from '@/lib/api';
import Link from 'next/link';
// ‼️ 1. Import useRouter
import { useRouter } from 'next/navigation';

// ‼️ 1. Import Icons ที่ต้องการใช้
import { 
  Speedometer2, 
  PeopleFill, 
  CollectionPlayFill, 
  TrophyFill, 
  PersonPlusFill, 
  ArrowClockwise 
} from 'react-bootstrap-icons';
// 🎨 THEME CHANGE 1: Import CSS Module
import styles from './admin.module.css';

type UserItem = { id: string; name: string; email: string; role?: string; created_at?: string };
type Rendition = { id: string; type: string; path: string };
type ContentItem = { id: string; title: string; description?: string; renditions?: Rendition[]; creator?: any; createdAt?: string; status?: string; category?: string };

// ----------------- (ส่วน Logic) -----------------
export default function AdminPage() {
  // ‼️ 2. เพิ่ม router และ state ตรวจสอบสิทธิ์
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  const [overview, setOverview] = useState<any>(null);
  const [topCreators, setTopCreators] = useState<any[]>([]);
  const [timeseries, setTimeseries] = useState<any[]>([]);
  const [usersResult, setUsersResult] = useState<{ items: UserItem[]; total?:number }>({ items: [] });
  const [contentsResult, setContentsResult] = useState<{ items: ContentItem[]; total?:number }>({ items: [] });
  
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingContents, setLoadingContents] = useState(true); 

  const [usersPage, setUsersPage] = useState(1);
  const [userQuery, setUserQuery] = useState(''); 
  const [debouncedUserQuery, setDebouncedUserQuery] = useState(userQuery); 
  
  const [contentsPage, setContentsPage] = useState(1);
  const [contentQuery, setContentQuery] = useState(''); 
  const [debouncedContentQuery, setDebouncedContentQuery] = useState(contentQuery); 

  const [busy, setBusy] = useState<string | null>(null);

  // ... (Debounce useEffects - ไม่เปลี่ยนแปลง) ...
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedUserQuery(userQuery); 
      setUsersPage(1); 
    }, 500); 

    return () => {
      clearTimeout(handler);
    };
  }, [userQuery]); 

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedContentQuery(contentQuery);
      setContentsPage(1); 
    }, 500); 

    return () => {
      clearTimeout(handler);
    };
  }, [contentQuery]); 

  // ‼️ 3. เพิ่ม useEffect สำหรับตรวจสอบสิทธิ์ (Auth Check)
  useEffect(() => {
    let mounted = true;
    api.get('/users/me')
      .then(res => {
        if (!mounted) return;
        if (res.data?.role !== 'admin') {
          router.push('/'); // ไม่ใช่ admin, เด้งไปหน้าแรก
          return;
        }
        setIsAuthorized(true); // เป็น admin, อนุญาตให้โหลดข้อมูล
      })
      .catch(err => {
        console.error('Admin auth check error', err);
        router.push('/auth/login'); // ยังไม่ login, เด้งไปหน้า login
      });
    
    return () => { mounted = false; };
  }, [router]);


  // ‼️ 4. แก้ไข useEffects เดิมให้ขึ้นอยู่กับ isAuthorized
  useEffect(() => {
    let mounted = true;
    async function loadDashboardData() {
      setLoadingDashboard(true);
      try {
        const [ov, top, ts] = await Promise.all([
          api.get('/admin/overview'),
          api.get('/admin/top-creators?limit=10'),
          api.get('/admin/users-timeseries?days=30'),
        ]);
        if (!mounted) return;
        setOverview(ov.data || {});
        setTopCreators(top.data || []);
        setTimeseries(ts.data || []);
      } catch (err) {
        console.error('Admin load failed', err);
        // (ตอนนี้ auth check แยกไปแล้ว ถ้ามาถึงนี่คือ error ตอนโหลดข้อมูล)
        alert('Failed to load admin data.');
      } finally {
        if (mounted) setLoadingDashboard(false);
      }
    }
    
    if (isAuthorized) { // 👈 ต้อง check ก่อน
      loadDashboardData();
    }

    return () => { mounted = false; };
  }, [isAuthorized]); // 👈 เปลี่ยน dependency

  useEffect(() => {
    let mounted = true;
    async function loadUsers() {
      setLoadingUsers(true);
      try {
        const users = await api.get('/admin/users', { 
          params: { page: usersPage, q: debouncedUserQuery } 
        });
        if (!mounted) return;
        setUsersResult(users.data || { items: [] });
      } catch (err) {
        console.error('Admin users load failed', err);
      } finally {
        if (mounted) setLoadingUsers(false);
      }
    }

    if (isAuthorized) { // 👈 ต้อง check ก่อน
      loadUsers();
    }
    
    return () => { mounted = false; };
  }, [usersPage, debouncedUserQuery, isAuthorized]); // 👈 เพิ่ม dependency

  useEffect(() => {
    let mounted = true;
    async function loadContents() {
      setLoadingContents(true);
      try {
        const contents = await api.get('/admin/contents', { 
          params: { page: contentsPage, q: debouncedContentQuery } 
        });
        if (!mounted) return;
        setContentsResult(contents.data || { items: [] });
      } catch (err) {
        console.error('Admin contents load failed', err);
      } finally {
        if (mounted) setLoadingContents(false);
      }
    }
    
    if (isAuthorized) { // 👈 ต้อง check ก่อน
      loadContents();
    }
    
    return () => { mounted = false; };
  }, [contentsPage, debouncedContentQuery, isAuthorized]); // 👈 เพิ่ม dependency


  // ... (ส่วน Logic ที่เหลือ: changeRole, deleteUser, deleteContent, buildMediaUrl - ไม่เปลี่ยนแปลง) ...
  async function changeRole(userId: string, role: string) {
    if (!confirm(`Change role to ${role}?`)) return;
    setBusy(userId);
    try {
      await api.put(`/admin/users/${userId}`, { role });
      const res = await api.get('/admin/users', { params: { page: usersPage, q: debouncedUserQuery }});
      setUsersResult(res.data);
      alert('Role updated');
    } catch (err) {
      console.error(err);
      alert('Failed to update role');
    } finally { setBusy(null); }
  }

  async function deleteUser(userId: string) {
    if (!confirm('Delete user?')) return;
    setBusy(userId);
    try {
      await api.delete(`/admin/users/${userId}`);
      const res = await api.get('/admin/users', { params: { page: usersPage, q: debouncedUserQuery }});
      setUsersResult(res.data);
      alert('User deleted');
    } catch (err) {
      console.error(err);
      alert('Delete failed');
    } finally { setBusy(null); }
  }

  async function deleteContent(contentId: string) {
    if (!confirm('Delete content?')) return;
    setBusy(contentId);
    try {
      await api.delete(`/admin/contents/${contentId}`);
      const res = await api.get('/admin/contents', { 
        params: { page: contentsPage, q: debouncedContentQuery }
      });
      setContentsResult(res.data || { items: [] });
      alert('Deleted');
    } catch (err) {
      console.error(err);
      alert('Delete failed');
    } finally { setBusy(null); }
  }

  function buildMediaUrl(path?: string | null) {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    if (path.startsWith('/storage')) return `${api.defaults.baseURL}${path}`;
    if (path.startsWith('storage')) return `${api.defaults.baseURL}/${path}`;
    if (path.startsWith('uploads/')) return `${api.defaults.baseURL}/storage/${path}`;
    return `${api.defaults.baseURL}/${path.replace(/^\/+/, '')}`;
  }
  // ----------------- (จบส่วน Logic) -----------------
  
  // 🎨 THEME CHANGE 2: Spinner -> 'styles.textThemePrimary'
  const CenteredSpinner = () => (
    <div className="list-group-item text-center p-4">
      <div className={`spinner-border spinner-border-sm ${styles.textThemePrimary}`} role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );

  const EmptyState = ({ text = "No items found." }) => (
    <div className="list-group-item text-center text-muted p-3">
      {text}
    </div>
  );


  // ‼️ 5. เพิ่มการแสดง Loading/Redirecting state
  if (!isAuthorized) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <div className={`spinner-border ${styles.textThemePrimary}`} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // ‼️ (ถ้า isAuthorized เป็น true, ถึงจะ render ส่วนที่เหลือ)
  return (
    // 🎨 THEME CHANGE 3: ใช้ 'container-fluid' (ตามโค้ดเดิม) แต่เพิ่ม padding (py-4)
    <div className="container-fluid py-4"> 
      
      <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
        <div>
          {/* 🎨 THEME CHANGE 4: h2 -> 'styles.textThemePrimary' */}
          <h2 className={`mb-0 d-flex align-items-center gap-2 ${styles.textThemePrimary}`}>
            <Speedometer2 size={28} /> Admin Dashboard
          </h2>
          <small className="text-muted">Overview & analytics</small>
        </div>
        <div>
          {/* 🎨 THEME CHANGE 5: 'btn-outline-secondary' -> 'styles.btnThemePrimaryOutline' */}
          <button className={`btn ${styles.btnThemePrimaryOutline} d-flex align-items-center gap-2`} onClick={() => location.reload()}>
            <ArrowClockwise /> Refresh
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card p-3 h-100 shadow-sm border-0">
            <h6 className="text-muted">Total Users</h6>
            {loadingDashboard ? <CenteredSpinner /> : (
              <>
                {/* 🎨 THEME CHANGE 6: h3 -> 'styles.textThemePrimary' */}
                <h3 className={`mb-0 ${styles.textThemePrimary}`}>{overview?.total_users ?? '-'}</h3>
                <small>New (30d): {overview?.users_30d ?? 0}</small>
              </>
            )}
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-3 h-100 shadow-sm border-0">
            <h6 className="text-muted">Creators</h6>
            {loadingDashboard ? <CenteredSpinner /> : (
              // 🎨 THEME CHANGE 6: h3 -> 'styles.textThemePrimary'
              <h3 className={`mb-0 ${styles.textThemePrimary}`}>{overview?.creators ?? '-'}</h3>
            )}
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-3 h-100 shadow-sm border-0">
            <h6 className="text-muted">Total Contents</h6>
            {loadingDashboard ? <CenteredSpinner /> : (
              <>
                {/* 🎨 THEME CHANGE 6: h3 -> 'styles.textThemePrimary' */}
                <h3 className={`mb-0 ${styles.textThemePrimary}`}>{overview?.total_contents ?? '-'}</h3>
                <small>Published: {overview?.published ?? 0}</small>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="card mb-4 shadow-sm border-0">
        <div className="card-body">
          {/* 🎨 THEME CHANGE 7: h4 -> 'styles.textThemePrimary' */}
          <h4 className={`card-title d-flex align-items-center gap-2 mb-3 ${styles.textThemePrimary}`}>
            <TrophyFill /> Top Creators
          </h4>
          <div className="table-responsive">
            <table className="table table-sm table-hover mb-0">
              {/* ... (Table content - no theme change needed) ... */}
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Published</th>
                </tr>
              </thead>
              <tbody>
                {loadingDashboard && (
                  <tr><td colSpan={4}><CenteredSpinner /></td></tr>
                )}
                {!loadingDashboard && topCreators.map((t:any) => (
                  <tr key={t.creator_id}>
                    <td>{t.name}</td>
                    <td>{t.email}</td>
                    <td>{t.published_count ?? 0}</td>
                  </tr>
                ))}
                {!loadingDashboard && topCreators.length === 0 && (
                  <tr><td colSpan={4}><EmptyState text="No creators found." /></td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>


      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card h-100 d-flex flex-column shadow-sm border-0">
            <div className="card-body d-flex flex-column">
              {/* 🎨 THEME CHANGE 7: h4 -> 'styles.textThemePrimary' */}
              <h4 className={`card-title d-flex align-items-center gap-2 ${styles.textThemePrimary}`}>
                <PeopleFill /> Users
              </h4>
              <div className="d-flex mb-3">
                {/* 🎨 THEME CHANGE 8: input -> 'styles.themeFormControl' */}
                <input 
                  className={`form-control form-control-sm me-2 ${styles.themeFormControl}`}
                  placeholder="Search name or email (auto-search)" 
                  value={userQuery} 
                  onChange={e => setUserQuery(e.target.value)} 
                />
              </div>
              
              <div style={{ maxHeight: 400, overflow: 'auto', flexGrow: 1 }}>
                <div className="list-group list-group-flush"> 
                  {loadingUsers && <CenteredSpinner />}
                  
                  {!loadingUsers && usersResult.items.map(u => (
                    <div key={u.id} className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <div><strong>{u.name}</strong></div>
                        <small className="text-muted">{u.email} (Role: {u.role ?? '-'})</small>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        {/* 🎨 THEME CHANGE 9: select -> 'styles.themeFormControl' (เพื่อให้ focus สวยงาม) */}
                        <select 
                          className={`form-select form-select-sm ${styles.themeFormControl}`} 
                          style={{ width: 100 }} 
                          defaultValue={u.role ?? 'parent'} 
                          onChange={e => changeRole(u.id, e.target.value)} 
                          disabled={busy === u.id}
                        >
                          <option value="parent">parent</option>
                          <option value="creator">creator</option>
                          <option value="admin">admin</option>
                        </select>
                        {/* (ปุ่ม Delete (danger) คงไว้ตามสีเดิม) */}
                        <button className="btn btn-outline-danger btn-sm" onClick={() => deleteUser(u.id)} disabled={busy === u.id}>
                          {busy === u.id ? <span className="spinner-border spinner-border-sm" /> : 'Delete'}
                        </button>
                      </div>
                    </div>
                  ))}
                  
                  {!loadingUsers && usersResult.items.length === 0 && (
                    <EmptyState text="No users found." />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card h-100 d-flex flex-column shadow-sm border-0">
            <div className="card-body d-flex flex-column">
              {/* 🎨 THEME CHANGE 7: h4 -> 'styles.textThemePrimary' */}
              <h4 className={`card-title d-flex align-items-center gap-2 ${styles.textThemePrimary}`}>
                <CollectionPlayFill /> Contents
              </h4>
              <div className="d-flex mb-3">
                {/* 🎨 THEME CHANGE 8: input -> 'styles.themeFormControl' */}
                <input 
                  className={`form-control form-control-sm me-2 ${styles.themeFormControl}`} 
                  placeholder="Search title, description, or category" 
                  value={contentQuery} 
                  onChange={e => setContentQuery(e.target.value)}
                />
              </div>

              <div style={{ maxHeight: 400, overflow: 'auto', flexGrow: 1 }}>
                <div className="list-group list-group-flush">
                  
                  {loadingContents && <CenteredSpinner />}

                  {!loadingContents && contentsResult.items.map(c => {
                    const thumb = c.renditions?.find((r:any)=> r.type === 'thumbnail') ?? c.renditions?.find((r:any)=> r.type === 'original' || r.type === 'mp4');
                    const url = buildMediaUrl(thumb?.path ?? null);
                    return (
                      <div key={c.id} className="list-group-item">
                        <div className="d-flex">
                          {/* 🎨 THEME CHANGE 10: เพิ่ม styles.thumbnailImage (ขอบมน) */}
                          <div className={styles.thumbnailImage} style={{ width: 120, height: 67.5, overflow: 'hidden', flex: '0 0 120px', marginRight: 12 }}>
                            {url ? <img src={url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="d-flex justify-content-between">
                              <strong className="text-truncate" title={c.title}>{c.title}</strong>
                              <div className="d-flex gap-2" style={{ flexShrink: 0, marginLeft: 8 }}>
                                
                                {/* 🎨 THEME CHANGE 11: 'btn-outline-secondary' -> 'styles.btnThemePrimaryOutline' */}
                                <button className={`btn btn-sm ${styles.btnThemePrimaryOutline}`} onClick={() => location.href = `/contents/${c.id}`}>View</button>
                                
                                {/* (ปุ่ม Edit (warning) และ Delete (danger) คงไว้ตามสีเดิม) */}
                                <button 
                                  className="btn btn-sm btn-outline-warning"
                                  onClick={() => location.href = `/contents/${c.id}/edit`}
                                >
                                  Edit 
                                </button>
                                <button className="btn btn-sm btn-outline-danger" onClick={() => deleteContent(c.id)} disabled={busy === c.id}>
                                  {busy === c.id ? <span className="spinner-border spinner-border-sm" /> : 'Delete'}
                                </button>
                              </div>
                            </div>
                            <small className="text-muted d-block text-truncate">By: {c.creator?.name ?? '-'}</small>
                            <small className="text-muted d-block text-truncate">{c.description ?? ''}</small>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {!loadingContents && contentsResult.items.length === 0 && (
                    <EmptyState text="No contents found." />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card mt-4 shadow-sm border-0">
        <div className="card-body">
          {/* 🎨 THEME CHANGE 7: h4 -> 'styles.textThemePrimary' */}
          <h4 className={`card-title d-flex align-items-center gap-2 mb-3 ${styles.textThemePrimary}`}>
            <PersonPlusFill /> Signups (last 30 days)
          </h4>
          <div style={{ maxHeight: 220, overflow: 'auto' }}>
            <ul className="list-group list-group-flush">
              {loadingDashboard && <CenteredSpinner />}
              {!loadingDashboard && timeseries.map((d:any) => (
                <li className="list-group-item d-flex justify-content-between" key={d.day}>
                  <div>{new Date(d.day).toLocaleDateString()}</div>
                  <strong>{d.signups}</strong>
                </li>
              ))}
              {!loadingDashboard && timeseries.length === 0 && (
                <EmptyState text="No signup data." />
              )}
            </ul>
          </div>
        </div>
      </div>

    </div>
  );
}