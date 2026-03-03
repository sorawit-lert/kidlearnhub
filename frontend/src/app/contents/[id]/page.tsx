'use client';

// ‼️ 1. Import 'useState' เพิ่ม
import React, { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Hls from 'hls.js';
import api from '@/lib/api'; // สมมติว่า baseURL คือ 'http://localhost:4000'
// 🎨 THEME CHANGE 1: Import CSS Module
import styles from './view.module.css';

// **สำคัญ:** อย่าลืม Import Bootstrap CSS ในไฟล์ Layout หลัก (เช่น layout.tsx)
// import 'bootstrap/dist/css/bootstrap.min.css';

/**
 * หน้าสำหรับแสดงรายละเอียดและวิดีโอของ Content
 */
export default function ContentView() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [content, setContent] = useState<any>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  // ‼️ 2. เพิ่ม State สำหรับจัดการการแสดงผลของโฆษณา
  const [isAdVisible, setIsAdVisible] = useState(true);

  /**
   * สร้าง URL แบบเต็มสำหรับไฟล์มีเดียจาก path ที่เก็บในฐานข้อมูล
   */
  const buildMediaUrl = (path?: string | null): string | null => {
    if (!path) {
      return null;
    }
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    const baseURL = api.defaults.baseURL || 'http://localhost:4000';
    if (path.startsWith('/storage')) {
      return `${baseURL}${path}`;
    }
    if (path.startsWith('storage')) {
      return `${baseURL}/${path}`;
    }
    if (path.startsWith('uploads/')) {
      return `${baseURL}/storage/${path}`;
    }
    return `${baseURL}/${path.replace(/^\/+/, '')}`;
  };

  // Effect 1: ดึงข้อมูล Content จาก API เมื่อ 'id' เปลี่ยนแปลง
  useEffect(() => {
    if (!id) {
      return;
    }
    api.get(`/contents/${id}`)
      .then(res => {
        setContent(res.data);
        console.log('Fetched content:', res.data);
      })
      .catch(err => {
        console.error('Failed to fetch content', err);
      });
  }, [id]);

  // Effect 2: จัดการการเล่นวิดีโอเมื่อ 'content' เปลี่ยนแปลง
  useEffect(() => {
    const videoElement = videoRef.current;
    if (!content || !videoElement) {
      return;
    }

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const hlsMaster = content.renditions?.find((r: any) => r.type === 'hls_master');
    const originalVideo = content.renditions?.find((r: any) => r.type === 'original' || r.type === 'mp4');

    console.log('Available renditions:', content.renditions);

    if (hlsMaster) {
      const url = buildMediaUrl(hlsMaster.path);
      console.log('Using HLS source:', url);
      if (!url) return;

      if (Hls.isSupported()) {
        console.log('Hls.js is supported, initializing...');
        const hls = new Hls();
        hlsRef.current = hls;
        hls.loadSource(url);
        hls.attachMedia(videoElement);
      } else if (videoElement.canPlayType('application/vnd.apple.mpegurl')) {
        console.log('Native HLS is supported.');
        videoElement.src = url;
      }
    } else if (originalVideo) {
      const url = buildMediaUrl(originalVideo.path);
      console.log('Fallback to original MP4 source:', url);
      if (!url) return;

      videoElement.src = url;
    }

    return () => {
      hlsRef.current?.destroy();
      if (videoElement) {
        videoElement.pause();
        videoElement.removeAttribute('src');
        videoElement.load();
      }
    };
  }, [content]);

  // --- Render ---
  if (!content) {
    return (
        <div className="d-flex justify-content-center align-items-center vh-100">
            {/* 🎨 THEME CHANGE 2: Spinner -> 'styles.textThemePrimary' */}
            <div className={`spinner-border ${styles.textThemePrimary}`} role="status">
                <span className="visually-hidden">Loading...</span>
            </div>
        </div>
    );
  }

  const thumbnailRendition = content.renditions?.find((r: any) => r.type === 'thumbnail');
  const posterUrl = buildMediaUrl(thumbnailRendition?.path) ?? undefined;

  return (
    <>
      {/* 🎨 THEME CHANGE 3: เปลี่ยน 'container' เป็น 'styles.viewContainer' */}
      <div className={`${styles.viewContainer} py-5 mb-5 pb-5`}>

        <div className="mb-4">
          {/* 🎨 THEME CHANGE 4: 'btn-outline-secondary' -> 'styles.btnThemePrimaryOutline' */}
          <button 
            className={`btn ${styles.btnThemePrimaryOutline}`} 
            onClick={() => router.back()}
          >
            &larr; Back
          </button>
        </div>
        
        <div className="row justify-content-center text-center mb-4">
          <div className="col-lg-8">
            {/* 🎨 THEME CHANGE 5: h1 -> 'styles.textThemePrimary' */}
            <h1 className={`display-5 fw-bold ${styles.textThemePrimary}`}>{content.title}</h1>
            <p className="lead text-muted">{content.description}</p>
          </div>
        </div>

        <div className="row justify-content-center">
          <div className="col-lg-10">
            {/* 🎨 THEME CHANGE 6: เพิ่มขอบมน (rounded) ให้กับ video player */}
            <div className="ratio ratio-16x9 rounded shadow-lg bg-dark">
              <video
                ref={videoRef}
                controls
                poster={posterUrl}
                preload="metadata"
                className="rounded" // 👈 เพิ่มขอบมน
              />
            </div>
          </div>
        </div>
      </div>

      {/* ‼️ 5. ส่วนแบนเนอร์โฆษณา (Sticky Footer Ad) */}
      {/* - เราเช็ค 'isAdVisible' ก่อน
        - 'fixed-bottom' คือคลาสหลักที่ทำให้มันติดอยู่ล่างจอ
        - 'z-index: 1020' เพื่อให้มันลอยอยู่เหนือเนื้อหา (Navbar คือ 1030)
      */}
      {isAdVisible && (
        <div 
          className="fixed-bottom w-100 bg-light p-3 shadow-lg" 
          style={{ zIndex: 1020 }}
        >
          <div className="container d-flex justify-content-between align-items-center">
            {/* เนื้อหาโฆษณา (ตัวอย่าง) */}
            <div className="text-dark">
              <small className="text-muted">Advertisement</small>
              <h5 className="mb-0">
                พื้นที่สำหรับโฆษณา (เช่น Google AdSense)
              </h5>
            </div>

            {/* ปุ่มปิด (สำคัญมาก!) */}
            <button 
              type="button" 
              className="btn-close" 
              aria-label="Close"
              onClick={() => setIsAdVisible(false)} // 👈 กดแล้วซ่อนแบนเนอร์
            >
            </button>
          </div>
        </div>
      )}
    </>
  );
}