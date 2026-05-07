"use client";

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { MessageSquare, Bell, LogOut, Home as HomeIcon, User as UserIcon, Settings } from 'lucide-react';
import Link from 'next/link';

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      router.push('/login');
    } else {
      const parsedUser = JSON.parse(storedUser);
      
      // Temporary forced logout for specific user
      if (parsedUser.matricule === '24SI-006185' && !localStorage.getItem('force_logged_out_6185')) {
        localStorage.setItem('force_logged_out_6185', 'true');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
        return;
      }

      if (!parsedUser.username) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
      } else {
        setUser(parsedUser);
      }
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  useEffect(() => {
    if (user && user.theme_preference) {
      if (user.theme_preference === 'dark') {
        document.body.classList.add('dark-mode');
      } else {
        document.body.classList.remove('dark-mode');
      }
    }
  }, [user]);

  const getPageTitle = () => {
    if (pathname === '/dashboard') return 'Dashboard Overview';
    if (pathname.includes('chat')) return 'Messages';
    if (pathname.includes('announcements')) return 'Announcements';
    if (pathname.includes('profile')) return 'Profile Settings';
    if (pathname.includes('test')) return 'Examination';
    return 'Student Portal';
  };

  if (!user) return <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f8fafc', color: '#1e293b' }}>Loading CUIBGo...</div>;

  const getNavStyle = (isActive) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    borderRadius: '8px',
    color: isActive ? 'white' : '#94a3b8',
    background: isActive ? '#005bb5' : 'transparent',
    textDecoration: 'none',
    fontWeight: '500',
    fontSize: '0.95rem',
    transition: 'all 0.2s ease'
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', fontFamily: "'Inter', sans-serif" }}>
      {/* Sidebar */}
      <div style={{ width: '260px', background: '#0c1a32', color: 'white', display: 'flex', flexDirection: 'column' }}>
        
        <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <img src="/logo.png" alt="Logo" style={{ width: '40px', height: '40px', background: 'white', borderRadius: '50%', padding: '2px' }} />
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '1.1rem', letterSpacing: '0.5px' }}>CUIBGo</div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{user.faculty || 'Student'} • Level {user.level || '—'}</div>
          </div>
        </div>

        <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <Link href="/dashboard" style={getNavStyle(pathname === '/dashboard')}>
            <HomeIcon size={20} />
            Overview
          </Link>
          <Link href="/dashboard/chat" style={getNavStyle(pathname.startsWith('/dashboard/chat'))}>
            <MessageSquare size={20} />
            Messages
          </Link>
          <Link href="/dashboard/announcements" style={getNavStyle(pathname.startsWith('/dashboard/announcements'))}>
            <Bell size={20} />
            Announcements
          </Link>
          <Link href="/dashboard/profile" style={getNavStyle(pathname.startsWith('/dashboard/profile'))}>
            <UserIcon size={20} />
            Profile
          </Link>
        </div>

        <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#005bb5', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '1rem' }}>
              {user.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{user.username}</div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{user.matricule}</div>
            </div>
          </div>
          
          <button onClick={handleLogout} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px', background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: '500', borderRadius: '8px', transition: 'background 0.2s', fontSize: '0.95rem' }}>
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        
        {/* Top Header */}
        <div style={{ height: '70px', background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', padding: '0 30px', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '1.2rem', color: '#1e293b', margin: 0, fontWeight: '600' }}>
            {getPageTitle()}
          </h2>
          <div style={{ display: 'flex', gap: '15px' }}>
            <Link href="/dashboard/profile" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center' }}><Settings size={22} /></Link>
          </div>
        </div>

        {/* Scrollable Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '30px' }}>
          {children}
        </div>

      </div>
    </div>
  );
}
