// src/app/contents/[id]/edit/page.tsx
'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';
// 🎨 THEME CHANGE 1: Import CSS Module
import styles from './edit.module.css';

type ContentDto = {
  id: string;
  title: string;
  description?: string;
  category?: string;
  age_from?: number | null;
  age_to?: number | null;
};

export default function EditContentPage() {
  const params = useParams();
  const id = params?.id as string | undefined;
  const router = useRouter();

  const [content, setContent] = useState<ContentDto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [ageFrom, setAgeFrom] = useState<number | ''>('');
  const [ageTo, setAgeTo] = useState<number | ''>('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    api.get(`/contents/${id}`)
      .then(res => {
        const d = res.data as ContentDto;
        setContent(d);
        setTitle(d.title ?? '');
        setDescription(d.description ?? '');
        setCategory(d.category ?? '');
        setAgeFrom(d.age_from ?? '');
        setAgeTo(d.age_to ?? '');
      })
      .catch((err) => {
        console.error('Failed to load content', err);
        setError('Failed to load content. Make sure you have permission.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    // small validation for ages
    if (ageFrom !== '' && ageTo !== '' && Number(ageFrom) > Number(ageTo)) {
      setError('Age from must be <= Age to');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        category: category.trim() || null,
        age_from: ageFrom === '' ? null : Number(ageFrom),
        age_to: ageTo === '' ? null : Number(ageTo),
      };
      const res = await api.put(`/contents/${id}`, payload);
      // success
      alert('Content updated');
      router.back();
    } catch (err: any) {
      console.error('Update failed', err);
      const msg = err?.response?.data?.message || err?.message || 'Update failed';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        {/* 🎨 THEME CHANGE 2: Spinner -> 'styles.textThemePrimary' */}
        <div className={`spinner-border ${styles.textThemePrimary}`} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!content) {
    return (
      // 🎨 THEME CHANGE 3: ใช้ 'styles.formContainer' (จัดกลาง)
      <div className={styles.formContainer}>
        <div className="alert alert-danger">Content not found or you don't have permission.</div>
        {/* 🎨 THEME CHANGE 4: 'btn-secondary' -> 'styles.btnThemePrimaryOutline' */}
        <Link href="/dashboard/creator" className={`btn ${styles.btnThemePrimaryOutline}`}>Back to Dashboard</Link>
      </div>
    );
  }

  return (
    // 🎨 THEME CHANGE 5: ใช้ 'styles.formContainer' (จัดกลาง)
    <div className={styles.formContainer}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        {/* 🎨 THEME CHANGE 6: h2 -> 'styles.textThemePrimary' */}
        <h2 className={`fw-bold ${styles.textThemePrimary}`}>Edit Content</h2>
        <div>
          {/* 🎨 THEME CHANGE 7: 'btn-outline-secondary' -> 'styles.btnThemePrimaryOutline' */}
          <Link href={`/contents/${content.id}`} className={`btn ${styles.btnThemePrimaryOutline} me-2`}>View</Link>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSave}>
            <div className="mb-3">
              <label className="form-label">Title</label>
              {/* 🎨 THEME CHANGE 8: เพิ่ม 'styles.themeFormControl' */}
              <input
                className={`form-control ${styles.themeFormControl}`}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                disabled={saving}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              {/* 🎨 THEME CHANGE 8: เพิ่ม 'styles.themeFormControl' */}
              <textarea
                className={`form-control ${styles.themeFormControl}`}
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={saving}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Category</label>
              {/* 🎨 THEME CHANGE 8: เพิ่ม 'styles.themeFormControl' */}
              <input className={`form-control ${styles.themeFormControl}`} value={category} onChange={(e) => setCategory(e.target.value)} disabled={saving} />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label">Age From</label>
                {/* 🎨 THEME CHANGE 8: เพิ่ม 'styles.themeFormControl' */}
                <input
                  type="number"
                  min={0}
                  className={`form-control ${styles.themeFormControl}`}
                  value={ageFrom === '' ? '' : ageFrom}
                  onChange={(e) => setAgeFrom(e.target.value === '' ? '' : Number(e.target.value))}
                  disabled={saving}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Age To</label>
                {/* 🎨 THEME CHANGE 8: เพิ่ม 'styles.themeFormControl' */}
                <input
                  type="number"
                  min={0}
                  className={`form-control ${styles.themeFormControl}`}
                  value={ageTo === '' ? '' : ageTo}
                  onChange={(e) => setAgeTo(e.target.value === '' ? '' : Number(e.target.value))}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-secondary" onClick={() => router.back()} disabled={saving}>Cancel</button>
              
              {/* 🎨 THEME CHANGE 9: 'btn-primary' -> 'styles.btnThemeAccent' (Yellow) */}
              <button type="submit" className={`btn ${styles.btnThemeAccent} fw-bold`} disabled={saving}>
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" />
                    Saving...
                  </>
                ) : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}