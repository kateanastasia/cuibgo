"use client";

import { useState, useEffect } from 'react';
import { FileText, Plus, CheckCircle, X, Clock } from 'lucide-react';

export default function LecturerTests() {
  const [tests, setTests] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  
  const [newTest, setNewTest] = useState({
    title: '',
    class_id: '',
    time_limit_mins: 60
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch tests
      const testsRes = await fetch('http://localhost:5000/api/tests', { headers });
      const testsData = await testsRes.json();
      if (testsData.success) {
        setTests(testsData.data);
      }

      // Fetch classes for dropdown
      const classesRes = await fetch('http://localhost:5000/api/classes', { headers });
      const classesData = await classesRes.json();
      if (classesData.success) {
        setClasses(classesData.data);
      }

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTest = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/tests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newTest)
      });
      const data = await res.json();
      if (data.success) {
        setShowModal(false);
        setNewTest({ title: '', class_id: '', time_limit_mins: 60 });
        fetchData();
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert('Error creating test');
    } finally {
      setCreating(false);
    }
  };

  const handleReleaseResults = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/tests/${id}/release`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2 style={{ color: '#1e293b', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={24} color="#0f3460" /> Tests & Results
          </h2>
          <p style={{ color: '#64748b', marginTop: '5px' }}>Manage exams, input scores, and release results.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn" style={{ background: '#0f3460', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', display: 'flex', gap: '8px', alignItems: 'center', cursor: 'pointer' }}>
          <Plus size={18} /> Schedule Test
        </button>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
            <tr>
              <th style={{ padding: '15px 20px', textAlign: 'left', color: '#64748b', fontWeight: '600', fontSize: '0.9rem' }}>Test Title</th>
              <th style={{ padding: '15px 20px', textAlign: 'left', color: '#64748b', fontWeight: '600', fontSize: '0.9rem' }}>Class</th>
              <th style={{ padding: '15px 20px', textAlign: 'left', color: '#64748b', fontWeight: '600', fontSize: '0.9rem' }}>Time Limit</th>
              <th style={{ padding: '15px 20px', textAlign: 'left', color: '#64748b', fontWeight: '600', fontSize: '0.9rem' }}>Status</th>
              <th style={{ padding: '15px 20px', textAlign: 'right', color: '#64748b', fontWeight: '600', fontSize: '0.9rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
               <tr>
                <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>Loading tests...</td>
              </tr>
            ) : tests.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                  <CheckCircle size={40} style={{ margin: '0 auto 10px', opacity: 0.5 }} />
                  No tests scheduled yet.
                </td>
              </tr>
            ) : (
              tests.map((test) => (
                <tr key={test.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '15px 20px', color: '#1e293b', fontWeight: '500' }}>{test.title}</td>
                  <td style={{ padding: '15px 20px', color: '#475569' }}>{test.class?.course_name || 'N/A'}</td>
                  <td style={{ padding: '15px 20px', color: '#475569' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Clock size={14} color="#64748b" /> {test.time_limit_mins} mins
                    </div>
                  </td>
                  <td style={{ padding: '15px 20px' }}>
                    {test.is_released ? (
                      <span style={{ background: '#dcfce7', color: '#166534', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '500' }}>Results Released</span>
                    ) : (
                      <span style={{ background: '#fef3c7', color: '#92400e', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '500' }}>Active / Hidden</span>
                    )}
                  </td>
                  <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                    {!test.is_released && (
                      <button 
                        onClick={() => handleReleaseResults(test.id)}
                        className="btn" 
                        style={{ background: '#10b981', color: 'white', padding: '6px 12px', borderRadius: '6px', border: 'none', fontSize: '0.85rem', cursor: 'pointer' }}
                      >
                        Release Results
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="animate-slide-up" style={{ background: 'white', padding: '30px', borderRadius: '12px', width: '100%', maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, color: '#1e293b' }}>Schedule New Test</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleCreateTest}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#475569', fontSize: '0.9rem', fontWeight: '500' }}>Test Title</label>
                <input 
                  type="text" 
                  required
                  value={newTest.title}
                  onChange={(e) => setNewTest({...newTest, title: e.target.value})}
                  placeholder="e.g. Midterm CA, Final Exam"
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}
                />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#475569', fontSize: '0.9rem', fontWeight: '500' }}>Select Class</label>
                <select 
                  required
                  value={newTest.class_id}
                  onChange={(e) => setNewTest({...newTest, class_id: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: 'white' }}
                >
                  <option value="">-- Choose a class --</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.course_name}</option>
                  ))}
                </select>
              </div>
              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#475569', fontSize: '0.9rem', fontWeight: '500' }}>Time Limit (Minutes)</label>
                <input 
                  type="number" 
                  required
                  min="5"
                  value={newTest.time_limit_mins}
                  onChange={(e) => setNewTest({...newTest, time_limit_mins: parseInt(e.target.value)})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}
                />
              </div>
              <button 
                type="submit" 
                disabled={creating}
                style={{ width: '100%', padding: '12px', background: '#0f3460', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: creating ? 'not-allowed' : 'pointer' }}
              >
                {creating ? 'Scheduling...' : 'Schedule Test'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
