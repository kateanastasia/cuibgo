"use client";

import { useEffect, useState } from 'react';
import { BookOpen, FileText, Users, ShieldAlert, Clock } from 'lucide-react';

export default function LecturerDashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  if (!user) return null;

  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', color: '#1e293b', marginBottom: '8px' }}>
            Welcome back, {user.username}!
          </h1>
          <p style={{ color: '#64748b' }}>Here is what's happening in your {user.faculty} classes today.</p>
        </div>
        <button className="btn" style={{ background: '#0f3460', color: 'white', padding: '12px 24px', borderRadius: '8px', border: 'none', fontWeight: '600', cursor: 'pointer', boxShadow: '0 4px 6px rgba(15, 52, 96, 0.2)' }}>
          + Start Live Class
        </button>
      </div>

      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        
        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div style={{ background: '#eff6ff', padding: '10px', borderRadius: '10px' }}>
              <BookOpen size={20} color="#0f3460" />
            </div>
            <div style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Active Classes</div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#0f3460' }}>0</div>
          <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>Currently running</div>
        </div>

        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div style={{ background: '#fef3c7', padding: '10px', borderRadius: '10px' }}>
              <FileText size={20} color="#d97706" />
            </div>
            <div style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Pending Tests</div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#d97706' }}>0</div>
          <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>Awaiting results</div>
        </div>

        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div style={{ background: '#ecfdf5', padding: '10px', borderRadius: '10px' }}>
              <Users size={20} color="#059669" />
            </div>
            <div style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Students in Faculty</div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#059669' }}>---</div>
          <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>Enrolled students</div>
        </div>

        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div style={{ background: '#fef2f2', padding: '10px', borderRadius: '10px' }}>
              <ShieldAlert size={20} color="#e94560" />
            </div>
            <div style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Anti-Cheat Flags</div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#e94560' }}>0</div>
          <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>Flagged today</div>
        </div>

      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#1e293b', marginBottom: '20px', fontSize: '1.1rem', fontWeight: '600' }}>Upcoming Schedule</h3>
          <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8', border: '2px dashed #e2e8f0', borderRadius: '8px' }}>
            <Clock size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <div>No scheduled classes for today.</div>
          </div>
        </div>

        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#1e293b', marginBottom: '20px', fontSize: '1.1rem', fontWeight: '600' }}>Recent Anti-Cheat Alerts</h3>
          <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8', border: '2px dashed #e2e8f0', borderRadius: '8px' }}>
            <ShieldAlert size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <div>All systems normal.</div>
            <div style={{ fontSize: '0.85rem', marginTop: '6px' }}>No suspicious activity detected.</div>
          </div>
        </div>
      </div>

    </div>
  );
}
