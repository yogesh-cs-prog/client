import React, { useState, useEffect, useCallback } from 'react';
import MessageList from './MessageList';
import { getAllUsers, getMessages, getUserByEmail } from './services/api';

function ChatWindow({ user, token, socket, onLogout }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchEmail, setSearchEmail] = useState('');
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  // Memoized fetch function
  const fetchUsers = useCallback(async () => {
    console.log('👥 Fetching users list...');
    try {
      const response = await getAllUsers(token);
      console.log(`✅ Fetched ${response.data.length} users`);
      setUsers(response.data);
    } catch (error) {
      console.error('❌ Error fetching users:', error);
    }
  }, [token]);

  // Fetch users on mount
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Socket event listeners
  useEffect(() => {
    if (!socket) {
      console.log('⚠️  Socket not available in ChatWindow');
      return;
    }

    console.log('🎧 Setting up socket listeners in ChatWindow');

    const handleReceiveMessage = (message) => {
      console.log('📨 ChatWindow received message event');
      if (
        selectedUser &&
        (message.sender === selectedUser.email ||
          message.recipient === selectedUser.email)
      ) {
        console.log('✅ Message matches selected user, adding to list');
        setMessages((prev) => [...prev, message]);
      } else {
        console.log('ℹ️  Message not for current conversation');
      }
    };

    const handleUserOnline = ({ email }) => {
      console.log('🟢 User online event:', email);
      setOnlineUsers((prev) => new Set([...prev, email]));
    };

    const handleUserOffline = ({ email }) => {
      console.log('🔴 User offline event:', email);
      setOnlineUsers((prev) => {
        const newSet = new Set(prev);
        newSet.delete(email);
        return newSet;
      });
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('user_online', handleUserOnline);
    socket.on('user_offline', handleUserOffline);

    return () => {
      console.log('🧹 Cleaning up socket listeners');
      socket.off('receive_message', handleReceiveMessage);
      socket.off('user_online', handleUserOnline);
      socket.off('user_offline', handleUserOffline);
    };
  }, [socket, selectedUser]);

  const handleSelectUser = async (selectedUser) => {
    console.log('═══════════════════════════════════════');
    console.log('👤 User selected:', selectedUser.email);
    console.log('═══════════════════════════════════════');
    setSelectedUser(selectedUser);
    try {
      const response = await getMessages(token, selectedUser.email);
      console.log(`📬 Loaded ${response.data.length} messages`);
      setMessages(response.data);
    } catch (error) {
      console.error('❌ Error fetching messages:', error);
    }
  };

  const handleSearchUser = async (e) => {
    e.preventDefault();
    console.log('🔍 Searching for user:', searchEmail);
    try {
      const response = await getUserByEmail(token, searchEmail);
      console.log('✅ User found:', response.data.email);
      handleSelectUser(response.data);
      setSearchEmail('');
    } catch (error) {
      console.error('❌ User not found:', searchEmail);
      alert('User not found');
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser || !socket) {
      console.log('⚠️  Cannot send message:', {
        hasMessage: !!newMessage.trim(),
        hasSelectedUser: !!selectedUser,
        hasSocket: !!socket
      });
      return;
    }

    console.log('═══════════════════════════════════════');
    console.log('📤 SENDING MESSAGE');
    console.log('   To:', selectedUser.email);
    console.log('   Content:', newMessage);
    console.log('   Socket Connected:', socket.connected);
    console.log('═══════════════════════════════════════');

    socket.emit('send_message', {
      recipientEmail: selectedUser.email,
      content: newMessage
    });

    console.log('✅ Message emitted via socket');
    setNewMessage('');
  };

  return (
    <div className="chat-window">
      {/* LEFT SIDEBAR */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h3>{user.name}</h3>
          <button onClick={onLogout} className="logout-btn">
            Logout
          </button>
        </div>

        <form onSubmit={handleSearchUser} className="search-form">
          <input
            type="email"
            placeholder="Search by email..."
            value={searchEmail}
            onChange={(e) => setSearchEmail(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <div className="users-list">
          {users.length === 0 && (
            <p style={{ padding: '20px', color: '#666' }}>No users found</p>
          )}
          {users.map((u) => (
            <div
              key={u._id}
              className={`user-item ${
                selectedUser?._id === u._id ? 'active' : ''
              }`}
              onClick={() => handleSelectUser(u)}
            >
              <div className="user-info">
                <div className="name">{u.name}</div>
                <div className="email">{u.email}</div>
              </div>

              {onlineUsers.has(u.email) && (
                <span className="online-dot"></span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT SIDE CHAT AREA */}
      <div className="chat-area">
        {selectedUser ? (
          <>
            {/* Selected User Header */}
            <div className="chat-header">
              <h4>{selectedUser.name}</h4>
              <p>{selectedUser.email}</p>
            </div>

            {/* Message List */}
            <MessageList
              messages={messages}
              currentUserEmail={user.email}
            />

            {/* Message Input */}
            <form className="message-input" onSubmit={handleSendMessage}>
              <input
                type="text"
                placeholder="Type a message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <button type="submit">Send</button>
            </form>
          </>
        ) : (
          <div className="no-chat">
            <p>Select a user to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ChatWindow;