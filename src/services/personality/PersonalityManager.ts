// PersonalityManager.ts - Core personality CRUD operations
// Story 2.1: AI Personality System Architecture - Task 1.3

import { supabase } from '../supabaseClient';

export interface PersonalityProfile {
  version: string;
  core_identity: {
    name: string;
    artistic_voice: string;
    personality_traits: string[];
    speaking_style: string;
    knowledge_domains: string[];
  };
  conversation_patterns: {
    greeting_style: string;
    response_length: string;
    question_handling: string;
    topic_transitions: string;
  };
  artistic_knowledge: {
    creation_story: string;
    techniques_used: string[];
    philosophical_themes: string[];
    related_artworks: string[];
  };
  context_memory: {
    remember_user_preferences: boolean;
    conversation_continuity: boolean;
    cross_session_memory: string;
    personality_evolution: boolean;
  };
  fallback_responses: {
    api_error: string;
    unknown_topic: string;
    rate_limit: string;
  };
}

export interface ArtworkPersonality {
  id: string;
  artwork_id: string;
  personality_data: PersonalityProfile;
  personality_version: string;
  last_trained_at: string;
  training_iterations: number;
  is_active: boolean;
}

export class PersonalityManager {
  private cache = new Map<string, ArtworkPersonality>();
  private cacheExpiry = new Map<string, number>();
  private readonly CACHE_TTL = 60 * 60 * 1000; // 1 hour

  async getPersonality(artworkId: string): Promise<ArtworkPersonality | null> {
    // Check cache first
    const cached = this.getCached(artworkId);
    if (cached) return cached;

    try {
      const { data, error } = await supabase
        .from('artwork_personalities')
        .select('*')
        .eq('artwork_id', artworkId)
        .eq('is_active', true)
        .single();

      if (error || !data) return null;

      const personality: ArtworkPersonality = {
        id: data.id,
        artwork_id: data.artwork_id,
        personality_data: data.personality_data as PersonalityProfile,
        personality_version: data.personality_version,
        last_trained_at: data.last_trained_at,
        training_iterations: data.training_iterations,
        is_active: data.is_active
      };

      this.setCached(artworkId, personality);
      return personality;
    } catch (error) {
      console.error('Error fetching personality:', error);
      return null;
    }
  }

  async updatePersonality(
    artworkId: string, 
    personalityData: Partial<PersonalityProfile>,
    version?: string
  ): Promise<boolean> {
    try {
      const currentPersonality = await this.getPersonality(artworkId);
      if (!currentPersonality) return false;

      const updatedData = {
        ...currentPersonality.personality_data,
        ...personalityData,
        version: version || currentPersonality.personality_version
      };

      const { error } = await supabase
        .from('artwork_personalities')
        .update({
          personality_data: updatedData,
          personality_version: version || currentPersonality.personality_version,
          last_trained_at: new Date().toISOString(),
          training_iterations: currentPersonality.training_iterations + 1
        })
        .eq('artwork_id', artworkId);

      if (error) throw error;

      // Clear cache to force refresh
      this.clearCached(artworkId);
      return true;
    } catch (error) {
      console.error('Error updating personality:', error);
      return false;
    }
  }

  async createPersonality(
    artworkId: string, 
    personalityData: PersonalityProfile
  ): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .from('artwork_personalities')
        .insert({
          artwork_id: artworkId,
          personality_data: personalityData,
          personality_version: personalityData.version,
          is_active: true
        })
        .select('id')
        .single();

      if (error || !data) return null;

      return data.id;
    } catch (error) {
      console.error('Error creating personality:', error);
      return null;
    }
  }

  async validatePersonality(personalityData: any): Promise<{
    isValid: boolean;
    errors: string[];
  }> {
    const errors: string[] = [];

    if (!personalityData.version) {
      errors.push('Missing version field');
    }

    if (!personalityData.core_identity) {
      errors.push('Missing core_identity section');
    } else {
      const required = ['name', 'artistic_voice', 'personality_traits', 'speaking_style'];
      for (const field of required) {
        if (!personalityData.core_identity[field]) {
          errors.push(`Missing core_identity.${field}`);
        }
      }
    }

    if (!personalityData.conversation_patterns) {
      errors.push('Missing conversation_patterns section');
    }

    if (!personalityData.artistic_knowledge) {
      errors.push('Missing artistic_knowledge section');
    }

    if (!personalityData.fallback_responses) {
      errors.push('Missing fallback_responses section');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  async logTraining(
    artworkId: string,
    versionFrom: string,
    versionTo: string,
    trainingData: any,
    performanceMetrics: any,
    trainedBy?: string
  ): Promise<void> {
    try {
      await supabase
        .from('personality_training_log')
        .insert({
          artwork_id: artworkId,
          version_from: versionFrom,
          version_to: versionTo,
          training_data: trainingData,
          performance_metrics: performanceMetrics,
          trained_by: trainedBy
        });
    } catch (error) {
      console.error('Error logging training:', error);
    }
  }

  private getCached(artworkId: string): ArtworkPersonality | null {
    const expiry = this.cacheExpiry.get(artworkId);
    if (!expiry || Date.now() > expiry) {
      this.clearCached(artworkId);
      return null;
    }
    return this.cache.get(artworkId) || null;
  }

  private setCached(artworkId: string, personality: ArtworkPersonality): void {
    this.cache.set(artworkId, personality);
    this.cacheExpiry.set(artworkId, Date.now() + this.CACHE_TTL);
  }

  private clearCached(artworkId: string): void {
    this.cache.delete(artworkId);
    this.cacheExpiry.delete(artworkId);
  }

  clearAllCache(): void {
    this.cache.clear();
    this.cacheExpiry.clear();
  }
}