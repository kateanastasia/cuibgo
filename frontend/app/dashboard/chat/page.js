"use client";

import { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import { Send, Users, MessageSquare, BookOpen, UserPlus, Check, X, Search } from 'lucide-react';

const ENDPOINT = "http://localhost:5000";
let socket;

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [socketConnected, setSocketConnected] = useState(false);
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // New states for tabs and friends
  const [activeTab, setActiveTab] = useState('private'); // 'private', 'faculty', 'subgroup', 'friends'
  const [friendsData, setFriendsData] = useState({ friends: [], pendingRequests: [], sentRequests: [] });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [requestedUsers, setRequestedUsers] = useState([]);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      socket = io(ENDPOINT);
      socket.emit("setup", parsed);
      socket.on("connected", () => setSocketConnected(true));

      // Listen for presence updates
      socket.on("user status update", ({ userId, is_online, last_seen }) => {
        setFriendsData(prev => ({
          ...prev,
          friends: prev.friends.map(f => f.id === userId ? { ...f, is_online, last_seen } : f)
        }));
      });

      fetchChats();
      fetchFriends();
    }
    
    return () => {
      if (socket) socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!socket) return;
    
    socket.on("message received", (newMessageRecieved) => {
      if (!selectedChat || selectedChat._id !== newMessageRecieved.chat._id) {
        // Notification logic here
      } else {
        setMessages((prev) => [...prev, newMessageRecieved]);
      }
    });
    
    return () => {
      socket.off("message received");
    }
  });

  const fetchChats = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      const { data } = await axios.get('http://localhost:5000/api/chats', config);
      setChats(data.data);
      setLoading(false);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchFriends = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      const { data } = await axios.get('http://localhost:5000/api/friends', config);
      setFriendsData(data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchMessages = async (chatId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      const { data } = await axios.get(`http://localhost:5000/api/chats/${chatId}/messages`, config);
      setMessages(data.data);
      socket.emit("join chat", chatId);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSelectChat = (chat) => {
    setSelectedChat(chat);
    fetchMessages(chat._id);
  };

  const startPrivateChat = async (friendId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      const { data } = await axios.post(`http://localhost:5000/api/chats`, { userId: friendId }, config);
      await fetchChats();
      setActiveTab('private');
      handleSelectChat(data.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length >= 2) {
        try {
          const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
          const { data } = await axios.get(`http://localhost:5000/api/friends/search?q=${searchQuery}`, config);
          setSearchResults(data.data);
          setRequestedUsers([]);
        } catch (error) {
          console.log(error);
        }
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const sendFriendRequest = async (userId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      await axios.post(`http://localhost:5000/api/friends/request`, { userId }, config);
      setRequestedUsers(prev => [...prev, userId]);
    } catch (error) {
      alert(error.response?.data?.message || 'Error sending request');
    }
  };

  const respondToRequest = async (requestId, action) => {
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      await axios.put(`http://localhost:5000/api/friends/accept`, { requestId, action }, config);
      fetchFriends();
    } catch (error) {
      console.log(error);
    }
  };

  const sendMessage = async (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      if (!newMessage.trim() || !selectedChat) return;

      socket.emit("stop typing", selectedChat._id);
      try {
        const messageContent = newMessage;
        setNewMessage("");
        
        const payload = {
          chat: selectedChat._id,
          sender: user,
          content: messageContent,
          chatObj: selectedChat
        };
        
        socket.emit("new message", payload);
        
        setMessages((prev) => [...prev, {
          content: messageContent,
          sender: user,
          chat: selectedChat,
          _id: Date.now()
        }]);

      } catch (error) {
        console.log(error);
      }
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getChatName = (chat) => {
    if (chat.type === 'group') return chat.name;
    const otherUser = chat.participants?.find(p => p._id !== user._id);
    return otherUser ? (otherUser.username || otherUser.matricule) : "Unknown User";
  };

  const getFilteredChats = () => {
    if (activeTab === 'private') return chats.filter(c => c.type === 'private');
    if (activeTab === 'faculty') return chats.filter(c => c.group_type === 'faculty');
    if (activeTab === 'subgroup') return chats.filter(c => c.group_type === 'subgroup');
    return [];
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 80px)', gap: '20px' }} className="animate-fade-in">
      
      {/* Sidebar Panel */}
      <div className="glass-panel" style={{ width: '350px', display: 'flex', flexDirection: 'column' }}>
        
        {/* Tabs */}
        <div style={{ display: 'flex', padding: '10px', gap: '5px', borderBottom: 'var(--glass-border)', overflowX: 'auto' }}>
          <button 
            className={`btn ${activeTab === 'private' ? '' : 'btn-outline'}`} 
            style={{ padding: '8px 12px', fontSize: '0.85rem', flex: 1 }}
            onClick={() => { setActiveTab('private'); setSelectedChat(null); }}
          ><MessageSquare size={16} /> Private</button>
          
          <button 
            className={`btn ${activeTab === 'faculty' ? '' : 'btn-outline'}`} 
            style={{ padding: '8px 12px', fontSize: '0.85rem', flex: 1 }}
            onClick={() => { setActiveTab('faculty'); setSelectedChat(null); }}
          ><BookOpen size={16} /> Faculty</button>
          
          <button 
            className={`btn ${activeTab === 'subgroup' ? '' : 'btn-outline'}`} 
            style={{ padding: '8px 12px', fontSize: '0.85rem', flex: 1 }}
            onClick={() => { setActiveTab('subgroup'); setSelectedChat(null); }}
          ><Users size={16} /> Subgroup</button>
          
          <button 
            className={`btn ${activeTab === 'friends' ? '' : 'btn-outline'}`} 
            style={{ padding: '8px 12px', fontSize: '0.85rem', flex: 1 }}
            onClick={() => { setActiveTab('friends'); setSelectedChat(null); }}
          ><UserPlus size={16} /> Friends</button>
        </div>

        {/* List Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
          
          {/* Chat Lists (Private, Faculty, Subgroup) */}
          {['private', 'faculty', 'subgroup'].includes(activeTab) && (
            loading ? (
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>Loading chats...</div>
            ) : getFilteredChats().length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>No chats in this category.</div>
            ) : (
              getFilteredChats().map((chat, i) => (
                <div 
                  key={chat._id}
                  className="animate-slide-up"
                  onClick={() => handleSelectChat(chat)}
                  style={{
                    padding: '15px',
                    borderRadius: '8px',
                    marginBottom: '8px',
                    cursor: 'pointer',
                    animationDelay: `${i * 0.05}s`,
                    background: selectedChat?._id === chat._id ? 'var(--border-color)' : 'var(--glass-bg)',
                    border: selectedChat?._id === chat._id ? '1px solid var(--primary-color)' : '1px solid transparent',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ fontWeight: '600' }}>{getChatName(chat)}</div>
                  {chat.lastMessage && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {chat.lastMessage.content}
                    </div>
                  )}
                </div>
              ))
            )
          )}

          {/* Friends Tab View */}
          {activeTab === 'friends' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Search Friends */}
              <div>
                <h4 style={{ marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Add Friends</h4>
                <div style={{ display: 'flex', gap: '5px' }}>
                  <input type="text" className="form-control" placeholder="Search by matricule..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ flex: 1, padding: '8px' }} />
                </div>
                {searchResults.length > 0 && (
                  <div style={{ marginTop: '10px', background: 'var(--glass-bg)', borderRadius: '8px', padding: '10px' }}>
                    {searchResults.map(resUser => (
                      <div key={resUser.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0' }}>
                        <div>
                          <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{resUser.username}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{resUser.matricule} - {resUser.department}</div>
                        </div>
                        <button 
                          className="btn" 
                          style={{ padding: '4px 8px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: '45px' }} 
                          onClick={() => !requestedUsers.includes(resUser.id) && sendFriendRequest(resUser.id)}
                          disabled={requestedUsers.includes(resUser.id)}
                        >
                          {requestedUsers.includes(resUser.id) ? <Check size={16} /> : 'Add'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pending Requests */}
              {friendsData.pendingRequests.length > 0 && (
                <div>
                  <h4 style={{ marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Friend Requests</h4>
                  {friendsData.pendingRequests.map(req => (
                    <div key={req.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--glass-bg)', padding: '10px', borderRadius: '8px', marginBottom: '5px' }}>
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{req.user.username}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{req.user.matricule}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '5px' }}>
                        <button onClick={() => respondToRequest(req.id, 'accepted')} style={{ background: '#10b981', color: 'white', border: 'none', padding: '6px', borderRadius: '4px', cursor: 'pointer' }}><Check size={14} /></button>
                        <button onClick={() => respondToRequest(req.id, 'rejected')} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px', borderRadius: '4px', cursor: 'pointer' }}><X size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* My Friends */}
              <div>
                <h4 style={{ marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>My Friends ({friendsData.friends.length})</h4>
                {friendsData.friends.length === 0 ? (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No friends added yet.</div>
                ) : (
                  friendsData.friends.map((friend, i) => (
                    <div key={friend.id} className="animate-slide-up" style={{ animationDelay: `${i * 0.05}s`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--glass-bg)', padding: '10px', borderRadius: '8px', marginBottom: '5px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ position: 'relative' }}>
                          {friend.profile_picture ? (
                            <img src={`http://localhost:5000${friend.profile_picture}`} alt="" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                              {friend.username?.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className={friend.is_online ? "pulse-dot" : ""} style={{ position: 'absolute', bottom: 0, right: 0, width: '12px', height: '12px', borderRadius: '50%', background: friend.is_online ? 'var(--success-color)' : 'var(--text-secondary)', border: '2px solid var(--surface-color)' }}></div>
                        </div>
                        <div>
                          <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{friend.username}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{friend.is_online ? 'Online' : 'Offline'}</div>
                        </div>
                      </div>
                      <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => startPrivateChat(friend.id)}>Message</button>
                    </div>
                  ))
                )}
              </div>

            </div>
          )}
        </div>
      </div>

      {/* Main Chat Window */}
      <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {selectedChat && activeTab !== 'friends' ? (
          <>
            <div style={{ padding: '20px', borderBottom: 'var(--glass-border)', background: 'var(--surface-color)', borderRadius: '16px 16px 0 0' }}>
              <h3>{getChatName(selectedChat)}</h3>
            </div>
            
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {messages.map((m, i) => {
                const isMyMessage = m.sender._id === user._id;
                return (
                  <div 
                    key={m._id || i}
                    className={isMyMessage ? "animate-slide-in-right" : "animate-slide-in-left"}
                    style={{
                      alignSelf: isMyMessage ? 'flex-end' : 'flex-start',
                      background: isMyMessage ? 'var(--primary-color)' : 'var(--bg-color)',
                      color: isMyMessage ? 'white' : 'var(--text-primary)',
                      padding: '12px 16px',
                      borderRadius: isMyMessage ? '16px 16px 0 16px' : '16px 16px 16px 0',
                      maxWidth: '70%',
                      boxShadow: 'var(--glass-shadow)',
                      border: isMyMessage ? 'none' : 'var(--glass-border)'
                    }}
                  >
                    {!isMyMessage && selectedChat.type === 'group' && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                        {m.sender.username || m.sender.matricule}
                      </div>
                    )}
                    <div>{m.content}</div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <div style={{ padding: '20px', borderTop: 'var(--glass-border)' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input 
                  type="text" 
                  className="form-control"
                  style={{ flex: 1 }}
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={sendMessage}
                />
                <button className="btn" onClick={sendMessage} style={{ padding: '12px', borderRadius: '50%' }}>
                  <Send size={20} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-secondary)' }}>
            <MessageSquare size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            {activeTab === 'friends' ? 'Select a friend from the list to message them.' : 'Select a conversation from the left to start chatting.'}
          </div>
        )}
      </div>
    </div>
  );
}
