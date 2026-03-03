'use client';
import React, { useEffect, useState } from 'react';
import api from '@/lib/api';
import Link from 'next/link';
import styles from './profile.module.css';

// ---- Interfaces ----
interface Kid {
  id: string | number;
  name: string;
  age?: number;
}

interface UserProfile {
  name: string;
  email: string;
  kids?: Kid[];
}

export default function ProfilePage() {
  const [me, setMe] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // modal states
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingKid, setEditingKid] = useState<Kid | null>(null);

  // profile edit modal
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profileBusy, setProfileBusy] = useState(false);

  // password fields
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changePassword, setChangePassword] = useState(false);

  // form fields (shared for add/edit)
  const [kidName, setKidName] = useState('');
  const [kidAge, setKidAge] = useState<number | ''>('');

  // delete / busy state
  const [busy, setBusy] = useState(false);

  const fetchProfile = () => {
    setLoading(true);
    api.get('/users/me')
      .then(res => setMe(res.data))
      .catch(() => setMe(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const openEditProfile = () => {
    setProfileName(me?.name ?? '');
    setProfileEmail(me?.email ?? '');
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setChangePassword(false);
    setShowEditProfile(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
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
      alert('Profile updated');
    } catch (err: any) {
      console.error('Failed to update profile', err);
      const msg = err?.response?.data?.message || err?.message || 'Update failed';
      alert(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setProfileBusy(false);
    }
  };

  // ... (Kids functions: handleAddKid, openEdit, handleEditKid, confirmDelete, doDeleteKid ...
  // ... พวกนี้ไม่ต้องแก้ไขอะไรครับ)
  const handleAddKid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kidName || kidAge === '') return alert('Please fill in all fields.');

    setBusy(true);
    try {
      await api.post('/users/kids', { name: kidName, age: Number(kidAge) });
      setKidName('');
      setKidAge('');
      setShowAddForm(false);
      fetchProfile(); // reload kids list
    } catch (err) {
      console.error(err);
      alert('Failed to add kid.');
    } finally {
      setBusy(false);
    }
  };

  const openEdit = (kid: Kid) => {
    setEditingKid(kid);
    setKidName(kid.name);
    setKidAge(kid.age ?? '');
    setShowEditForm(true);
  };

  const handleEditKid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingKid) return;
    if (!kidName || kidAge === '') return alert('Please fill in all fields.');

    setBusy(true);
    try {
      await api.put(`/users/kids/${editingKid.id}`, { name: kidName, age: Number(kidAge) });
      setEditingKid(null);
      setKidName('');
      setKidAge('');
      setShowEditForm(false);
      fetchProfile();
    } catch (err) {
      console.error(err);
      alert('Failed to update kid.');
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = (kidId: string | number) => {
    if (!confirm('Are you sure you want to delete this kid? This action cannot be undone.')) return;
    doDeleteKid(kidId);
  };

  const doDeleteKid = async (kidId: string | number) => {
    setBusy(true);
    try {
      await api.delete(`/users/kids/${kidId}`);
      if (typeof window !== 'undefined') {
        const current = localStorage.getItem('kidlearn_current_kid');
        if (current) {
          try {
            const parsed = JSON.parse(current);
            if (parsed?.id === String(kidId) || parsed?.id === kidId) {
              localStorage.removeItem('kidlearn_current_kid');
            }
          } catch {}
        }
      }
      fetchProfile();
    } catch (err) {
      console.error(err);
      alert('Failed to delete kid.');
    } finally {
      setBusy(false);
    }
  };
  // --- end kids functions ---


  // Loading Spinner
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-50">
        {/* 🎨 THEME CHANGE 1: 'text-primary' -> 'styles.textThemePrimary' */}
        <div className={`spinner-border ${styles.textThemePrimary}`} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // Not Logged In Fallback
  if (!me) {
    return (
      <div className="text-center">
        {/* 🎨 THEME CHANGE 2: h2 -> 'styles.textThemePrimary' */}
        <h2 className={styles.textThemePrimary}>Please Login</h2>
        <p>You need to be logged in to view your profile.</p>
        {/* 🎨 THEME CHANGE 3: 'btn-primary' -> 'styles.btnThemeAccent' (Yellow) */}
        <Link href="/auth/login" className={`btn ${styles.btnThemeAccent} fw-bold`}>Go to Login</Link>
      </div>
    );
  }

  // Main Profile Page
  return (
    <div className={styles.profileContainer}>
      {/* 🎨 THEME CHANGE 4: h1 -> 'styles.textThemePrimary' */}
      <h1 className={`mb-4 fw-bold ${styles.textThemePrimary}`}>My Profile</h1>

      {/* ข้อมูลผู้ใช้ */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start">
            <div>
              {/* 🎨 THEME CHANGE 5: h4 -> 'styles.textThemePrimary' */}
              <h4 className={`card-title ${styles.textThemePrimary}`}>Personal Information</h4>
              <hr />
              <p><strong>Name:</strong> {me.name}</p>
              <p className="mb-0"><strong>Email:</strong> {me.email}</p>
            </div>
            <div>
              {/* 🎨 THEME CHANGE 6: 'btn-outline-primary' -> 'styles.btnThemePrimaryOutline' */}
              <button className={`btn ${styles.btnThemePrimaryOutline}`} onClick={openEditProfile}>Edit Profile</button>
            </div>
          </div>
        </div>
      </div>

      {/* รายชื่อลูก */}
      <div className="card shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            {/* 🎨 THEME CHANGE 7: h4 -> 'styles.textThemePrimary' */}
            <h4 className={`card-title mb-0 ${styles.textThemePrimary}`}>My Kids</h4>
            {/* 🎨 THEME CHANGE 8: 'btn-success' -> 'styles.btnThemeAccent' (Yellow) */}
            <button className={`btn ${styles.btnThemeAccent} fw-bold`} onClick={() => { setShowAddForm(true); setKidName(''); setKidAge(''); }}>+ Add Kid</button>
          </div>
          <hr />
          {me.kids && me.kids.length > 0 ? (
            <ul className="list-group list-group-flush">
              {me.kids.map((kid) => (
                <li key={kid.id} className="list-group-item d-flex justify-content-between align-items-center">
                  <div>
                    <strong>{kid.name}</strong> <small className="text-muted">({kid.age ?? '-'})</small>
                  </div>
                  <div className="btn-group">
                    {/* (หมายเหตุ: ปุ่ม 'Edit' (warning) และ 'Delete' (danger)
                        คงไว้ตามสีของ Bootstrap เพื่อสื่อความหมายเดิม) */}
                    <button className="btn btn-outline-warning btn-sm" onClick={() => openEdit(kid)}>Edit</button>
                    <button className="btn btn-outline-danger btn-sm" onClick={() => confirmDelete(kid.id)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted text-center mt-3">No kids have been added yet.</p>
          )}
        </div>
      </div>

      {/* Add Kid Modal */}
      {showAddForm && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalBox}>
            {/* 🎨 THEME CHANGE 9: h5 -> 'styles.textThemePrimary' */}
            <h5 className={styles.textThemePrimary}>Add Kid</h5>
            <form onSubmit={handleAddKid}>
              {/* ... (form fields) ... */}
              <div className="mb-3">
                <label className="form-label">Kid Name</label>
                <input type="text" className="form-control" value={kidName} onChange={(e) => setKidName(e.target.value)} />
              </div>
              <div className="mb-3">
                <label className="form-label">Age</label>
                <input type="number" className="form-control" value={kidAge === '' ? '' : kidAge} onChange={(e) => setKidAge(e.target.value ? Number(e.target.value) : '')} />
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
                {/* 🎨 THEME CHANGE 10: 'btn-primary' -> 'styles.btnThemeAccent' (Yellow) */}
                <button type="submit" className={`btn ${styles.btnThemeAccent} fw-bold`} disabled={busy}>{busy ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Kid Modal */}
      {showEditForm && editingKid && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalBox}>
            {/* 🎨 THEME CHANGE 11: h5 -> 'styles.textThemePrimary' */}
            <h5 className={styles.textThemePrimary}>Edit Kid</h5>
            <form onSubmit={handleEditKid}>
              {/* ... (form fields) ... */}
              <div className="mb-3">
                <label className="form-label">Kid Name</label>
                <input type="text" className="form-control" value={kidName} onChange={(e) => setKidName(e.target.value)} />
              </div>
              <div className="mb-3">
                <label className="form-label">Age</label>
                <input type="number" className="form-control" value={kidAge === '' ? '' : kidAge} onChange={(e) => setKidAge(e.target.value ? Number(e.target.value) : '')} />
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowEditForm(false); setEditingKid(null); }}>Cancel</button>
                {/* 🎨 THEME CHANGE 12: 'btn-primary' -> 'styles.btnThemeAccent' (Yellow) */}
                <button type="submit" className={`btn ${styles.btnThemeAccent} fw-bold`} disabled={busy}>{busy ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalBox}>
            {/* 🎨 THEME CHANGE 13: h5 -> 'styles.textThemePrimary' */}
            <h5 className={styles.textThemePrimary}>Edit Profile</h5>
            <form onSubmit={handleSaveProfile}>
              {/* ... (form fields) ... */}
              <div className="mb-3">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-control" value={profileName} onChange={(e) => setProfileName(e.target.value)} />
              </div>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input type="email" className="form-control" value={profileEmail} onChange={(e) => setProfileEmail(e.target.value)} />
              </div>
              
              <hr />

              <div className="form-check mb-2">
                {/* 🎨 THEME CHANGE 14: input -> 'styles.themeCheckInput' */}
                <input 
                  className={`form-check-input ${styles.themeCheckInput}`} 
                  type="checkbox" 
                  id="changePasswordCheck" 
                  checked={changePassword} 
                  onChange={(e) => setChangePassword(e.target.checked)} 
                />
                <label className="form-check-label" htmlFor="changePasswordCheck">Change password</label>
              </div>

              {changePassword && (
                <>
                  {/* ... (password fields) ... */}
                  <div className="mb-3">
                    <label className="form-label">Current Password</label>
                    <input type="password" className="form-control" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">New Password</label>
                    <input type="password" className="form-control" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Confirm New Password</label>
                    <input type="password" className="form-control" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                  </div>
                </>
              )}

              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditProfile(false)}>Cancel</button>
                {/* 🎨 THEME CHANGE 15: 'btn-primary' -> 'styles.btnThemeAccent' (Yellow) */}
                <button type="submit" className={`btn ${styles.btnThemeAccent} fw-bold`} disabled={profileBusy}>{profileBusy ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}