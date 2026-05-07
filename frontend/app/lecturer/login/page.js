"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Lock, ArrowRight } from 'lucide-react';
import Typewriter from '../../components/Typewriter';

export default function LecturerLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/lecturer/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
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
      minHeight: '100vh', 
      fontFamily: 'sans-serif', 
      margin: 0, 
      padding: 0,
      backgroundImage: 'linear-gradient(rgba(26, 26, 46, 0.6), rgba(26, 26, 46, 0.8)), url("https://cuib-cameroon.org/wp-content/uploads/2019/08/aerial-view-1.jpg")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed'
    }}>
      {/* Left Panel - Hidden on small screens */}
      <div 
        style={{ 
          flex: 1, 
          position: 'relative', 
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '20px'
        }}
        className="hide-on-mobile"
      >
        <div style={{ position: 'absolute', top: '20px', left: '20px', backgroundColor: 'white', borderRadius: '50%', padding: '5px', width: '60px', height: '60px', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <img src="/logo.png" alt="CUIB Logo" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
        </div>

        {/* Center Content */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: '100%', maxWidth: '600px', marginLeft: '10%' }}>
          <div style={{ 
            backgroundColor: '#0f3460', 
            color: 'white', 
            padding: '15px 30px', 
            fontSize: '1.8rem', 
            fontWeight: '600',
            letterSpacing: '1px',
            marginBottom: '15px',
            borderRadius: '8px'
          }}>
            Lecturer Portal
          </div>
          <div style={{ color: '#e94560', fontSize: '1.1rem', paddingLeft: '30px', fontWeight: '500', textShadow: '1px 1px 3px rgba(0,0,0,0.5)' }}>
            Manage classes. Monitor students. Issue grades.
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ flex: 1, backgroundColor: 'rgba(255, 255, 255, 0.1)', position: 'relative', display: 'flex', flexDirection: 'column', padding: '40px', backdropFilter: 'blur(10px)' }}>
        
        {/* Form Container */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
          <div className="animate-float-in" style={{ width: '100%', maxWidth: '450px', padding: '40px', backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.05)' }}>
            
            <div style={{ marginBottom: '40px' }}>
              <span style={{ fontSize: '1.2rem', color: '#777', fontWeight: '500' }}>Faculty Access: </span>
              <span style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                <Typewriter words={["Login to portal."]} period={2000} color="#0f3460" />
              </span>
            </div>

            <form onSubmit={handleLogin}>
              
              {/* Email Input */}
              <div style={{ 
                backgroundColor: '#f5f7fa', 
                display: 'flex', 
                alignItems: 'center', 
                padding: '12px 15px', 
                borderRadius: '6px', 
                marginBottom: '15px',
                border: '1px solid #e4e7eb'
              }}>
                <input 
                  type="email" 
                  placeholder="Official School Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value.replace(/\s+/g, '').toLowerCase())}
                  required
                  style={{ 
                    flex: 1, 
                    border: 'none', 
                    background: 'transparent', 
                    outline: 'none', 
                    fontSize: '1rem',
                    color: '#333'
                  }}
                />
                <User size={20} color="#a0aabf" />
              </div>

              {/* Password Input */}
              <div style={{ 
                backgroundColor: '#f5f7fa', 
                display: 'flex', 
                alignItems: 'center', 
                padding: '12px 15px', 
                borderRadius: '6px', 
                marginBottom: '25px',
                border: '1px solid #e4e7eb'
              }}>
                <input 
                  type="password" 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ 
                    flex: 1, 
                    border: 'none', 
                    background: 'transparent', 
                    outline: 'none', 
                    fontSize: '1rem',
                    color: '#333'
                  }}
                />
                <Lock size={20} color="#a0aabf" />
              </div>

              {error && <div style={{ color: '#d32f2f', marginBottom: '15px', fontSize: '0.9rem', textAlign: 'center' }}>{error}</div>}

              {/* Login Button Area */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '40px' }}>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="btn"
                  style={{ 
                    backgroundColor: '#0f3460', 
                    color: 'white', 
                    border: 'none', 
                    padding: '10px 30px', 
                    fontSize: '1rem', 
                    fontWeight: '500', 
                    cursor: 'pointer',
                    borderRadius: '8px',
                    transition: 'all 0.2s ease',
                    opacity: loading ? 0.7 : 1
                  }}
                >
                  {loading ? 'Authenticating...' : 'Access Portal'}
                </button>
              </div>

            </form>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
              <div style={{ fontSize: '0.95rem', color: '#333' }}>
                New Lecturer? <a href="/lecturer/signup" style={{ color: '#0f3460', textDecoration: 'none', fontWeight: 'bold' }}>Register Account</a>
              </div>
              <div style={{ fontSize: '0.85rem', color: '#777', marginTop: '20px' }}>
                <a href="/login" style={{ color: '#777', textDecoration: 'underline' }}>Back to Student Portal</a>
              </div>
            </div>

          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @media (max-width: 900px) {
          .hide-on-mobile { display: none !important; }
        }
      `}} />
    </div>
  );
}
