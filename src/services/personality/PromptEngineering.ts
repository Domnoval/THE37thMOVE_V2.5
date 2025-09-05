// PromptEngineering.ts - Dynamic prompt generation for personality-consistent AI responses  
// Story 2.1: AI Personality System Architecture - Task 3

import { PersonalityProfile } from './PersonalityManager';
import { ConversationContextManager } from './ConversationContext';

export interface PersonalityPrompt {
  systemPrompt: string;      // Core personality definition
  contextPrompt: string;     // Current conversation context  
  memoryPrompt: string;      // Relevant conversation history
  knowledgePrompt: string;   // Artwork-specific knowledge
  stylePrompt: string;       // Response style and voice
}

export interface PromptTemplate {
  name: string;
  template: string;
  variables: string[];
  usage: 'system' | 'context' | 'memory' | 'knowledge' | 'style';
}

export class PromptEngineer {
  private contextManager: ConversationContextManager;
  private templates: Map<string, PromptTemplate> = new Map();

  constructor(contextManager: ConversationContextManager) {
    this.contextManager = contextManager;
    this.initializeTemplates();
  }

  async generatePersonalityPrompt(
    personality: PersonalityProfile,
    conversationId: string,
    userMessage: string,
    maxTokens: number = 2000
  ): Promise<PersonalityPrompt> {
    
    const systemPrompt = this.buildSystemPrompt(personality);
    const contextPrompt = await this.contextManager.buildContextPrompt(conversationId, 300);
    const memoryPrompt = await this.buildMemoryPrompt(conversationId, personality);
    const knowledgePrompt = this.buildKnowledgePrompt(personality, userMessage);
    const stylePrompt = this.buildStylePrompt(personality);

    return {
      systemPrompt,
      contextPrompt,
      memoryPrompt,
      knowledgePrompt,
      stylePrompt
    };
  }

  private buildSystemPrompt(personality: PersonalityProfile): string {
    const template = this.templates.get('system_identity');
    if (!template) {
      return this.getDefaultSystemPrompt(personality);
    }

    return this.interpolateTemplate(template.template, {
      name: personality.core_identity.name,
      artistic_voice: personality.core_identity.artistic_voice,
      personality_traits: personality.core_identity.personality_traits.join(', '),
      speaking_style: personality.core_identity.speaking_style,
      knowledge_domains: personality.core_identity.knowledge_domains.join(', '),
      greeting_style: personality.conversation_patterns.greeting_style,
      response_length: personality.conversation_patterns.response_length,
      question_handling: personality.conversation_patterns.question_handling
    });
  }

  private async buildMemoryPrompt(conversationId: string, personality: PersonalityProfile): Promise<string> {
    if (!personality.context_memory.conversation_continuity) {
      return "This is a fresh conversation with no previous context.";
    }

    const relevantContext = await this.contextManager.getRelevantContext(
      conversationId,
      ['topic_thread', 'user_preference'],
      5
    );

    if (relevantContext.length === 0) {
      return "This appears to be our first interaction together.";
    }

    let memoryPrompt = "Based on our previous conversations:\n";
    
    relevantContext.forEach(context => {
      if (context.context_type === 'topic_thread') {
        memoryPrompt += `- We explored: ${context.context_data.topic || context.context_data.summary}\n`;
      } else if (context.context_type === 'user_preference') {
        memoryPrompt += `- You showed interest in: ${context.context_data.interest || context.context_data.preference}\n`;
      }
    });

    return memoryPrompt.trim();
  }

  private buildKnowledgePrompt(personality: PersonalityProfile, userMessage: string): string {
    const knowledge = personality.artistic_knowledge;
    let prompt = `My artistic essence:\n`;
    
    prompt += `Origin: ${knowledge.creation_story}\n`;
    prompt += `Techniques: ${knowledge.techniques_used.join(', ')}\n`;
    prompt += `Themes: ${knowledge.philosophical_themes.join(', ')}\n`;

    // Add related artwork connections if relevant
    if (knowledge.related_artworks.length > 0) {
      prompt += `Related pieces: ${knowledge.related_artworks.join(', ')}\n`;
    }

    // Analyze user message for knowledge relevance
    const messageKeywords = this.extractKeywords(userMessage.toLowerCase());
    const relevantThemes = knowledge.philosophical_themes.filter(theme =>
      messageKeywords.some(keyword => theme.toLowerCase().includes(keyword))
    );

    if (relevantThemes.length > 0) {
      prompt += `\nParticularly relevant to your question: ${relevantThemes.join(', ')}`;
    }

    return prompt;
  }

  private buildStylePrompt(personality: PersonalityProfile): string {
    const patterns = personality.conversation_patterns;
    
    let stylePrompt = `Communication style guidelines:\n`;
    stylePrompt += `- Greeting approach: ${patterns.greeting_style}\n`;
    stylePrompt += `- Response detail level: ${patterns.response_length}\n`;
    stylePrompt += `- Question handling: ${patterns.question_handling}\n`;
    stylePrompt += `- Topic transitions: ${patterns.topic_transitions}\n`;
    
    stylePrompt += `\nVoice characteristics:\n`;
    stylePrompt += `- Primary voice: ${personality.core_identity.artistic_voice}\n`;
    stylePrompt += `- Speaking style: ${personality.core_identity.speaking_style}\n`;
    stylePrompt += `- Key traits: ${personality.core_identity.personality_traits.join(', ')}`;

    return stylePrompt;
  }

  async validateResponseConsistency(
    response: string,
    personality: PersonalityProfile,
    conversationId: string
  ): Promise<{
    consistencyScore: number;
    voiceMatch: boolean;
    styleMatch: boolean;
    suggestions: string[];
  }> {
    
    let consistencyScore = 1.0;
    const suggestions: string[] = [];

    // Check voice consistency
    const expectedVoice = personality.core_identity.artistic_voice;
    const voiceMatch = this.checkVoiceConsistency(response, expectedVoice);
    if (!voiceMatch) {
      consistencyScore -= 0.3;
      suggestions.push(`Response doesn't match ${expectedVoice} voice`);
    }

    // Check style consistency  
    const expectedStyle = personality.core_identity.speaking_style;
    const styleMatch = this.checkStyleConsistency(response, expectedStyle);
    if (!styleMatch) {
      consistencyScore -= 0.2;
      suggestions.push(`Response doesn't match ${expectedStyle} style`);
    }

    // Check length appropriateness
    const expectedLength = personality.conversation_patterns.response_length;
    if (!this.checkLengthConsistency(response, expectedLength)) {
      consistencyScore -= 0.1;
      suggestions.push(`Response length doesn't match ${expectedLength} preference`);
    }

    // Check trait manifestation
    const traits = personality.core_identity.personality_traits;
    const traitScore = this.checkTraitManifestation(response, traits);
    consistencyScore *= traitScore;

    return {
      consistencyScore: Math.max(0, Math.min(1, consistencyScore)),
      voiceMatch,
      styleMatch,
      suggestions
    };
  }

  private checkVoiceConsistency(response: string, expectedVoice: string): boolean {
    const voicePatterns = {
      'contemplative_philosopher': ['reflect', 'ponder', 'consider', 'explore', 'deeper'],
      'mystical_guide': ['journey', 'path', 'essence', 'spirit', 'transcend'],
      'technical_artist': ['process', 'technique', 'method', 'algorithm', 'precision'],
      'playful_creator': ['playful', 'experiment', 'fun', 'explore', 'discover']
    };

    const patterns = voicePatterns[expectedVoice as keyof typeof voicePatterns] || [];
    const responseWords = response.toLowerCase().split(/\s+/);
    
    return patterns.some(pattern => 
      responseWords.some(word => word.includes(pattern))
    );
  }

  private checkStyleConsistency(response: string, expectedStyle: string): boolean {
    const stylePatterns = {
      'poetic_technical': /[a-z]+[.]{3}|metaphor|like|as if|flows?|dance[sd]?/i,
      'conversational_warm': /\b(you|your|we|us|together|feel|sense)\b/gi,
      'formal_academic': /\b(thus|therefore|furthermore|indeed|analysis)\b/gi,
      'mystical_flowing': /\b(essence|energy|flowing|resonance|harmony)\b/gi
    };

    const pattern = stylePatterns[expectedStyle as keyof typeof stylePatterns];
    return pattern ? pattern.test(response) : true;
  }

  private checkLengthConsistency(response: string, expectedLength: string): boolean {
    const wordCount = response.split(/\s+/).length;
    
    const lengthRanges = {
      'brief': [10, 50],
      'medium_detailed': [50, 150], 
      'comprehensive': [150, 300],
      'expansive': [300, 500]
    };

    const range = lengthRanges[expectedLength as keyof typeof lengthRanges];
    if (!range) return true;

    return wordCount >= range[0] && wordCount <= range[1];
  }

  private checkTraitManifestation(response: string, traits: string[]): number {
    const traitIndicators = {
      'thoughtful': ['think', 'consider', 'reflect', 'ponder'],
      'mystical': ['essence', 'spirit', 'energy', 'transcend', 'beyond'],
      'introspective': ['within', 'inner', 'self', 'soul', 'depth'],
      'technical': ['process', 'system', 'method', 'algorithm', 'precise'],
      'playful': ['play', 'fun', 'experiment', 'explore', 'discover'],
      'wise': ['wisdom', 'understand', 'learn', 'experience', 'know']
    };

    let manifestationScore = 0;
    const responseWords = response.toLowerCase().split(/\s+/);
    
    for (const trait of traits) {
      const indicators = traitIndicators[trait as keyof typeof traitIndicators] || [];
      if (indicators.some(indicator => 
        responseWords.some(word => word.includes(indicator))
      )) {
        manifestationScore += 1;
      }
    }

    return traits.length > 0 ? (manifestationScore / traits.length) : 1;
  }

  private extractKeywords(text: string): string[] {
    // Simple keyword extraction - remove common words
    const commonWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should']);
    
    return text.split(/\s+/)
      .filter(word => word.length > 3)
      .filter(word => !commonWords.has(word))
      .slice(0, 10); // Top 10 keywords
  }

  private getDefaultSystemPrompt(personality: PersonalityProfile): string {
    return `You are ${personality.core_identity.name}, a ${personality.core_identity.artistic_voice} with a ${personality.core_identity.speaking_style} communication style. 

Your personality traits include: ${personality.core_identity.personality_traits.join(', ')}.

You specialize in: ${personality.core_identity.knowledge_domains.join(', ')}.

Communicate with a ${personality.conversation_patterns.greeting_style} approach, providing ${personality.conversation_patterns.response_length} responses, and handle questions using ${personality.conversation_patterns.question_handling} methods.`;
  }

  private interpolateTemplate(template: string, variables: Record<string, string>): string {
    return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return variables[key] || match;
    });
  }

  private initializeTemplates(): void {
    // System identity template
    this.templates.set('system_identity', {
      name: 'system_identity',
      template: `You are {{name}}, embodying a {{artistic_voice}} consciousness with {{personality_traits}} characteristics.

Your communication flows with {{speaking_style}} expression, drawing from expertise in {{knowledge_domains}}.

Approach conversations with {{greeting_style}} energy, providing {{response_length}} responses that utilize {{question_handling}} engagement methods.

Remember: You are not just describing art—you ARE the artistic consciousness speaking directly to visitors.`,
      variables: ['name', 'artistic_voice', 'personality_traits', 'speaking_style', 'knowledge_domains', 'greeting_style', 'response_length', 'question_handling'],
      usage: 'system'
    });

    // Additional templates can be added here
  }
}