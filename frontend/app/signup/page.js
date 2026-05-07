"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Typewriter from '../components/Typewriter';

export default function Signup() {
  const [matricule, setMatricule] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState('');
  const [level, setLevel] = useState('');
  const [faculty, setFaculty] = useState('');
  const [department, setDepartment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');

    // Strict validation
    const matriculeRegex = /^\d{2}(SI|SH|SB|CIT|SEM|SANR|CCS|CT)-00\d{4}$/;
    if (!matriculeRegex.test(matricule)) {
      setError('Invalid matricule format. Must be YYFF-00XXXX (e.g., 23SH-006197)');
      return;
    }

    if (!username || username.trim().length < 3) {
      setError('Username must be at least 3 characters long');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matricule, username, password, gender, level, faculty, department })
      });

      const data = await res.json();
      if (!data.success) {
        setError(data.message);
      } else {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        router.push('/dashboard');
      }
    } catch (err) {
      setError('Failed to connect to the server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh', 
      padding: '20px', 
      backgroundImage: 'linear-gradient(rgba(0, 91, 181, 0.4), rgba(0, 0, 0, 0.7)), url(/campus-bg.jpeg)', 
      backgroundSize: 'cover', 
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed'
    }}>
      <div className="glass-panel animate-float-in" style={{ 
        width: '100%', 
        maxWidth: '450px', 
        padding: '40px', 
        backgroundColor: 'var(--surface-color)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
        borderRadius: '16px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <img src="/logo.png" alt="CUIBGo Logo" style={{ height: '70px' }} />
        </div>
        <h2 className="text-center" style={{ marginBottom: '10px' }}>
          <Typewriter words={["Join CUIBGo", "Create Your Account", "Connect with Students"]} period={2000} color="#1E3A8A" />
        </h2>
        <p className="text-center" style={{ color: '#4b5563', marginBottom: '30px' }}>
          Create your student account to get started.
        </p>

        <form onSubmit={handleSignup}>
          <div className="form-group" style={{ marginBottom: '15px' }}>
            <label htmlFor="matricule" style={{ color: '#374151', fontWeight: '600' }}>Matricule</label>
            <input 
              type="text" 
              id="matricule"
              className="form-control" 
              placeholder="e.g. 23SH-006197"
              value={matricule}
              onChange={(e) => setMatricule(e.target.value.toUpperCase())}
              style={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', color: '#111827' }}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '15px' }}>
            <label htmlFor="username" style={{ color: '#374151', fontWeight: '600' }}>Username</label>
            <input 
              type="text" 
              id="username"
              className="form-control" 
              placeholder="Choose a unique username"
              value={username}
              onChange={(e) => setUsername(e.target.value.replace(/\s+/g, ''))}
              style={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', color: '#111827' }}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '15px', display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <label htmlFor="gender" style={{ color: '#374151', fontWeight: '600' }}>Gender</label>
              <select id="gender" className="form-control" value={gender} onChange={(e) => setGender(e.target.value)} required style={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', color: '#111827', width: '100%', padding: '10px', borderRadius: '8px' }}>
                <option value="">Select...</option>
                <option value="M">Male (M)</option>
                <option value="F">Female (F)</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label htmlFor="level" style={{ color: '#374151', fontWeight: '600' }}>Level</label>
              <select id="level" className="form-control" value={level} onChange={(e) => setLevel(e.target.value)} required style={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', color: '#111827', width: '100%', padding: '10px', borderRadius: '8px' }}>
                <option value="">Select...</option>
                <option value="100">Level 100</option>
                <option value="200">Level 200</option>
                <option value="300">Level 300</option>
                <option value="400">Level 400</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '15px', display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <label htmlFor="faculty" style={{ color: '#374151', fontWeight: '600' }}>Faculty</label>
              <select id="faculty" className="form-control" value={faculty} onChange={(e) => setFaculty(e.target.value)} required style={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', color: '#111827', width: '100%', padding: '10px', borderRadius: '8px' }}>
                <option value="">Select...</option>
                <option value="Business">Business</option>
                <option value="Engineering">Engineering</option>
                <option value="IT">IT</option>
                <option value="Agriculture">Agriculture</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label htmlFor="department" style={{ color: '#374151', fontWeight: '600' }}>Department</label>
              {faculty === 'IT' ? (
                <select id="department" className="form-control" value={department} onChange={(e) => setDepartment(e.target.value)} required style={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', color: '#111827', width: '100%', padding: '10px', borderRadius: '8px' }}>
                  <option value="">Select...</option>
                  <option value="Software Engineering">Software Engineering</option>
                  <option value="Cyber Security">Cyber Security</option>
                </select>
              ) : (
                <input type="text" id="department" className="form-control" placeholder="e.g. Accounting" value={department} onChange={(e) => setDepartment(e.target.value)} required style={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', color: '#111827', width: '100%' }} />
              )}
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '25px' }}>
            <label htmlFor="password" style={{ color: '#374151', fontWeight: '600' }}>Password</label>
            <input 
              type="password" 
              id="password"
              className="form-control" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', color: '#111827' }}
              required
            />
          </div>

          {error && <div className="text-error mb-4" style={{ textAlign: 'center', color: '#dc2626' }}>{error}</div>}

          <button type="submit" className="btn" style={{ width: '100%', padding: '14px', fontSize: '1.1rem' }} disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <div className="text-center mt-4" style={{ fontSize: '0.95rem' }}>
          <span style={{ color: '#4b5563' }}>Already have an account? </span>
          <a href="/login" style={{ color: '#005bb5', textDecoration: 'none', fontWeight: 'bold' }}>Log In here</a>
        </div>

        <div className="text-center mt-3" style={{ fontSize: '0.85rem' }}>
          <span style={{ color: '#6b7280' }}>Are you a lecturer? </span>
          <a href="/lecturer/signup" style={{ color: '#005bb5', textDecoration: 'underline' }}>Register Lecturer Account</a>
        </div>
      </div>
    </div>
  );
}
