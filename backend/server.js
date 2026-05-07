require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const lecturerAuthRoutes = require('./routes/lecturerAuth');
const chatRoutes = require('./routes/chat');
const announcementRoutes = require('./routes/announcement');
const friendsRoutes = require('./routes/friends');
const classesRoutes = require('./routes/classes');
const testsRoutes = require('./routes/tests');
const supabase = require('./config/supabase');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/auth/lecturer', lecturerAuthRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/friends', friendsRoutes);
app.use('/api/classes', classesRoutes);
app.use('/api/tests', testsRoutes);

// Socket.IO
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('setup', async (userData) => {
    socket.userId = userData._id;
    socket.join(userData._id);
    socket.emit('connected');

    try {
      await supabase.from('users').update({ is_online: true }).eq('id', userData._id);
      socket.broadcast.emit('user status update', { userId: userData._id, is_online: true });
    } catch (err) {
      console.error('Error updating online status:', err);
    }
  });

  socket.on('join chat', (room) => {
    socket.join(room);
    console.log('User joined room: ' + room);
  });

  socket.on('typing', (room) => socket.in(room).emit('typing'));
  socket.on('stop typing', (room) => socket.in(room).emit('stop typing'));

  socket.on('new message', async (newMessageRecieved) => {
    try {
      // Save message to DB
      const { data: msg, error: msgError } = await supabase.from('messages').insert([{
        chat: newMessageRecieved.chat,
        sender: newMessageRecieved.sender._id,
        content: newMessageRecieved.content
      }]).select().single();

      if (msgError) throw msgError;

      // Update chat last message
      await supabase.from('chats').update({ last_message: msg.id }).eq('id', newMessageRecieved.chat);

      // Fetch populated message
      const { data: populatedMsg, error: fetchError } = await supabase.from('messages')
        .select('*, sender:users!messages_sender_fkey(id, matricule, username, role)')
        .eq('id', msg.id)
        .single();
        
      if (fetchError) throw fetchError;

      const formattedMsg = {
        ...populatedMsg,
        _id: populatedMsg.id,
        chat: { _id: populatedMsg.chat }, // minimal chat object for frontend
        sender: { ...populatedMsg.sender, _id: populatedMsg.sender.id },
        createdAt: populatedMsg.created_at
      };

      // Emit to participants
      const chat = newMessageRecieved.chatObj; // Passed from frontend for participants info
      if (!chat || !chat.participants) return console.log('Chat.participants not defined');

      chat.participants.forEach((user) => {
        if (user._id === newMessageRecieved.sender._id) return;
        socket.in(user._id).emit('message received', formattedMsg);
      });
    } catch (err) {
      console.log('Error saving/emitting message:', err);
    }
  });

  // --- LECTURER & ANTI-CHEAT SYSTEM SOCKETS ---

  // Student joining a live class/test
  socket.on('join_session', async (data) => {
    // data = { sessionId, studentId, sessionType }
    socket.join(`session_${data.sessionId}`);
    
    // Log to DB
    try {
      await supabase.from('student_activity_logs').insert([{
        session_type: data.sessionType,
        session_id: data.sessionId,
        student_id: data.studentId,
        event_type: 'joined'
      }]);
      // Notify lecturer dashboard
      io.to(`session_host_${data.sessionId}`).emit('student_status_update', {
        studentId: data.studentId,
        status: 'Active',
        event: 'joined'
      });
    } catch (err) { console.error('Join session error:', err); }
  });

  // Anti-cheat: Student switched tab or minimized window
  socket.on('student_activity_flag', async (data) => {
    // data = { sessionId, studentId, sessionType, eventType: 'tab_switched' | 'minimized' | 'idle' }
    try {
      await supabase.from('student_activity_logs').insert([{
        session_type: data.sessionType,
        session_id: data.sessionId,
        student_id: data.studentId,
        event_type: data.eventType
      }]);
      // Instantly alert lecturer
      io.to(`session_host_${data.sessionId}`).emit('anti_cheat_alert', {
        studentId: data.studentId,
        event: data.eventType,
        timestamp: new Date()
      });
    } catch (err) { console.error('Activity flag error:', err); }
  });

  // Lecturer joining as host to receive alerts
  socket.on('host_session', (sessionId) => {
    socket.join(`session_host_${sessionId}`);
    console.log(`Lecturer hosting session ${sessionId}`);
  });

  socket.on('disconnect', async () => {
    console.log('User disconnected:', socket.id);
    if (socket.userId) {
      try {
        await supabase.from('users').update({ is_online: false, last_seen: new Date() }).eq('id', socket.userId);
        socket.broadcast.emit('user status update', { userId: socket.userId, is_online: false, last_seen: new Date() });
      } catch (err) {
        console.error('Error updating offline status:', err);
      }
    }
  });
});

const PORT = process.env.PORT || 5000;

// Since Supabase connects via HTTPS REST API, there's no persistent local DB connection to establish at startup
console.log('Supabase initialized');
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
