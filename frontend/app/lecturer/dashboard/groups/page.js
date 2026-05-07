"use client";

import { useState } from 'react';
import { MessageSquare, Send, CheckCircle2, Megaphone } from 'lucide-react';

export default function LecturerGroups() {
  const [targetDepartment, setTargetDepartment] = useState('All');
  const [targetLevel, setTargetLevel] = useState('All');
  const [courseContext, setCourseContext] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/chats/broadcast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          targetDepartment,
          targetLevel,
          courseContext,
          message
        })
      });

      const data = await res.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to send broadcast');
      }

      setSuccessMsg(data.message);
      setMessage('');
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccessMsg(''), 5000);

    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2 style={{ color: '#1e293b', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <MessageSquare size={24} color="#0f3460" /> Targeted Broadcasts
          </h2>
          <p style={{ color: '#64748b', marginTop: '5px' }}>Send announcements directly to specific student subgroups.</p>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', width: '100%', maxWidth: '800px', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
          
          <div style={{ padding: '20px 25px', borderBottom: '1px solid #e2e8f0', background: '#fafafa', borderRadius: '12px 12px 0 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Megaphone size={20} color="#e94560" />
            <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1e293b' }}>Broadcast Command Center</h3>
          </div>

          <form onSubmit={handleBroadcast} style={{ padding: '25px' }}>
            
            {errorMsg && (
              <div style={{ background: '#fef2f2', color: '#991b1b', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem', border: '1px solid #fecaca' }}>
                {errorMsg}
              </div>
            )}
            
            {successMsg && (
              <div className="animate-slide-up" style={{ background: '#ecfdf5', color: '#065f46', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem', border: '1px solid #a7f3d0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={18} /> {successMsg}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#475569', fontSize: '0.9rem' }}>Target Department</label>
                <select 
                  value={targetDepartment}
                  onChange={(e) => setTargetDepartment(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#fff' }}
                >
                  <option value="All">All Departments</option>
                  <option value="Software Engineering">Software Engineering</option>
                  <option value="Cyber Security">Cyber Security</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#475569', fontSize: '0.9rem' }}>Target Level</label>
                <select 
                  value={targetLevel}
                  onChange={(e) => setTargetLevel(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#fff' }}
                >
                  <option value="All">All Levels</option>
                  <option value="100">Level 100</option>
                  <option value="200">Level 200</option>
                  <option value="300">Level 300</option>
                  <option value="400">Level 400</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#475569', fontSize: '0.9rem' }}>Course Context (Optional)</label>
              <input 
                type="text" 
                placeholder="e.g. CEN201, SWE205"
                value={courseContext}
                onChange={(e) => setCourseContext(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}
              />
            </div>

            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#475569', fontSize: '0.9rem' }}>Broadcast Message <span style={{color: '#e94560'}}>*</span></label>
              <textarea 
                placeholder="Type your announcement here... It will be sent directly to the students' group chats."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                style={{ width: '100%', padding: '15px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', minHeight: '150px', resize: 'vertical', fontFamily: 'inherit' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                type="submit" 
                disabled={loading || !message.trim()}
                className="btn"
                style={{ 
                  background: '#0f3460', 
                  color: 'white', 
                  padding: '12px 24px', 
                  borderRadius: '8px', 
                  border: 'none', 
                  fontWeight: '600', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px',
                  cursor: (loading || !message.trim()) ? 'not-allowed' : 'pointer',
                  opacity: (loading || !message.trim()) ? 0.7 : 1
                }}
              >
                {loading ? 'Sending...' : 'Send Broadcast'}
                <Send size={18} />
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
