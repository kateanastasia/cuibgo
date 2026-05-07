"use client";

import { ClipboardList, Download } from 'lucide-react';

export default function LecturerAttendance() {
  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2 style={{ color: '#1e293b', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ClipboardList size={24} color="#0f3460" /> Attendance Records
          </h2>
          <p style={{ color: '#64748b', marginTop: '5px' }}>View and export automatically logged attendance.</p>
        </div>
        <button className="btn" style={{ background: 'white', color: '#0f3460', border: '1px solid #0f3460', padding: '10px 20px', borderRadius: '8px', display: 'flex', gap: '8px', alignItems: 'center', cursor: 'pointer' }}>
          <Download size={18} /> Export to CSV
        </button>
      </div>

      <div style={{ background: 'white', padding: '30px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center', color: '#94a3b8' }}>
        Select a class to view its attendance records.
      </div>
    </div>
  );
}
