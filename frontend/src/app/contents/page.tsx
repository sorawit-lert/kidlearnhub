// 'use client';
// import React, { useEffect, useState } from 'react';
// import api from '@/lib/api';
// import Link from 'next/link';

// type Rendition = { id: string; type: string; path: string };
// type Content = { id: string; title: string; description?: string; renditions?: Rendition[] };

// export default function ContentsPage() {
//   const [list, setList] = useState<Content[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [role, setRole] = useState<string | null>(null);

//   useEffect(() => {
//     // fetch profile to detect role
//     api.get('/users/me')
//       .then(res => {
//         setRole(res.data?.role ?? null);
//         if (res.data?.role === 'creator') {
//           return api.get('/contents/mine');
//         } else {
//           return api.get('/contents');
//         }
//       })
//       .then(res => {
//         if (res && res.data) setList(res.data);
//       })
//       .catch(err => {
//         // if not logged in, show public contents
//         api.get('/contents')
//           .then(res => setList(res.data))
//           .catch(() => setList([]));
//       })
//       .finally(() => setLoading(false));
//   }, []);

//   if (loading) return <div>Loading...</div>;

//   return (
//     <div className="py-4">
//       <div className="d-flex justify-content-between align-items-center mb-3">
//         <h2>Contents</h2>
//         <Link href="/contents/upload" className="btn btn-primary">Upload Content</Link>
//       </div>

//       <div className="row">
//         {list.map(c => (
//           <div className="col-md-6 mb-3" key={c.id}>
//             <div className="card h-100">
//               <div className="card-body">
//                 <h5 className="card-title">{c.title}</h5>
//                 <p className="card-text">{c.description}</p>
//                 <Link href={`/contents/${c.id}`} className="btn btn-outline-primary">View</Link>
//               </div>
//             </div>
//           </div>
//         ))}
//         {list.length === 0 && <p className="text-muted">No content yet.</p>}
//       </div>
//     </div>
//   );
// }
