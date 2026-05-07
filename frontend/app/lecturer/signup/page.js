"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Typewriter from '../../components/Typewriter';

export default function LecturerSignup() {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState('');
  const [faculty, setFaculty] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !username || !password || !gender || !faculty) {
      setError('Please fill in all fields');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid school email address');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/lecturer/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, username, password, gender, faculty })
      });

      const data = await res.json();
      if (!data.success) {
        setError(data.message);
      } else {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        router.push('/lecturer/dashboard');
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
      backgroundColor: '#1a1a2e',
      backgroundImage: 'linear-gradient(rgba(26, 26, 46, 0.75), rgba(26, 26, 46, 0.85)), url("https://cuib-cameroon.org/wp-content/uploads/2019/08/aerial-view-1.jpg")',
      backgroundSize: 'cover', 
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed'
    }}>
      <div className="glass-panel animate-float-in" style={{ 
        width: '100%', 
        maxWidth: '450px', 
        padding: '40px', 
        backgroundColor: 'rgba(255, 255, 255, 0.98)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
        borderRadius: '16px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <img src="/logo.png" alt="CUIB Logo" style={{ height: '60px' }} />
        </div>
        <h2 className="text-center" style={{ marginBottom: '10px' }}>
          <Typewriter words={["Lecturer Registration", "Faculty Access"]} period={2000} color="#0f3460" />
        </h2>
        <p className="text-center" style={{ color: '#4b5563', marginBottom: '30px' }}>
          Setup your faculty account to manage classes.
        </p>

        <form onSubmit={handleSignup}>
          <div className="form-group" style={{ marginBottom: '15px' }}>
            <label htmlFor="email" style={{ color: '#374151', fontWeight: '600' }}>School Email</label>
            <input 
              type="email" 
              id="email"
              className="form-control" 
              placeholder="e.g. j.doe@demo.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value.toLowerCase().replace(/\s+/g, ''))}
              style={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', color: '#111827' }}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '15px' }}>
            <label htmlFor="username" style={{ color: '#374151', fontWeight: '600' }}>Full Name (Title)</label>
            <input 
              type="text" 
              id="username"
              className="form-control" 
              placeholder="e.g. Dr. John Doe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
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
              <label htmlFor="faculty" style={{ color: '#374151', fontWeight: '600' }}>Faculty</label>
              <select id="faculty" className="form-control" value={faculty} onChange={(e) => setFaculty(e.target.value)} required style={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', color: '#111827', width: '100%', padding: '10px', borderRadius: '8px' }}>
                <option value="">Select...</option>
                <option value="Business">Business</option>
                <option value="Engineering">Engineering</option>
                <option value="IT">IT</option>
                <option value="Agriculture">Agriculture</option>
              </select>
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

          <button type="submit" className="btn" style={{ width: '100%', padding: '14px', fontSize: '1.1rem', backgroundColor: '#0f3460', color: 'white', border: 'none', borderRadius: '8px' }} disabled={loading}>
            {loading ? 'Registering...' : 'Register as Lecturer'}
          </button>
        </form>

        <div className="text-center mt-4" style={{ fontSize: '0.95rem' }}>
          <span style={{ color: '#4b5563' }}>Already registered? </span>
          <a href="/lecturer/login" style={{ color: '#0f3460', textDecoration: 'none', fontWeight: 'bold' }}>Access Portal</a>
        </div>
      </div>
    </div>
  );
}
