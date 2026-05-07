const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect } = require('../middleware/auth');

// Helper to format chats to match previous Mongoose output
const formatChats = (chats, allParticipants) => {
  return chats.map(chat => {
    // Find participants for this chat
    const chatParts = allParticipants.filter(p => p.chat === chat.id).map(p => {
      const u = p.users;
      return { ...u, _id: u.id };
    });

    let lastMessage = null;
    if (chat.lastMessage && chat.lastMessage.length > 0) {
      const lm = chat.lastMessage[0];
      lastMessage = {
        ...lm,
        _id: lm.id,
        createdAt: lm.created_at,
        sender: lm.sender ? { ...lm.sender, _id: lm.sender.id } : null
      };
    }

    return {
      ...chat,
      _id: chat.id,
      participants: chatParts,
      lastMessage
    };
  });
};

// @route   GET /api/chats
// @desc    Get all user's chats
router.get('/', protect, async (req, res) => {
  try {
    // 1. Get chat IDs where user is a participant
    const { data: userParts, error: partError } = await supabase
      .from('chat_participants')
      .select('chat')
      .eq('user', req.user.id);
    if (partError) throw partError;
    
    if (!userParts || userParts.length === 0) {
      return res.status(200).json({ success: true, data: [] });
    }

    const chatIds = userParts.map(p => p.chat);

    // 2. Fetch those chats with last message
    // Supabase returns related items as arrays usually if it's a one-to-many, but last_message is a FK.
    // If chats has last_message referencing messages.id, we can fetch it.
    const { data: chats, error: chatError } = await supabase
      .from('chats')
      .select(`
        *,
        lastMessage:messages!last_message(
          *,
          sender:users!messages_sender_fkey(id, matricule, username, role)
        )
      `)
      .in('id', chatIds)
      .order('updated_at', { ascending: false });
    if (chatError) throw chatError;

    // 3. Fetch all participants for these chats
    const { data: allParticipants, error: allPartError } = await supabase
      .from('chat_participants')
      .select(`
        chat,
        users (id, matricule, username, role)
      `)
      .in('chat', chatIds);
    if (allPartError) throw allPartError;

    const formattedChats = formatChats(chats, allParticipants);

    res.status(200).json({ success: true, data: formattedChats });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   POST /api/chats
// @desc    Create or access a 1-on-1 chat
router.post('/', protect, async (req, res) => {
  try {
    const { userId } = req.body;
    
    // Check if private chat already exists
    const { data: myChats } = await supabase
      .from('chat_participants')
      .select('chat, chats!inner(type)')
      .eq('user', req.user.id)
      .eq('chats.type', 'private');
      
    let existingChatId = null;
    if (myChats && myChats.length > 0) {
      const myChatIds = myChats.map(c => c.chat);
      const { data: otherParts } = await supabase
        .from('chat_participants')
        .select('chat')
        .eq('user', userId)
        .in('chat', myChatIds);
        
      if (otherParts && otherParts.length > 0) {
        existingChatId = otherParts[0].chat;
      }
    }

    let chatId = existingChatId;

    if (!chatId) {
      // Create new chat
      const { data: newChat, error: createError } = await supabase
        .from('chats')
        .insert([{ type: 'private' }])
        .select()
        .single();
      if (createError) throw createError;
      
      chatId = newChat.id;

      // Add participants
      await supabase.from('chat_participants').insert([
        { chat: chatId, user: req.user.id },
        { chat: chatId, user: userId }
      ]);
    }

    // Fetch the full chat data to return
    const { data: chatData } = await supabase
      .from('chats')
      .select(`*, lastMessage:messages!last_message(*, sender:users!messages_sender_fkey(id, matricule, username, role))`)
      .eq('id', chatId)
      .single();

    const { data: chatParticipants } = await supabase
      .from('chat_participants')
      .select(`chat, users(id, matricule, role)`)
      .eq('chat', chatId);

    const formattedChat = formatChats([chatData], chatParticipants)[0];

    res.status(existingChatId ? 200 : 201).json({ success: true, data: formattedChat });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   GET /api/chats/:id/messages
// @desc    Get all messages in a chat
router.get('/:id/messages', protect, async (req, res) => {
  try {
    const { data: messages, error } = await supabase
      .from('messages')
      .select(`
        *,
        sender:users!messages_sender_fkey(id, matricule, username, role)
      `)
      .eq('chat', req.params.id)
      .order('created_at', { ascending: true });

    if (error) throw error;

    const formattedMessages = messages.map(m => ({
      ...m,
      _id: m.id,
      chat: m.chat,
      createdAt: m.created_at,
      sender: { ...m.sender, _id: m.sender.id }
    }));

    res.status(200).json({ success: true, data: formattedMessages });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/chats/broadcast
// @desc    Broadcast a message to specific subgroups
router.post('/broadcast', protect, async (req, res) => {
  try {
    if (req.user.role !== 'lecturer' && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to broadcast' });
    }

    const { targetLevel, targetDepartment, courseContext, message } = req.body;
    const faculty = req.user.faculty; 

    if (!message || message.trim() === '') {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    if (!faculty) {
      return res.status(400).json({ success: false, message: 'Lecturer faculty is not defined' });
    }

    // Determine the type of broadcast
    let searchPattern = '';
    let isFacultyWide = false;
    let exactSubgroupName = null;

    if (targetDepartment === 'All' && targetLevel === 'All') {
      isFacultyWide = true;
      searchPattern = `${faculty} Faculty`;
    } else if (targetDepartment !== 'All' && targetLevel !== 'All') {
      exactSubgroupName = `${faculty} - ${targetDepartment} - Level ${targetLevel}`;
      searchPattern = exactSubgroupName;
    } else {
      // Mix of All and specific
      const deptPattern = targetDepartment === 'All' ? '%' : targetDepartment;
      const levelPattern = targetLevel === 'All' ? '%' : `Level ${targetLevel}`;
      searchPattern = `${faculty} - ${deptPattern} - ${levelPattern}`;
    }

    // Find matching chats
    let query = supabase.from('chats').select('id, name');
    
    if (isFacultyWide) {
      query = query.eq('group_type', 'faculty').eq('name', searchPattern);
    } else {
      query = query.eq('group_type', 'subgroup').ilike('name', searchPattern);
    }

    const { data: matchedChats, error: matchError } = await query;
    if (matchError) throw matchError;

    let chatsToBroadcast = matchedChats || [];

    // Auto-create logic if group doesn't exist
    if (chatsToBroadcast.length === 0) {
      if (isFacultyWide) {
        // Create faculty group
        const { data: newChat, error: createError } = await supabase
          .from('chats')
          .insert([{ type: 'group', group_type: 'faculty', name: searchPattern }])
          .select().single();
        if (createError) throw createError;
        chatsToBroadcast = [newChat];
      } else if (exactSubgroupName) {
        // Create specific subgroup
        const { data: newChat, error: createError } = await supabase
          .from('chats')
          .insert([{ type: 'group', group_type: 'subgroup', name: exactSubgroupName }])
          .select().single();
        if (createError) throw createError;
        chatsToBroadcast = [newChat];
      } else {
        return res.status(404).json({ success: false, message: 'No matching student groups found for your criteria' });
      }
    }

    // Format the message
    const formattedMessage = courseContext 
      ? `📢 **BROADCAST: ${courseContext}**\n\n${message}` 
      : `📢 **BROADCAST**\n\n${message}`;

    // Insert messages into all matched chats
    const messagesToInsert = chatsToBroadcast.map(c => ({
      chat: c.id,
      sender: req.user.id,
      content: formattedMessage
    }));

    const { data: insertedMessages, error: insertError } = await supabase
      .from('messages')
      .insert(messagesToInsert)
      .select();

    if (insertError) throw insertError;

    // Update last_message for all these chats so they pop to the top
    for (const msg of insertedMessages) {
      await supabase
        .from('chats')
        .update({ last_message: msg.id, updated_at: new Date() })
        .eq('id', msg.chat);
    }

    res.status(200).json({ 
      success: true, 
      message: `Broadcast sent to ${chatsToBroadcast.length} groups successfully`,
      matchedGroups: chatsToBroadcast.map(c => c.name)
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
