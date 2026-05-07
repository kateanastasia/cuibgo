"use client";

import { useState, useEffect, useRef } from 'react';
import { Camera, Save, Lock, User, Palette } from 'lucide-react';

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [theme, setTheme] = useState('light');
  
  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    if (newTheme === 'dark') {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  };
  
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:5000/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        setUsername(data.user.username || '');
        setTheme(data.user.theme_preference || 'light');
        if (data.user.profile_picture) {
          setImagePreview(`http://localhost:5000${data.user.profile_picture}`);
        }
        localStorage.setItem('user', JSON.stringify(data.user));
      }
    } catch (error) {
      console.error('Failed to fetch user data', error);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });
    const token = localStorage.getItem('token');

    try {
      // 1. Update text fields (username, theme, password)
      const body = { username, theme_preference: theme };
      if (currentPassword && newPassword) {
        body.currentPassword = currentPassword;
        body.newPassword = newPassword;
      }

      const res = await fetch('http://localhost:5000/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      
      if (!data.success) {
        setMessage({ text: data.message, type: 'error' });
        setLoading(false);
        return;
      }

      // 2. Upload Profile Picture if selected
      if (selectedFile) {
        const formData = new FormData();
        formData.append('image', selectedFile);

        const imgRes = await fetch('http://localhost:5000/api/auth/profile-picture', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });
        const imgData = await imgRes.json();
        
        if (!imgData.success) {
          setMessage({ text: 'Profile updated, but failed to upload picture.', type: 'error' });
          setLoading(false);
          return;
        }
        
        // Update user state fully
        setUser(imgData.user);
        localStorage.setItem('user', JSON.stringify(imgData.user));
      } else {
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
      }

      // Update theme visually
      if (theme === 'dark') {
        document.body.classList.add('dark-mode');
      } else {
        document.body.classList.remove('dark-mode');
      }

      setCurrentPassword('');
      setNewPassword('');
      setMessage({ text: 'Profile updated successfully!', type: 'success' });
    } catch (err) {
      setMessage({ text: 'Server error. Please try again.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Profile Settings</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>
        Manage your account settings, profile picture, and theme preferences.
      </p>

      {message.text && (
        <div style={{ 
          padding: '12px 20px', 
          marginBottom: '20px', 
          borderRadius: '8px',
          backgroundColor: message.type === 'success' ? '#e6f4ea' : '#fce8e6',
          color: message.type === 'success' ? '#137333' : '#c5221f',
          border: `1px solid ${message.type === 'success' ? '#ceead6' : '#fad2cf'}`
        }}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleUpdateProfile}>
        <div className="glass-panel" style={{ padding: '30px', marginBottom: '30px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '30px', marginBottom: '40px' }}>
            <div 
              style={{ 
                width: '120px', 
                height: '120px', 
                borderRadius: '50%', 
                backgroundColor: 'var(--bg-color)',
                backgroundImage: imagePreview ? `url(${imagePreview})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                border: '3px solid var(--primary-color)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {!imagePreview && <User size={40} color="var(--text-secondary)" />}
              
              <div 
                onClick={() => fileInputRef.current?.click()}
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  backgroundColor: 'rgba(0,0,0,0.6)',
                  color: 'white',
                  height: '35px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
              >
                <Camera size={18} />
              </div>
            </div>
            
            <div>
              <h3 style={{ marginBottom: '8px' }}>Profile Picture</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '12px' }}>
                Upload a new profile picture. Recommended size: 256x256px.
              </p>
              <input 
                type="file" 
                accept="image/*" 
                ref={fileInputRef} 
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
              <button 
                type="button" 
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-secondary"
                style={{ padding: '8px 16px', fontSize: '0.9rem' }}
              >
                Choose Image
              </button>
            </div>
          </div>

          <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            <User size={20} color="var(--primary-color)" /> Account Information
          </h3>

          <div className="form-group" style={{ maxWidth: '400px' }}>
            <label>Matricule (Read-only)</label>
            <input 
              type="text" 
              className="form-control" 
              value={user.matricule} 
              disabled 
              style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-secondary)' }}
            />
          </div>

          <div className="form-group" style={{ maxWidth: '400px' }}>
            <label>Username</label>
            <input 
              type="text" 
              className="form-control" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required 
            />
          </div>

          <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '40px', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            <Lock size={20} color="var(--primary-color)" /> Security
          </h3>

          <div className="form-group" style={{ maxWidth: '400px' }}>
            <label>Current Password</label>
            <input 
              type="password" 
              className="form-control" 
              value={currentPassword} 
              onChange={(e) => setCurrentPassword(e.target.value)} 
              placeholder="Leave blank to keep unchanged"
            />
          </div>

          <div className="form-group" style={{ maxWidth: '400px' }}>
            <label>New Password</label>
            <input 
              type="password" 
              className="form-control" 
              value={newPassword} 
              onChange={(e) => setNewPassword(e.target.value)} 
              placeholder="Enter new password"
            />
          </div>

          <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '40px', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            <Palette size={20} color="var(--primary-color)" /> Theme Preferences
          </h3>

          <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input 
                type="radio" 
                name="theme" 
                value="light" 
                checked={theme === 'light'} 
                onChange={() => handleThemeChange('light')} 
                style={{ width: '18px', height: '18px', accentColor: 'var(--primary-color)' }}
              />
              <span>Light Mode</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input 
                type="radio" 
                name="theme" 
                value="dark" 
                checked={theme === 'dark'} 
                onChange={() => handleThemeChange('dark')}
                style={{ width: '18px', height: '18px', accentColor: 'var(--primary-color)' }}
              />
              <span>Dark Mode</span>
            </label>
          </div>

        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn" disabled={loading} style={{ padding: '12px 30px' }}>
            <Save size={18} />
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
