"use client";

import { useEffect, useState } from 'react';
import AntiCheatWrapper from '../../components/AntiCheatWrapper';
import { ShieldAlert } from 'lucide-react';

export default function StudentTest() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  if (!user) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;

  return (
    <AntiCheatWrapper sessionId="demo-session-123" sessionType="test" studentId={user._id || user.id}>
      <div className="animate-slide-up" style={{ maxWidth: '800px', margin: '0 auto', padding: '40px' }}>
        
        <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', padding: '20px', borderRadius: '12px', marginBottom: '30px', display: 'flex', gap: '15px', alignItems: 'center' }}>
          <ShieldAlert color="#dc2626" size={32} />
          <div>
            <h3 style={{ color: '#991b1b', margin: '0 0 5px 0' }}>Anti-Cheat System Active</h3>
            <p style={{ color: '#b91c1c', margin: 0, fontSize: '0.9rem' }}>
              Your activity is being monitored. Do not switch tabs, minimize this window, or leave your computer. Any suspicious behavior is reported immediately to the lecturer.
            </p>
          </div>
        </div>

        <div style={{ background: 'white', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <h1 style={{ color: '#1e293b', borderBottom: '2px solid #e2e8f0', paddingBottom: '15px', marginBottom: '30px' }}>
            Final Examination: Software Engineering
          </h1>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            <div>
              <h4 style={{ color: '#334155', marginBottom: '10px' }}>1. What is the primary purpose of version control?</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#f8fafc', padding: '15px', borderRadius: '8px', cursor: 'pointer', border: '1px solid #e2e8f0' }}>
                  <input type="radio" name="q1" /> To track changes in source code over time
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#f8fafc', padding: '15px', borderRadius: '8px', cursor: 'pointer', border: '1px solid #e2e8f0' }}>
                  <input type="radio" name="q1" /> To compile code automatically
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#f8fafc', padding: '15px', borderRadius: '8px', cursor: 'pointer', border: '1px solid #e2e8f0' }}>
                  <input type="radio" name="q1" /> To prevent hackers from accessing the server
                </label>
              </div>
            </div>

            <button className="btn" style={{ background: '#0f3460', color: 'white', padding: '15px', borderRadius: '8px', border: 'none', fontWeight: 'bold', fontSize: '1.1rem', cursor: 'pointer', marginTop: '20px' }}>
              Submit Exam
            </button>

          </div>
        </div>

      </div>
    </AntiCheatWrapper>
  );
}
