import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import ChatWindow from './components/ChatWindow';
import { initSocket, disconnectSocket } from './socket';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [socket, setSocket] = useState(null);
  const [showRegister, setShowRegister] = useState(false);

  // Load stored credentials
  useEffect(() => {
    console.log('🔍 Checking stored credentials...');
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      console.log('✅ Found stored credentials');
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Initialize socket when token is available
  useEffect(() => {
    if (token && !socket) {
      console.log('🎯 Token available, initializing socket...');
      const newSocket = initSocket(token);
      
      // Wait a bit for connection, then set socket
      const timer = setTimeout(() => {
        if (newSocket.connected) {
          console.log('✅ Setting socket in state');
          setSocket(newSocket);
        } else {
          console.log('⏳ Waiting for connection...');
          newSocket.once('connect', () => {
            console.log('✅ Setting socket in state after connect');
            setSocket(newSocket);
          });
        }
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [token, socket]);

  const handleLogin = (userData, authToken) => {
    console.log('✅ LOGIN:', userData.email);
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('token', authToken);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    console.log('👋 LOGOUT');
    disconnectSocket();
    setSocket(null);
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  if (!user) {
    return (
      <div>
        {showRegister ? (
          <Register
            onRegister={handleLogin}
            onToggle={() => setShowRegister(false)}
          />
        ) : (
          <Login
            onLogin={handleLogin}
            onToggle={() => setShowRegister(true)}
          />
        )}
      </div>
    );
  }

  return (
    <ChatWindow 
      user={user} 
      token={token}
      socket={socket} 
      onLogout={handleLogout} 
    />
  );
}

export default App;