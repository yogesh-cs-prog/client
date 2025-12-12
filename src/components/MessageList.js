import React, { useEffect, useRef } from 'react';

function MessageList({ messages, currentUserEmail }) {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="messages-container">
      {messages.map((message) => (
        <div
          key={message._id}
          className={`message ${
            message.sender === currentUserEmail ? 'sent' : 'received'
          }`}
        >
          <p>{message.content}</p>
          <span className="timestamp">
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>
      ))}

      <div ref={messagesEndRef} />
    </div>
  );
}

export default MessageList;