"use client";

import { useEffect, useState } from 'react';
import { MessageSquare, Bell, Users, BookOpen, GraduationCap, Clock } from 'lucide-react';

export default function DashboardOverview() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  if (!user) return null;

  const greeting = user.gender === 'M' ? 'Mr.' : user.gender === 'F' ? 'Ms.' : '';

  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', color: '#1e293b', marginBottom: '8px' }}>
            Welcome back, {greeting} {user.username}!
          </h1>
          <p style={{ color: '#64748b' }}>Here's what's happening across your {user.faculty || ''} campus today.</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        
        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div style={{ background: '#eff6ff', padding: '10px', borderRadius: '10px' }}>
              <MessageSquare size={20} color="#005bb5" />
            </div>
            <div style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Messages</div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#005bb5' }}>0</div>
          <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>Unread conversations</div>
        </div>

        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div style={{ background: '#fef3c7', padding: '10px', borderRadius: '10px' }}>
              <Bell size={20} color="#d97706" />
            </div>
            <div style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Announcements</div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#d97706' }}>0</div>
          <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>New this week</div>
        </div>

        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div style={{ background: '#ecfdf5', padding: '10px', borderRadius: '10px' }}>
              <Users size={20} color="#059669" />
            </div>
            <div style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Friends</div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#059669' }}>0</div>
          <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>Connected students</div>
        </div>

        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div style={{ background: '#fef2f2', padding: '10px', borderRadius: '10px' }}>
              <BookOpen size={20} color="#dc2626" />
            </div>
            <div style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Pending Tests</div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#dc2626' }}>0</div>
          <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>Due soon</div>
        </div>

      </div>

      {/* Two-column bottom section */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        
        {/* Recent Activity */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#1e293b', marginBottom: '20px', fontSize: '1.1rem', fontWeight: '600' }}>Recent Activity</h3>
          <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8', border: '2px dashed #e2e8f0', borderRadius: '8px' }}>
            <Clock size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <div>No recent activity to show.</div>
            <div style={{ fontSize: '0.85rem', marginTop: '6px' }}>Start chatting or check your announcements!</div>
          </div>
        </div>

        {/* Student Info Card */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#1e293b', marginBottom: '20px', fontSize: '1.1rem', fontWeight: '600' }}>My Profile</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#005bb5', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', fontWeight: 'bold', fontSize: '1.2rem' }}>
                {user.username?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: '600', color: '#1e293b' }}>{user.username}</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{user.matricule}</div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Faculty</span>
              <span style={{ fontWeight: '600', color: '#1e293b', fontSize: '0.9rem' }}>{user.faculty || 'N/A'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Department</span>
              <span style={{ fontWeight: '600', color: '#1e293b', fontSize: '0.9rem' }}>{user.department || 'N/A'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Level</span>
              <span style={{ fontWeight: '600', color: '#1e293b', fontSize: '0.9rem' }}>{user.level || 'N/A'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Role</span>
              <span style={{ fontWeight: '600', color: '#005bb5', fontSize: '0.9rem', textTransform: 'capitalize' }}>{user.role || 'Student'}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
