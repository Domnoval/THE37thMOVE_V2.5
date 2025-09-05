// usePersonality.ts - React hook for personality management
// Story 2.1: AI Personality System Architecture - Frontend Integration

import { useState, useEffect, useCallback } from 'react';
import { PersonalityManager, ArtworkPersonality } from '../services/personality/PersonalityManager';
import { ConversationContextManager } from '../services/personality/ConversationContext';

interface UsePersonalityResult {
  personality: ArtworkPersonality | null;
  loading: boolean;
  error: string | null;
  conversationId: string | null;
  sendMessage: (message: string) => Promise<ConversationResponse | null>;
  conversationHistory: ConversationMessage[];
  isTyping: boolean;
  consistencyScore: number | null;
}

interface ConversationMessage {
  id: string;
  message: string;
  sender: 'user' | 'ai';
  timestamp: string;
  consistencyScore?: number;
}

interface ConversationResponse {
  response: string;
  conversationId: string;
  personalityName: string;
  consistencyScore?: number;
  contextAdded: boolean;
  error?: string;
}

export function usePersonality(artworkId: string, userId?: string): UsePersonalityResult {
  const [personality, setPersonality] = useState<ArtworkPersonality | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversationHistory, setConversationHistory] = useState<ConversationMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [consistencyScore, setConsistencyScore] = useState<number | null>(null);

  const personalityManager = new PersonalityManager();
  const contextManager = new ConversationContextManager();

  // Load personality on mount
  useEffect(() => {
    loadPersonality();
  }, [artworkId]);

  const loadPersonality = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const personalityData = await personalityManager.getPersonality(artworkId);
      if (!personalityData) {
        throw new Error('Personality not found for this artwork');
      }
      
      setPersonality(personalityData);
      
      // Load conversation history if available
      if (userId) {
        await loadConversationHistory();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load personality');
      console.error('Error loading personality:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadConversationHistory = async () => {
    if (!userId) return;
    
    try {
      const history = await contextManager.getUserConversationHistory(userId, artworkId, 3);
      
      if (history.conversations.length > 0) {
        // Use the most recent conversation
        const recentConversation = history.conversations[0];
        setConversationId(recentConversation.id);
        
        // Load conversation messages - this would be implemented in a real app
        // For now, we'll start with an empty history
        setConversationHistory([]);
      }
    } catch (err) {
      console.error('Error loading conversation history:', err);
    }
  };

  const sendMessage = useCallback(async (message: string): Promise<ConversationResponse | null> => {
    if (!personality) {
      setError('No personality loaded');
      return null;
    }

    try {
      setIsTyping(true);
      setError(null);

      // Add user message to history immediately
      const userMessage: ConversationMessage = {
        id: crypto.randomUUID(),
        message,
        sender: 'user',
        timestamp: new Date().toISOString()
      };

      setConversationHistory(prev => [...prev, userMessage]);

      // Generate session ID
      const sessionId = crypto.randomUUID();

      // Call the enhanced conversation handler
      const response = await fetch('/api/enhanced-conversation-handler', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          artworkId,
          userId,
          message,
          conversationId,
          sessionId
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ConversationResponse = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      // Update conversation ID if new
      if (!conversationId && data.conversationId) {
        setConversationId(data.conversationId);
      }

      // Add AI response to history
      const aiMessage: ConversationMessage = {
        id: crypto.randomUUID(),
        message: data.response,
        sender: 'ai',
        timestamp: new Date().toISOString(),
        consistencyScore: data.consistencyScore
      };

      setConversationHistory(prev => [...prev, aiMessage]);
      setConsistencyScore(data.consistencyScore || null);

      return data;

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      setError(errorMessage);
      
      // Add error message to history
      const errorResponseMessage: ConversationMessage = {
        id: crypto.randomUUID(),
        message: personality.personality_data.fallback_responses.api_error,
        sender: 'ai',
        timestamp: new Date().toISOString()
      };
      
      setConversationHistory(prev => [...prev, errorResponseMessage]);
      
      console.error('Error sending message:', err);
      return null;
    } finally {
      setIsTyping(false);
    }
  }, [personality, artworkId, userId, conversationId]);

  return {
    personality,
    loading,
    error,
    conversationId,
    sendMessage,
    conversationHistory,
    isTyping,
    consistencyScore
  };
}