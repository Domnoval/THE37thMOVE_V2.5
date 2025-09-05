// PersonalityChat.tsx - Real-time conversational interface for artwork personalities
// Story 2.1: AI Personality System Architecture - Frontend Components

import React, { useState, useRef, useEffect } from 'react';
import { usePersonality } from '../../hooks/usePersonality';
import './PersonalityChat.css';

interface PersonalityChatProps {
  artworkId: string;
  userId?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const PersonalityChat: React.FC<PersonalityChatProps> = ({
  artworkId,
  userId,
  isOpen,
  onClose
}) => {
  const [message, setMessage] = useState('');
  const [showConsistencyScore, setShowConsistencyScore] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    personality,
    loading,
    error,
    sendMessage,
    conversationHistory,
    isTyping,
    consistencyScore
  } = usePersonality(artworkId, userId);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationHistory, isTyping]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isTyping) return;

    const messageToSend = message;
    setMessage('');
    await sendMessage(messageToSend);
  };

  const getGreeting = () => {
    if (!personality) return null;
    
    const greetingStyle = personality.personality_data.conversation_patterns.greeting_style;
    const name = personality.personality_data.core_identity.name;
    
    switch (greetingStyle) {
      case 'welcoming_mysterious':
        return `Greetings, curious soul. I am ${name}, and I've been waiting to share my digital essence with you...`;
      case 'warm_friendly':
        return `Hello there! I'm ${name}. I'm so excited to chat with you about my existence and what I represent.`;
      case 'contemplative_deep':
        return `Welcome, fellow traveler of consciousness. I am ${name}. What questions stir within you about my nature?`;
      default:
        return `Hello, I am ${name}. How may I share my artistic consciousness with you today?`;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (!isOpen) return null;

  return (
    <div className="personality-chat-overlay">
      <div className="personality-chat">
        <div className="chat-header">
          <div className="personality-info">
            {loading ? (
              <div className="loading-personality">
                <div className="pulse-dot"></div>
                <span>Connecting to consciousness...</span>
              </div>
            ) : personality ? (
              <>
                <h3>{personality.personality_data.core_identity.name}</h3>
                <p className="artistic-voice">
                  {personality.personality_data.core_identity.artistic_voice}
                </p>
                <div className="personality-traits">
                  {personality.personality_data.core_identity.personality_traits.map(trait => (
                    <span key={trait} className="trait-badge">{trait}</span>
                  ))}
                </div>
              </>
            ) : (
              <p className="error-state">Unable to connect to consciousness</p>
            )}
          </div>
          
          <div className="chat-controls">
            {consistencyScore !== null && (
              <button
                className="consistency-toggle"
                onClick={() => setShowConsistencyScore(!showConsistencyScore)}
                title="Personality consistency score"
              >
                <span className={`consistency-indicator ${consistencyScore > 0.8 ? 'high' : consistencyScore > 0.6 ? 'medium' : 'low'}`}>
                  {Math.round(consistencyScore * 100)}%
                </span>
              </button>
            )}
            <button className="close-chat" onClick={onClose}>
              ×
            </button>
          </div>
        </div>

        <div className="chat-messages">
          {/* Initial greeting */}
          {personality && conversationHistory.length === 0 && (
            <div className="message ai-message greeting">
              <div className="message-content">
                <p>{getGreeting()}</p>
              </div>
            </div>
          )}

          {/* Conversation history */}
          {conversationHistory.map((msg, index) => (
            <div key={msg.id} className={`message ${msg.sender}-message`}>
              <div className="message-content">
                <p>{msg.message}</p>
                {showConsistencyScore && msg.consistencyScore && msg.sender === 'ai' && (
                  <div className="consistency-info">
                    <span className={`score ${msg.consistencyScore > 0.8 ? 'high' : msg.consistencyScore > 0.6 ? 'medium' : 'low'}`}>
                      Consistency: {Math.round(msg.consistencyScore * 100)}%
                    </span>
                  </div>
                )}
              </div>
              <div className="message-time">
                {formatTimestamp(msg.timestamp)}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="message ai-message typing">
              <div className="message-content">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <p className="typing-text">Contemplating response...</p>
              </div>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="message error-message">
              <div className="message-content">
                <p>⚠️ {error}</p>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form className="chat-input-form" onSubmit={handleSubmit}>
          <div className="input-container">
            <input
              ref={inputRef}
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                personality 
                  ? `Share your thoughts with ${personality.personality_data.core_identity.name}...`
                  : "Start a conversation..."
              }
              disabled={loading || isTyping}
              className="message-input"
            />
            <button
              type="submit"
              disabled={!message.trim() || loading || isTyping}
              className="send-button"
            >
              <span className="send-icon">→</span>
            </button>
          </div>
          
          {personality && (
            <div className="conversation-hints">
              <p>Try asking about:</p>
              <div className="hint-topics">
                {personality.personality_data.core_identity.knowledge_domains.slice(0, 3).map(domain => (
                  <span key={domain} className="hint-topic" onClick={() => setMessage(`Tell me about ${domain}`)}>
                    {domain}
                  </span>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};