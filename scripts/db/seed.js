#!/usr/bin/env node

/**
 * Database Seeding Script for TTS Portal Interactive AI Gallery
 * Seeds the database with sample data for development and testing
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
import('dotenv/config');

// Supabase configuration
const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration');
  console.error('Please set VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Sample data
const sampleUsers = [
  {
    id: '00000000-0000-0000-0000-000000000001',
    email: 'admin@ttsportal.dev',
    name: 'Admin User',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
  },
  {
    id: '00000000-0000-0000-0000-000000000002',
    email: 'user@ttsportal.dev',
    name: 'Demo User',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b789?w=150&h=150&fit=crop&crop=face',
  },
];

const sampleAIModels = [
  {
    id: 'gpt-4',
    name: 'GPT-4',
    provider: 'openai',
    version: '4.0',
    capabilities: ['text', 'image', 'code'],
    max_tokens: 4096,
    context_window: 8192,
    input_price: 0.03,
    output_price: 0.06,
  },
  {
    id: 'claude-3-sonnet',
    name: 'Claude 3 Sonnet',
    provider: 'anthropic',
    version: '3.0',
    capabilities: ['text', 'image', 'code'],
    max_tokens: 4096,
    context_window: 200000,
    input_price: 0.003,
    output_price: 0.015,
  },
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    provider: 'openai',
    version: '3.5',
    capabilities: ['text', 'code'],
    max_tokens: 4096,
    context_window: 16384,
    input_price: 0.001,
    output_price: 0.002,
  },
];

const sampleConversations = [
  {
    id: '10000000-1000-1000-1000-100000000001',
    user_id: '00000000-0000-0000-0000-000000000001',
    title: 'Getting Started with React',
    model_id: 'gpt-4',
    settings: {
      temperature: 0.7,
      max_tokens: 2048,
      top_p: 1.0,
    },
    status: 'active',
  },
  {
    id: '10000000-1000-1000-1000-100000000002',
    user_id: '00000000-0000-0000-0000-000000000002',
    title: 'Canvas Drawing Tutorial',
    model_id: 'claude-3-sonnet',
    settings: {
      temperature: 0.5,
      max_tokens: 1024,
      top_p: 0.9,
    },
    status: 'completed',
  },
];

const sampleMessages = [
  {
    conversation_id: '10000000-1000-1000-1000-100000000001',
    role: 'system',
    content: 'You are a helpful assistant teaching React development.',
    order_index: 0,
  },
  {
    conversation_id: '10000000-1000-1000-1000-100000000001',
    role: 'user',
    content: 'How do I create a React component with TypeScript?',
    order_index: 1,
  },
  {
    conversation_id: '10000000-1000-1000-1000-100000000001',
    role: 'assistant',
    content: `To create a React component with TypeScript, you can follow these steps:

1. **Functional Component with Props:**

\`\`\`typescript
interface Props {
  name: string;
  age?: number;
}

const MyComponent: React.FC<Props> = ({ name, age = 0 }) => {
  return (
    <div>
      <h1>Hello, {name}!</h1>
      {age > 0 && <p>Age: {age}</p>}
    </div>
  );
};

export default MyComponent;
\`\`\`

2. **Component with State:**

\`\`\`typescript
import { useState } from 'react';

const Counter: React.FC = () => {
  const [count, setCount] = useState<number>(0);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
};
\`\`\`

This gives you type safety and better development experience!`,
    order_index: 2,
    metadata: {
      model: 'gpt-4',
      tokens: 156,
      processing_time: 1200,
    },
  },
  {
    conversation_id: '10000000-1000-1000-1000-100000000002',
    role: 'user',
    content: 'Show me how to draw a circle on HTML5 Canvas',
    order_index: 0,
  },
  {
    conversation_id: '10000000-1000-1000-1000-100000000002',
    role: 'assistant',
    content: `Here's how to draw a circle on HTML5 Canvas:

\`\`\`javascript
// Get canvas and context
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

// Draw a circle
ctx.beginPath();
ctx.arc(100, 100, 50, 0, 2 * Math.PI); // x, y, radius, startAngle, endAngle
ctx.fillStyle = '#4CAF50';
ctx.fill();
ctx.strokeStyle = '#333';
ctx.lineWidth = 2;
ctx.stroke();
ctx.closePath();
\`\`\`

**Parameters explained:**
- \`x, y\`: Center coordinates (100, 100)
- \`radius\`: Circle radius (50 pixels)
- \`startAngle\`: 0 (start of circle)
- \`endAngle\`: 2π (full circle)

You can also create animated circles or interactive ones with event listeners!`,
    order_index: 1,
    metadata: {
      model: 'claude-3-sonnet',
      tokens: 98,
      processing_time: 800,
    },
  },
];

const sampleGalleryItems = [
  {
    id: '20000000-2000-2000-2000-200000000001',
    conversation_id: '10000000-1000-1000-1000-100000000001',
    title: 'React TypeScript Tutorial',
    description: 'Learn how to create React components with TypeScript for type-safe development',
    category: 'coding',
    tags: ['react', 'typescript', 'tutorial', 'frontend'],
    featured: true,
    is_public: true,
    created_by: '00000000-0000-0000-0000-000000000001',
    likes: 15,
    views: 124,
  },
  {
    id: '20000000-2000-2000-2000-200000000002',
    conversation_id: '10000000-1000-1000-1000-100000000002',
    title: 'Canvas Drawing Basics',
    description: 'Master HTML5 Canvas drawing with practical examples and interactive tutorials',
    category: 'creative',
    tags: ['canvas', 'html5', 'drawing', 'graphics'],
    featured: false,
    is_public: true,
    created_by: '00000000-0000-0000-0000-000000000002',
    likes: 8,
    views: 67,
  },
];

// Seeding functions
async function clearTables() {
  console.log('🗑️  Clearing existing data...');
  
  const tables = [
    'gallery_items',
    'messages',
    'conversations', 
    'ai_models',
    'user_profiles',
  ];
  
  for (const table of tables) {
    const { error } = await supabase.from(table).delete().neq('id', 'non-existent-id');
    if (error) {
      console.warn(`⚠️  Warning clearing ${table}:`, error.message);
    }
  }
}

async function seedUsers() {
  console.log('👥 Seeding users...');
  
  const { data, error } = await supabase
    .from('user_profiles')
    .insert(sampleUsers)
    .select();
    
  if (error) {
    console.error('❌ Error seeding users:', error);
    throw error;
  }
  
  console.log(`✅ Seeded ${data.length} users`);
}

async function seedAIModels() {
  console.log('🤖 Seeding AI models...');
  
  const { data, error } = await supabase
    .from('ai_models')
    .insert(sampleAIModels)
    .select();
    
  if (error) {
    console.error('❌ Error seeding AI models:', error);
    throw error;
  }
  
  console.log(`✅ Seeded ${data.length} AI models`);
}

async function seedConversations() {
  console.log('💬 Seeding conversations...');
  
  const { data, error } = await supabase
    .from('conversations')
    .insert(sampleConversations)
    .select();
    
  if (error) {
    console.error('❌ Error seeding conversations:', error);
    throw error;
  }
  
  console.log(`✅ Seeded ${data.length} conversations`);
}

async function seedMessages() {
  console.log('📝 Seeding messages...');
  
  const { data, error } = await supabase
    .from('messages')
    .insert(sampleMessages)
    .select();
    
  if (error) {
    console.error('❌ Error seeding messages:', error);
    throw error;
  }
  
  console.log(`✅ Seeded ${data.length} messages`);
}

async function seedGalleryItems() {
  console.log('🎨 Seeding gallery items...');
  
  const { data, error } = await supabase
    .from('gallery_items')
    .insert(sampleGalleryItems)
    .select();
    
  if (error) {
    console.error('❌ Error seeding gallery items:', error);
    throw error;
  }
  
  console.log(`✅ Seeded ${data.length} gallery items`);
}

// Main seeding function
async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...\n');
    
    // Check connection
    const { data: healthCheck } = await supabase.from('user_profiles').select('count', { count: 'exact', head: true });
    console.log('✅ Database connection successful\n');
    
    // Clear existing data (optional - comment out for production)
    if (process.argv.includes('--clear')) {
      await clearTables();
      console.log('');
    }
    
    // Seed in correct order (respecting foreign key constraints)
    await seedUsers();
    await seedAIModels();
    await seedConversations();
    await seedMessages();
    await seedGalleryItems();
    
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\nSeeded data:');
    console.log(`- ${sampleUsers.length} users`);
    console.log(`- ${sampleAIModels.length} AI models`);
    console.log(`- ${sampleConversations.length} conversations`);
    console.log(`- ${sampleMessages.length} messages`);
    console.log(`- ${sampleGalleryItems.length} gallery items`);
    
  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    process.exit(1);
  }
}

// CLI handling
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`
TTS Portal Database Seeding Script

Usage:
  node seed.js [options]

Options:
  --clear    Clear existing data before seeding
  --help     Show this help message

Environment Variables Required:
  VITE_SUPABASE_URL or SUPABASE_URL
  SUPABASE_SERVICE_ROLE_KEY or VITE_SUPABASE_ANON_KEY

Examples:
  node seed.js                 # Seed without clearing
  node seed.js --clear         # Clear and seed
  npm run db:seed              # Using npm script
  npm run db:seed:fresh        # Clear and seed using npm script
`);
  process.exit(0);
}

// Run the seeding
seedDatabase();