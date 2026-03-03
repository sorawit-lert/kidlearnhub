// src/app/contents/upload/page.tsx
'use client';
import React, { useState } from 'react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
// 🎨 THEME CHANGE 1: Import CSS Module
import styles from './upload.module.css';

export default function UploadPage() {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState('');
  const [ageFrom, setAgeFrom] = useState<number | ''>('');
  const [ageTo, setAgeTo] = useState<number | ''>('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return alert('Please enter title');

    // basic validation
    if (ageFrom !== '' && ageTo !== '' && Number(ageFrom) > Number(ageTo)) {
      return alert('Age From must be less than or equal Age To');
    }

    setBusy(true);

    try {
      const payload = {
        title: title.trim(),
        description: desc.trim() || null,
        category: category.trim() || null,
        age_from: ageFrom === '' ? null : Number(ageFrom),
        age_to: ageTo === '' ? null : Number(ageTo),
      };

      // create metadata — backend will set creator = req.user.userId from JWT
      const res = await api.post('/contents', payload);
      const content = res.data;

      // if file selected, upload it
      if (file) {
        const form = new FormData();
        form.append('file', file);
        await api.post(`/contents/${content.id}/upload`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
      }

      alert('Uploaded');
      router.push('/dashboard/creator');
    } catch (err: any) {
      console.error(err);
      const msg = err?.response?.data?.message || err?.message || 'Upload failed';
      alert(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setBusy(false);
    }
  }

  return (
    // 🎨 THEME CHANGE 2: ใช้ 'formContainer' (จัดกลาง, กำหนดความกว้าง)
    <div className={styles.formContainer}>

      {/* 🎨 THEME CHANGE 3: h2 -> 'styles.textThemePrimary' */}
      <h2 className={`fw-bold ${styles.textThemePrimary}`}>Upload Content</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Title</label>
          {/* 🎨 THEME CHANGE 4: เพิ่ม 'styles.themeFormControl' */}
          <input className={`form-control ${styles.themeFormControl}`} value={title} onChange={e => setTitle(e.target.value)} required />
        </div>

        <div className="mb-3">
          <label className="form-label">Description</label>
          {/* 🎨 THEME CHANGE 4: เพิ่ม 'styles.themeFormControl' */}
          <textarea className={`form-control ${styles.themeFormControl}`} value={desc} onChange={e => setDesc(e.target.value)} />
        </div>

        <div className="mb-3">
          <label className="form-label">Category</label>
          {/* 🎨 THEME CHANGE 4: เพิ่ม 'styles.themeFormControl' */}
          <input className={`form-control ${styles.themeFormControl}`} value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. Music, Math, Story" />
        </div>

        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label className="form-label">Age From</label>
            {/* 🎨 THEME CHANGE 4: เพิ่ม 'styles.themeFormControl' */}
            <input
              type="number"
              min={0}
              className={`form-control ${styles.themeFormControl}`}
              value={ageFrom === '' ? '' : ageFrom}
              onChange={(e) => setAgeFrom(e.target.value === '' ? '' : Number(e.target.value))}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Age To</label>
            {/* 🎨 THEME CHANGE 4: เพิ่ม 'styles.themeFormControl' */}
            <input
              type="number"
              min={0}
              className={`form-control ${styles.themeFormControl}`}
              value={ageTo === '' ? '' : ageTo}
              onChange={(e) => setAgeTo(e.target.value === '' ? '' : Number(e.target.value))}
            />
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label">Video / Audio</label>
          {/* 🎨 THEME CHANGE 4: เพิ่ม 'styles.themeFormControl' */}
          <input type="file" accept="video/*,audio/*" className={`form-control ${styles.themeFormControl}`} onChange={e => setFile(e.target.files?.[0] ?? null)} />
        </div>

        <div className="d-flex gap-2 mt-3">
          {/* 🎨 THEME CHANGE 5: 'btn-secondary' -> 'styles.btnThemePrimaryOutline' (Teal) */}
          <button
            type="button"
            className={`btn ${styles.btnThemePrimaryOutline}`}
            onClick={() => router.back()}
          >
            ← Back
          </button>

          {/* 🎨 THEME CHANGE 6: 'btn-success' -> 'styles.btnThemeAccent' (Yellow) */}
          <button className={`btn ${styles.btnThemeAccent} fw-bold`} type="submit" disabled={busy}>
            {busy ? 'Uploading...' : 'Create & Upload'}
          </button>
        </div>
      </form>
    </div>
  );
}
