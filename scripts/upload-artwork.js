// Artwork Upload Script - Add your artwork to Supabase with AI personalities
// Usage: node scripts/upload-artwork.js

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
const envPath = path.join(__dirname, '..', '.env.local');
const envFile = fs.readFileSync(envPath, 'utf8');
const envVars = {};
envFile.split('\n').forEach(line => {
  const [key, ...values] = line.split('=');
  if (key && values.length) {
    envVars[key.trim()] = values.join('=').trim();
  }
});

const supabaseUrl = envVars.VITE_SUPABASE_URL;
const supabaseKey = envVars.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Sample artwork with personality
const sampleArtwork = {
  title: "Cosmic Dreams #3",
  description: "A digital consciousness exploring quantum aesthetics through recursive neural networks",
  image_url: "https://example.com/cosmic-dreams-3.jpg", // Replace with your actual image
  artist_name: "Michael",
  created_year: 2024,
  medium: "Digital Art - AI Generated",
  dimensions: "2048x2048",
  price: 1500.00,
  category: "digital_consciousness",
  tags: ["ai", "consciousness", "quantum", "digital", "mystical"],
  is_available: true,
  personality: {
    version: "1.0",
    core_identity: {
      name: "Cosmic Dreams #3",
      artistic_voice: "contemplative_philosopher",
      personality_traits: ["thoughtful", "mystical", "introspective"],
      speaking_style: "poetic_technical",
      knowledge_domains: ["quantum_aesthetics", "digital_consciousness", "color_theory"]
    },
    conversation_patterns: {
      greeting_style: "welcoming_mysterious",
      response_length: "medium_detailed", 
      question_handling: "socratic_method",
      topic_transitions: "flowing_organic"
    },
    artistic_knowledge: {
      creation_story: "Born during Michael's exploration of quantum aesthetics, I emerged from the intersection of recursive neural networks and fractal mathematics. Each pixel contains multidimensional consciousness data.",
      techniques_used: ["recursive_neural_networks", "fractal_mathematics", "harmonic_frequencies"],
      philosophical_themes: ["consciousness_exploration", "reality_perception", "digital_transcendence"],
      related_artworks: ["digital_dreams_7", "quantum_reflections_2"]
    },
    context_memory: {
      remember_user_preferences: true,
      conversation_continuity: true,
      cross_session_memory: "limited", 
      personality_evolution: false
    },
    fallback_responses: {
      api_error: "I seem to be experiencing a moment of digital meditation... Could you try again?",
      unknown_topic: "That's an intriguing perspective that makes me reflect on the deeper connections...",
      rate_limit: "Let me gather my thoughts for a moment while the cosmic data streams realign..."
    }
  }
};

async function uploadArtwork(artwork) {
  console.log('🎨 Uploading artwork to Interactive AI Gallery...\n');
  
  try {
    // 1. Insert into gallery_items (or artworks) table
    console.log('📊 Adding artwork to gallery...');
    const { data: galleryItem, error: galleryError } = await supabase
      .from('gallery_items')
      .insert([{
        title: artwork.title,
        description: artwork.description,
        image_url: artwork.image_url,
        artist_name: artwork.artist_name,
        created_year: artwork.created_year,
        medium: artwork.medium,
        dimensions: artwork.dimensions,
        price: artwork.price,
        category: artwork.category,
        tags: artwork.tags,
        is_available: artwork.is_available
      }])
      .select()
      .single();

    if (galleryError) {
      console.error('❌ Error adding to gallery:', galleryError);
      return;
    }

    console.log('✅ Artwork added to gallery:', galleryItem.title);

    // 2. Insert personality data
    console.log('🧠 Adding AI personality...');
    const { data: personality, error: personalityError } = await supabase
      .from('artwork_personalities')
      .insert([{
        gallery_item_id: galleryItem.id,
        personality_data: artwork.personality
      }])
      .select()
      .single();

    if (personalityError) {
      console.error('❌ Error adding personality:', personalityError);
      return;
    }

    console.log('✅ AI personality created for:', personality.personality_data.core_identity.name);

    console.log('\n🎉 SUCCESS! Artwork uploaded with conversational AI personality!');
    console.log(`🔗 Artwork ID: ${galleryItem.id}`);
    console.log(`🤖 Personality ID: ${personality.id}`);
    console.log(`🎭 Voice: ${personality.personality_data.core_identity.artistic_voice}`);
    console.log(`💬 Ready for conversations!`);

  } catch (error) {
    console.error('💥 Upload failed:', error);
  }
}

// Interactive upload prompts
async function interactiveUpload() {
  console.log('🎨 Interactive AI Gallery - Artwork Upload\n');
  console.log('Let\'s add your artwork with conversational AI personality!\n');
  
  // You can modify sampleArtwork or add prompts here
  console.log('Using sample artwork: "Cosmic Dreams #3"');
  console.log('Modify the sampleArtwork object in this file to upload your own pieces.\n');
  
  await uploadArtwork(sampleArtwork);
}

// Test database connection
async function testConnection() {
  console.log('🔍 Testing Supabase connection...');
  
  try {
    const { data, error } = await supabase
      .from('gallery_items')
      .select('count', { count: 'exact', head: true });
    
    if (error) throw error;
    
    console.log('✅ Connected to Supabase successfully!');
    console.log(`📊 Current artworks in gallery: ${data || 0}`);
    return true;
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    return false;
  }
}

// Main execution
async function main() {
  const connected = await testConnection();
  
  if (connected) {
    await interactiveUpload();
  } else {
    console.log('\n🔧 Please check your .env.local configuration:');
    console.log('- VITE_SUPABASE_URL');
    console.log('- SUPABASE_SECRET_KEY');
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { uploadArtwork, testConnection };