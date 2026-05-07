"use client";

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Users, BookOpen, ShieldAlert, LogOut, Settings, MessageSquare, ClipboardList, FileText } from 'lucide-react';

export default function LecturerDashboardLayout({ children }) {
  const [user, setUser] = useState(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      router.push('/lecturer/login');
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.role !== 'lecturer') {
      router.push('/login'); // Not a lecturer
      return;
    }

    setUser(parsedUser);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/lecturer/login');
  };

  const getNavStyle = (path) => {
    const isActive = pathname === path || pathname.startsWith(path + '/');
    return {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '12px 16px',
      borderRadius: '8px',
      color: isActive ? 'white' : '#cbd5e1',
      background: isActive ? '#0f3460' : 'transparent',
      textDecoration: 'none',
      fontWeight: '500',
      transition: 'all 0.2s ease'
    };
  };

  if (!user) return <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#1a1a2e', color: 'white' }}>Loading Lecturer Portal...</div>;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', fontFamily: 'sans-serif' }}>
      {/* Sidebar */}
      <div style={{ width: '260px', background: '#1a1a2e', color: 'white', display: 'flex', flexDirection: 'column' }}>
        
        <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <img src="/logo.png" alt="Logo" style={{ width: '40px', height: '40px', background: 'white', borderRadius: '50%', padding: '2px' }} />
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Lecturer Portal</div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{user.faculty} Faculty</div>
          </div>
        </div>

        <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Link href="/lecturer/dashboard" style={getNavStyle('/lecturer/dashboard')} className="nav-link">
            <LayoutDashboard size={20} />
            Overview
          </Link>
          <Link href="/lecturer/dashboard/groups" style={getNavStyle('/lecturer/dashboard/groups')} className="nav-link">
            <MessageSquare size={20} />
            Groups & Chat
          </Link>
          <Link href="/lecturer/dashboard/classes" style={getNavStyle('/lecturer/dashboard/classes')} className="nav-link">
            <BookOpen size={20} />
            Classes
          </Link>
          <Link href="/lecturer/dashboard/attendance" style={getNavStyle('/lecturer/dashboard/attendance')} className="nav-link">
            <ClipboardList size={20} />
            Attendance
          </Link>
          <Link href="/lecturer/dashboard/tests" style={getNavStyle('/lecturer/dashboard/tests')} className="nav-link">
            <FileText size={20} />
            Tests & Results
          </Link>
          <Link href="/lecturer/dashboard/monitoring" style={getNavStyle('/lecturer/dashboard/monitoring')} className="nav-link">
            <ShieldAlert size={20} color="#e94560" />
            Monitoring Panel
          </Link>
        </div>

        <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#0f3460', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold' }}>
              {user.username.charAt(0)}
            </div>
            <div>
              <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{user.username}</div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{user.email}</div>
            </div>
          </div>
          
          <button onClick={handleLogout} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px', background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: '500', borderRadius: '8px', transition: 'background 0.2s' }} className="nav-link">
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
            {pathname === '/lecturer/dashboard' ? 'Dashboard Overview' : 
             pathname.includes('monitoring') ? 'Anti-Cheat Monitor' : 
             pathname.includes('classes') ? 'Class Management' : 'Lecturer Portal'}
          </h2>
          <div style={{ display: 'flex', gap: '15px' }}>
            <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><Settings size={22} /></button>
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
