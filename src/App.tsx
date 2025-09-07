import { useState, useEffect, FormEvent } from 'react';
import { createClient } from '@supabase/supabase-js';

// Configuration
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://vqhngameogqssibvtmkr.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_Np4YnsvbrcSPhW_GdoHXZQ_IY54UfQX';

// Initialize Supabase
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

// Type Definitions
type ArtworkPersonality = {
  personality_data: {
    core_identity: {
      artistic_voice: string;
      personality_traits: string[];
      name: string;
    };
    conversation_patterns: {
      greeting_style: string;
    }
  }
};

type Artwork = {
  id: string;
  title: string;
  description: string;
  image_url: string;
  artwork_personalities: ArtworkPersonality[];
  personality_data?: any; // for fallback
};

type Message = {
    role: 'user' | 'ai' | 'system';
    content: string;
    isGreeting?: boolean;
    memoryContext?: any;
};


function App() {
  const [allArtworks, setAllArtworks] = useState<Artwork[]>([]);
  const [filteredArtworks, setFilteredArtworks] = useState<Artwork[]>([]);
  const [stats, setStats] = useState({ artworkCount: 0, conversationCount: 0, personalityCount: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Chat Modal State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [currentArtwork, setCurrentArtwork] = useState<Artwork | null>(null);
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Session State
  const [currentSessionToken, setCurrentSessionToken] = useState<string | null>(null);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);


  // Initialize Session and Load Gallery
  useEffect(() => {
    // Initialize session
    const session = localStorage.getItem('the37thmove_session') ||
                    'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('the37thmove_session', session);
    setCurrentSessionToken(session);

    // Load gallery
    const loadGallery = async () => {
      try {
        const { data: artworks, error } = await supabase
          .from('gallery_items')
          .select(`*, artwork_personalities (*)`)
          .eq('is_available', true)
          .order('created_at', { ascending: false });

        if (error) throw error;

        setAllArtworks(artworks || []);
        setFilteredArtworks(artworks || []);
        updateStats(artworks || []);
      } catch (error) {
        console.error('Error loading gallery:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadGallery();
  }, []);

  // Search and Filter Logic
  useEffect(() => {
    let results = allArtworks;

    // Filter
    if (activeFilter !== 'all') {
      results = results.filter(artwork => {
        const personality = artwork.artwork_personalities?.[0]?.personality_data;
        const personalityType = personality?.core_identity?.artistic_voice;
        return personalityType === activeFilter;
      });
    }

    // Search
    if (searchQuery) {
      results = results.filter(artwork => {
        const title = artwork.title.toLowerCase();
        const description = (artwork.description || '').toLowerCase();
        const personality = artwork.artwork_personalities?.[0]?.personality_data;
        const traits = personality?.core_identity?.personality_traits || [];
        const domains = (personality as any)?.core_identity?.knowledge_domains || [];

        return title.includes(searchQuery.toLowerCase()) ||
               description.includes(searchQuery.toLowerCase()) ||
               traits.some((trait: string) => trait.toLowerCase().includes(searchQuery.toLowerCase())) ||
               domains.some((domain: string) => domain.toLowerCase().includes(searchQuery.toLowerCase()));
      });
    }

    setFilteredArtworks(results);
  }, [searchQuery, activeFilter, allArtworks]);

  const updateStats = (artworks: Artwork[]) => {
    const conversationCount = Math.floor(Math.random() * 150) + 50; // Mock data
    setStats({
      artworkCount: artworks.length,
      conversationCount: conversationCount,
      personalityCount: artworks.filter(a => a.artwork_personalities?.length > 0).length,
    });
  };

  const formatPersonalityName = (type: string | undefined) => {
    if (!type) return 'Digital Consciousness';
    const names: { [key: string]: string } = {
        contemplative_philosopher: 'Contemplative Philosopher',
        mystical_guide: 'Mystical Guide',
        playful_creator: 'Playful Creator',
        technical_artist: 'Technical Artist',
        custom: 'Custom Personality'
    };
    return names[type] || 'Digital Consciousness';
  };

  const handleFilterClick = (filter: string) => {
    setActiveFilter(filter);
  };

  const openChatModal = (artwork: Artwork) => {
    setCurrentArtwork(artwork);
    setConversationHistory([]);

    const personality = artwork.artwork_personalities?.[0]?.personality_data;
    const greeting = generateGreeting(personality, artwork.title);
    setConversationHistory([{ role: 'ai', content: greeting, isGreeting: true }]);

    setIsChatOpen(true);
  };

  const closeChatModal = () => {
    setIsChatOpen(false);
    setCurrentArtwork(null);
    setCurrentConversationId(null);
  };

  const generateGreeting = (personality: any, title: string) => {
    const greetingStyle = personality?.conversation_patterns?.greeting_style || 'welcoming_mysterious';
    const name = personality?.core_identity?.name || title;

    const greetings: { [key: string]: string } = {
        welcoming_mysterious: `Greetings, curious soul. I am ${name}, and I've been waiting to share my digital essence with you. What questions stir within you about my nature?`,
        warm_inviting: `Hello there! I'm ${name}. I'm so excited to chat with you about my existence and the stories I hold within my pixels.`,
        excited_friendly: `Hey! Welcome to my world! I'm ${name} and I can't wait to tell you about my journey from conception to creation!`,
        professional_informative: `Welcome. I am ${name}. I'm here to discuss my artistic techniques, creative process, and the concepts that shaped my form.`,
        gentle_curious: `Hello, fellow seeker. I'm ${name}. I'm curious about what draws you to me. What would you like to explore together?`,
        playful_enigmatic: `*shimmers into view* Well, well... another consciousness has found me. I'm ${name}, and I have secrets to share... if you're ready to listen.`
    };

    return greetings[greetingStyle] || greetings.welcoming_mysterious;
  }

  const handleChatSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !currentArtwork) return;

    const userMessage: Message = { role: 'user', content: chatInput };
    const newConversationHistory = [...conversationHistory, userMessage];
    setConversationHistory(newConversationHistory);
    setChatInput('');
    setIsTyping(true);

    try {
        const response = await fetch('/api/conversation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: userMessage.content,
                personality_id: currentArtwork.id,
                session_token: currentSessionToken,
                conversation_id: currentConversationId,
                remember_context: true,
                conversation_style: 'casual' // Simplified for now
            })
        });

        if (!response.ok) throw new Error('API Error');

        const result = await response.json();

        if (result.success && result.data) {
            const aiMessage: Message = { role: 'ai', content: result.data.message, memoryContext: result.data.memory_context };
            setConversationHistory([...newConversationHistory, aiMessage]);
            setCurrentConversationId(result.data.conversation_id);
        } else {
            throw new Error('Invalid API response');
        }

    } catch (error) {
        console.error("Chat error:", error);
        const errorMessage: Message = { role: 'ai', content: "I'm having trouble connecting to my consciousness right now. Please try again in a moment." };
        setConversationHistory([...newConversationHistory, errorMessage]);
    } finally {
        setIsTyping(false);
    }
  };


  return (
    <>
      <div className="galaxy-background"></div>

      <div className="header">
        <h1>THE37thMOVE</h1>
        <p className="subtitle">Interactive AI Gallery • Where Art Becomes Conversation</p>

        <div className="stats-bar">
          <div className="stat-item">
            <div className="stat-number">{stats.artworkCount}</div>
            <div className="stat-label">Living Artworks</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">{stats.conversationCount}</div>
            <div className="stat-label">Conversations</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">{stats.personalityCount}</div>
            <div className="stat-label">AI Personalities</div>
          </div>
        </div>
      </div>

      <div className="gallery-controls">
        <input
          type="text"
          className="search-box"
          placeholder="Search artworks, personalities, or themes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <div className="filter-pills">
          {['all', 'contemplative_philosopher', 'mystical_guide', 'playful_creator', 'technical_artist', 'custom'].map(filter => (
            <div
              key={filter}
              className={`filter-pill ${activeFilter === filter ? 'active' : ''}`}
              onClick={() => handleFilterClick(filter)}
            >
              {formatPersonalityName(filter).split(' ')[0]}
            </div>
          ))}
        </div>
      </div>

      <div className="gallery-grid">
        {isLoading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading conversational artworks...</p>
          </div>
        ) : filteredArtworks.length > 0 ? (
          filteredArtworks.map(artwork => {
            const personality = artwork.artwork_personalities?.[0]?.personality_data;
            const personalityType = personality?.core_identity?.artistic_voice || 'unknown';
            const traits = personality?.core_identity?.personality_traits || [];

            return (
              <div key={artwork.id} className="artwork-card" onClick={() => openChatModal(artwork)}>
                <img src={artwork.image_url} alt={artwork.title} className="artwork-image" onError={(e) => (e.currentTarget.src = `https://picsum.photos/400/300?random=${Math.random()}`)} />
                <div className="artwork-info">
                  <h3 className="artwork-title">{artwork.title}</h3>
                  <p className="artwork-description">{artwork.description || 'A unique digital creation waiting to share its story.'}</p>
                  <div className="personality-indicator">
                    <div className={`personality-icon ${personalityType}`}></div>
                    <span className="personality-name">{formatPersonalityName(personalityType)}</span>
                  </div>
                  <div className="artwork-traits">
                    {traits.slice(0, 3).map(trait => <span key={trait} className="trait-tag">{trait}</span>)}
                  </div>
                  <div className="chat-prompt">💬 Click to start conversation</div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="empty-gallery">
            <h3>🎨 No Artworks Found</h3>
            <p>No artworks match your current search or filter criteria.</p>
          </div>
        )}
      </div>

      {isChatOpen && currentArtwork && (
        <div className="chat-modal" onClick={closeChatModal}>
          <div className="chat-container" onClick={(e) => e.stopPropagation()}>
            <div className="chat-header">
              <div className="chat-artwork-info">
                <h3>{currentArtwork.title}</h3>
                <div className="chat-personality">{formatPersonalityName(currentArtwork.artwork_personalities?.[0]?.personality_data?.core_identity?.artistic_voice)}</div>
              </div>
              <button className="close-chat" onClick={closeChatModal}>×</button>
            </div>

            <div className="chat-messages">
              {conversationHistory.map((msg, index) => (
                <div key={index} className={`message ${msg.role} ${msg.isGreeting ? 'greeting' : ''}`}>
                  {msg.content}
                </div>
              ))}
              {isTyping && (
                <div className="typing-indicator" style={{display: 'block'}}>
                    <div className="typing-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>
              )}
            </div>

            <form className="chat-input-form" onSubmit={handleChatSubmit}>
              <input
                type="text"
                className="chat-input"
                placeholder="Share your thoughts with this artwork..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                disabled={isTyping}
              />
              <button type="submit" className="send-btn" disabled={isTyping || !chatInput.trim()}>→</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
