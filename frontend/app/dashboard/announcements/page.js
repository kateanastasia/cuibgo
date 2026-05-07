"use client";

import { useEffect, useState } from 'react';
import axios from 'axios';
import { MessageCircle, ThumbsUp, AlertCircle, Calendar, BookOpen } from 'lucide-react';

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
    
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      };
      const { data } = await axios.get('http://localhost:5000/api/announcements', config);
      setAnnouncements(data.data);
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'Urgent': return <AlertCircle size={18} className="text-error" />;
      case 'Events': return <Calendar size={18} style={{ color: 'var(--secondary-color)' }} />;
      default: return <BookOpen size={18} style={{ color: 'var(--primary-color)' }} />;
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2>Announcements</h2>
        {(user?.role === 'admin' || user?.role === 'teacher') && (
          <button className="btn">Post Announcement</button>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', marginTop: '40px', color: 'var(--text-secondary)' }}>
          Loading announcements...
        </div>
      ) : announcements.length === 0 ? (
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)' }}>No announcements yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {announcements.map((announcement) => (
            <div key={announcement._id} className="glass-panel" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    {getCategoryIcon(announcement.category)}
                    {announcement.title}
                  </h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Posted by <span style={{ color: 'var(--primary-color)' }}>{announcement.author.matricule}</span> • {new Date(announcement.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <span style={{ 
                  padding: '4px 12px', 
                  borderRadius: '12px', 
                  fontSize: '0.8rem', 
                  background: 'rgba(255,255,255,0.1)' 
                }}>
                  {announcement.category}
                </span>
              </div>
              
              <div style={{ color: 'var(--text-primary)', lineHeight: '1.6', marginBottom: '20px' }}>
                {announcement.content}
              </div>

              <div style={{ display: 'flex', gap: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                <button style={{ 
                  background: 'transparent', border: 'none', color: 'var(--text-secondary)', 
                  display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' 
                }}>
                  <ThumbsUp size={18} /> {announcement.likes?.length || 0} Likes
                </button>
                <button style={{ 
                  background: 'transparent', border: 'none', color: 'var(--text-secondary)', 
                  display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' 
                }}>
                  <MessageCircle size={18} /> Comment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
