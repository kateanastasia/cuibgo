"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Lock, Menu, Facebook, Twitter, Youtube, ArrowRight } from 'lucide-react';
import Typewriter from '../components/Typewriter';

export default function Login() {
  const [matricule, setMatricule] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!matricule || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matricule, password })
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
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif', margin: 0, padding: 0 }}>
      {/* Left Panel - Hidden on small screens */}
      <div 
        style={{ 
          flex: 1, 
          position: 'relative', 
          backgroundImage: 'url(/campus-bg.jpeg)', 
          backgroundSize: 'cover', 
          backgroundPosition: 'center',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '20px'
        }}
        className="hide-on-mobile"
      >
        {/* Top Left Logo (Maintained from original) */}
        <div style={{ position: 'absolute', top: '20px', left: '20px', backgroundColor: 'white', borderRadius: '50%', padding: '5px', width: '60px', height: '60px', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <img src="/logo.png" alt="CUIB Logo" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
        </div>

        {/* Top Right Socials */}
        <div style={{ position: 'absolute', top: '30px', right: '30px', display: 'flex', gap: '15px', color: 'white' }}>
          <Facebook size={20} />
          <Twitter size={20} />
          <Youtube size={20} />
        </div>

        {/* Center Content */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: '100%', maxWidth: '600px', marginLeft: '10%' }}>
          <div style={{ 
            backgroundColor: '#005bb5', 
            color: 'white', 
            padding: '15px 30px', 
            fontSize: '1.8rem', 
            fontWeight: '600',
            letterSpacing: '1px',
            marginBottom: '15px'
          }}>
            CUIBGo Home app
          </div>
          <div style={{ color: 'white', fontSize: '1.1rem', paddingLeft: '30px', fontWeight: '500', textShadow: '1px 1px 3px rgba(0,0,0,0.5)' }}>
            CUIB - The City of Saints & Scholars.
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ flex: 1, backgroundColor: '#fcfcfc', position: 'relative', display: 'flex', flexDirection: 'column', padding: '40px' }}>
        
        {/* Top Right Hamburger */}
        <div style={{ position: 'absolute', top: '30px', right: '40px', cursor: 'pointer', backgroundColor: '#f1f1f1', padding: '10px', borderRadius: '50%' }}>
          <Menu size={24} color="#333" />
        </div>

        {/* Form Container */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
          <div style={{ width: '100%', maxWidth: '450px' }}>
            
            <div style={{ marginBottom: '40px' }}>
              <span style={{ fontSize: '1.2rem', color: '#777', fontWeight: '500' }}>Welcome back! </span>
              <span style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                <Typewriter words={["Login to continue."]} period={2000} color="#005bb5" />
              </span>
            </div>

            <form onSubmit={handleLogin}>
              
              {/* Matricule Input */}
              <div style={{ 
                backgroundColor: '#eaf0f7', 
                display: 'flex', 
                alignItems: 'center', 
                padding: '12px 15px', 
                borderRadius: '6px', 
                marginBottom: '15px',
                border: '1px solid #dbe4ef'
              }}>
                <input 
                  type="text" 
                  placeholder="Enter Matricule or Username"
                  value={matricule}
                  onChange={(e) => setMatricule(e.target.value.replace(/\s+/g, ''))}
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
                backgroundColor: '#eaf0f7', 
                display: 'flex', 
                alignItems: 'center', 
                padding: '12px 15px', 
                borderRadius: '6px', 
                marginBottom: '25px',
                border: '1px solid #dbe4ef'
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
                  style={{ 
                    backgroundColor: '#005bb5', 
                    color: 'white', 
                    border: 'none', 
                    padding: '10px 30px', 
                    fontSize: '1rem', 
                    fontWeight: '500', 
                    cursor: 'pointer',
                    boxShadow: '0 2px 4px rgba(0,91,181,0.3)',
                    transition: 'all 0.2s ease',
                    opacity: loading ? 0.7 : 1
                  }}
                >
                  {loading ? 'Logging in...' : 'Login now'}
                </button>
              </div>

            </form>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
              <div style={{ fontSize: '0.9rem', color: '#555' }}>
                Did you forget your password? <a href="#" style={{ color: '#005bb5', textDecoration: 'underline' }}>Recover it now!</a>
              </div>
              <div style={{ fontSize: '0.95rem', color: '#333' }}>
                Don't have an account? <a href="/signup" style={{ color: '#005bb5', textDecoration: 'none', fontWeight: 'bold' }}>Sign Up here</a>
              </div>
              <div style={{ fontSize: '0.85rem', color: '#777', marginTop: '15px' }}>
                Are you a lecturer? <a href="/lecturer/login" style={{ color: '#005bb5', textDecoration: 'underline' }}>Go to Lecturer Portal</a>
              </div>
            </div>



          </div>
        </div>

        {/* Footer Area */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', width: '100%', fontSize: '0.85rem', color: '#005bb5', fontWeight: '600', paddingBottom: '10px' }}>
          <div style={{ display: 'flex', gap: '15px' }}>
            <a href="https://cuib-cameroon.org/" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: '#005bb5' }}>CUIB Main</a>
            <span style={{ color: '#ccc' }}>|</span>
            <a href="https://ulearning.cuib-cameroon.org/login/index.php?loginredirect=1" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: '#005bb5' }}>U-Learning</a>
            <span style={{ color: '#ccc' }}>|</span>
            <a href="https://support.cuib-cameroon.org/" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: '#005bb5' }}>CUIB Support</a>
          </div>
          <div style={{ color: '#888', fontWeight: 'normal' }}>
            Copyright © 2013 - 2026 CUIB. <a href="#" style={{ color: '#005bb5', textDecoration: 'none' }}>Powered by CDS</a>
          </div>
        </div>

      </div>

      {/* Basic Mobile Responsive Styles */}
      <style dangerouslySetInnerHTML={{__html: `
        @media (max-width: 900px) {
          .hide-on-mobile {
            display: none !important;
          }
        }
      `}} />
    </div>
  );
}
