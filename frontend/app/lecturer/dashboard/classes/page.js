"use client";

import { useState, useEffect } from 'react';
import { BookOpen, Plus, Clock, Video } from 'lucide-react';

export default function LecturerClasses() {
  const [classes, setClasses] = useState([]);
  
  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2 style={{ color: '#1e293b', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BookOpen size={24} color="#0f3460" /> Class Management
          </h2>
          <p style={{ color: '#64748b', marginTop: '5px' }}>Schedule and start live classes.</p>
        </div>
        <button className="btn" style={{ background: '#0f3460', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', display: 'flex', gap: '8px', alignItems: 'center', cursor: 'pointer' }}>
          <Plus size={18} /> Schedule Class
        </button>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
            <tr>
              <th style={{ padding: '15px 20px', textAlign: 'left', color: '#64748b', fontWeight: '600', fontSize: '0.9rem' }}>Course Name</th>
              <th style={{ padding: '15px 20px', textAlign: 'left', color: '#64748b', fontWeight: '600', fontSize: '0.9rem' }}>Scheduled Time</th>
              <th style={{ padding: '15px 20px', textAlign: 'left', color: '#64748b', fontWeight: '600', fontSize: '0.9rem' }}>Status</th>
              <th style={{ padding: '15px 20px', textAlign: 'right', color: '#64748b', fontWeight: '600', fontSize: '0.9rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan="4" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                <Clock size={40} style={{ margin: '0 auto 10px', opacity: 0.5 }} />
                No classes scheduled yet.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
