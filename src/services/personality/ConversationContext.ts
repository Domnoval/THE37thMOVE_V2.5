// ConversationContext.ts - Context management and memory system
// Story 2.1: AI Personality System Architecture - Task 2

import { supabase } from '../supabaseClient';

export interface ConversationContext {
  id: string;
  conversation_id: string;
  context_type: 'topic_thread' | 'user_preference' | 'personality_insight' | 'session_state';
  context_data: any;
  relevance_score: number;
  created_at: string;
  expires_at?: string;
}

export interface ConversationMemory {
  shortTerm: ConversationContext[];  // Current conversation thread
  mediumTerm: ConversationContext[]; // Session patterns and preferences
  longTerm: ConversationContext[];   // Cross-session user relationship
  personalityMemory: ConversationContext[]; // Artwork learning and adaptation
}

export class ConversationContextManager {
  private memoryCache = new Map<string, ConversationMemory>();
  private readonly CACHE_TTL = 30 * 60 * 1000; // 30 minutes

  async getConversationMemory(conversationId: string): Promise<ConversationMemory> {
    const cached = this.memoryCache.get(conversationId);
    if (cached) return cached;

    try {
      const { data, error } = await supabase
        .from('conversation_context')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const contexts = data?.map(row => ({
        id: row.id,
        conversation_id: row.conversation_id,
        context_type: row.context_type as ConversationContext['context_type'],
        context_data: row.context_data,
        relevance_score: row.relevance_score,
        created_at: row.created_at,
        expires_at: row.expires_at
      })) || [];

      const memory: ConversationMemory = {
        shortTerm: contexts.filter(c => c.context_type === 'topic_thread'),
        mediumTerm: contexts.filter(c => c.context_type === 'user_preference'),
        longTerm: contexts.filter(c => c.context_type === 'session_state'),
        personalityMemory: contexts.filter(c => c.context_type === 'personality_insight')
      };

      this.memoryCache.set(conversationId, memory);
      setTimeout(() => this.memoryCache.delete(conversationId), this.CACHE_TTL);

      return memory;
    } catch (error) {
      console.error('Error fetching conversation memory:', error);
      return { shortTerm: [], mediumTerm: [], longTerm: [], personalityMemory: [] };
    }
  }

  async addContext(
    conversationId: string,
    contextType: ConversationContext['context_type'],
    contextData: any,
    relevanceScore: number = 1.0,
    expiresAt?: Date
  ): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .from('conversation_context')
        .insert({
          conversation_id: conversationId,
          context_type: contextType,
          context_data: contextData,
          relevance_score: relevanceScore,
          expires_at: expiresAt?.toISOString()
        })
        .select('id')
        .single();

      if (error || !data) return null;

      // Clear cache to force refresh
      this.memoryCache.delete(conversationId);
      return data.id;
    } catch (error) {
      console.error('Error adding context:', error);
      return null;
    }
  }

  async updateContextRelevance(contextId: string, relevanceScore: number): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('conversation_context')
        .update({ relevance_score: relevanceScore })
        .eq('id', contextId);

      return !error;
    } catch (error) {
      console.error('Error updating context relevance:', error);
      return false;
    }
  }

  async getRelevantContext(
    conversationId: string,
    contextTypes: ConversationContext['context_type'][],
    limit: number = 10
  ): Promise<ConversationContext[]> {
    try {
      const { data, error } = await supabase
        .from('conversation_context')
        .select('*')
        .eq('conversation_id', conversationId)
        .in('context_type', contextTypes)
        .gte('relevance_score', 0.5)
        .order('relevance_score', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      return data?.map(row => ({
        id: row.id,
        conversation_id: row.conversation_id,
        context_type: row.context_type,
        context_data: row.context_data,
        relevance_score: row.relevance_score,
        created_at: row.created_at,
        expires_at: row.expires_at
      })) || [];
    } catch (error) {
      console.error('Error fetching relevant context:', error);
      return [];
    }
  }

  async analyzeConversationPatterns(conversationId: string): Promise<{
    topicThreads: string[];
    userInterests: string[];
    conversationStyle: string;
    engagementLevel: number;
  }> {
    const memory = await this.getConversationMemory(conversationId);
    
    // Analyze topic threads
    const topicThreads = memory.shortTerm
      .filter(c => c.context_data.topic)
      .map(c => c.context_data.topic);

    // Extract user interests from preferences
    const userInterests = memory.mediumTerm
      .filter(c => c.context_data.interest)
      .map(c => c.context_data.interest);

    // Determine conversation style from patterns
    const styleIndicators = memory.mediumTerm
      .filter(c => c.context_data.style)
      .map(c => c.context_data.style);
    
    const conversationStyle = styleIndicators.length > 0 
      ? styleIndicators[0] 
      : 'exploratory';

    // Calculate engagement level
    const engagementLevel = memory.shortTerm.length > 0 
      ? memory.shortTerm.reduce((sum, c) => sum + c.relevance_score, 0) / memory.shortTerm.length
      : 0.5;

    return {
      topicThreads: [...new Set(topicThreads)],
      userInterests: [...new Set(userInterests)],
      conversationStyle,
      engagementLevel
    };
  }

  async buildContextPrompt(conversationId: string, maxTokens: number = 500): Promise<string> {
    const relevantContext = await this.getRelevantContext(
      conversationId,
      ['topic_thread', 'user_preference', 'personality_insight'],
      10
    );

    if (relevantContext.length === 0) {
      return "This is the beginning of our conversation.";
    }

    let prompt = "Previous conversation context:\n";
    let tokenCount = 0;

    for (const context of relevantContext) {
      const contextText = this.formatContextForPrompt(context);
      const estimatedTokens = contextText.length / 4; // Rough token estimation
      
      if (tokenCount + estimatedTokens > maxTokens) break;
      
      prompt += contextText + "\n";
      tokenCount += estimatedTokens;
    }

    return prompt.trim();
  }

  private formatContextForPrompt(context: ConversationContext): string {
    switch (context.context_type) {
      case 'topic_thread':
        return `- We discussed: ${context.context_data.summary || context.context_data.topic}`;
      case 'user_preference':
        return `- User prefers: ${context.context_data.preference || context.context_data.interest}`;
      case 'personality_insight':
        return `- Personality note: ${context.context_data.insight || context.context_data.observation}`;
      default:
        return `- ${context.context_data.summary || JSON.stringify(context.context_data)}`;
    }
  }

  async cleanExpiredContext(): Promise<number> {
    try {
      const { data, error } = await supabase
        .from('conversation_context')
        .delete()
        .lt('expires_at', new Date().toISOString())
        .select('id');

      if (error) throw error;
      
      // Clear all caches since contexts may have been deleted
      this.memoryCache.clear();
      
      return data?.length || 0;
    } catch (error) {
      console.error('Error cleaning expired context:', error);
      return 0;
    }
  }

  async getUserConversationHistory(
    userId: string,
    artworkId: string,
    limit: number = 5
  ): Promise<{ 
    conversations: any[]; 
    totalContexts: number; 
    lastInteraction: string | null; 
  }> {
    try {
      const { data: conversations, error: convError } = await supabase
        .from('conversation_history')
        .select('id, created_at, message_count')
        .eq('user_id', userId)
        .eq('artwork_id', artworkId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (convError) throw convError;

      const { count } = await supabase
        .from('conversation_context')
        .select('id', { count: 'exact' })
        .in('conversation_id', conversations?.map(c => c.id) || []);

      return {
        conversations: conversations || [],
        totalContexts: count || 0,
        lastInteraction: conversations?.[0]?.created_at || null
      };
    } catch (error) {
      console.error('Error fetching user conversation history:', error);
      return { conversations: [], totalContexts: 0, lastInteraction: null };
    }
  }
}