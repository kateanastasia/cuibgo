"use client";

import { useEffect, useState } from 'react';
import { ShieldAlert, Activity, Users, EyeOff } from 'lucide-react';

export default function AntiCheatMonitor() {
  const [logs, setLogs] = useState([]);
  
  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2 style={{ color: '#1e293b', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldAlert size={24} color="#e94560" /> Live Monitoring Panel
          </h2>
          <p style={{ color: '#64748b', marginTop: '5px' }}>Real-time student activity tracking for classes and tests.</p>
        </div>
        <div style={{ background: '#fee2e2', color: '#ef4444', padding: '8px 16px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Activity size={16} /> SYSTEM ACTIVE
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '30px' }}>
        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ background: '#f1f5f9', padding: '15px', borderRadius: '50%' }}><Users color="#0f3460" /></div>
          <div>
            <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '600' }}>Active Students</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b' }}>0</div>
          </div>
        </div>
        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ background: '#fef2f2', padding: '15px', borderRadius: '50%' }}><EyeOff color="#ef4444" /></div>
          <div>
            <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '600' }}>Suspicious Exits</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#ef4444' }}>0</div>
          </div>
        </div>
        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ background: '#fffbeb', padding: '15px', borderRadius: '50%' }}><Activity color="#f59e0b" /></div>
          <div>
            <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '600' }}>Idle Warnings</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>0</div>
          </div>
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
        <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', color: '#1e293b' }}>Real-time Activity Log</h3>
        
        {logs.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', background: '#f8fafc', borderRadius: '8px' }}>
            Waiting for session data. Start a class or test to monitor students.
          </div>
        ) : (
          <div>
            {/* Map logs here */}
          </div>
        )}
      </div>
    </div>
  );
}
