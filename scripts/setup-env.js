#!/usr/bin/env node

/**
 * 🔒 SECURE ENVIRONMENT SETUP SCRIPT
 * Interactive AI Gallery - Environment Configuration
 * 
 * This script helps you securely set up your environment variables
 * for local development of the Interactive AI Gallery.
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

class EnvironmentSetup {
    constructor() {
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
        
        this.envPath = path.join(process.cwd(), '.env.local');
        this.templatePath = path.join(process.cwd(), '.env.local.template');
        
        console.log('🎨 Interactive AI Gallery - Secure Environment Setup\n');
        console.log('🔒 This script will help you configure API keys securely\n');
    }

    async question(prompt) {
        return new Promise((resolve) => {
            this.rl.question(prompt, resolve);
        });
    }

    async secureQuestion(prompt) {
        return new Promise((resolve) => {
            process.stdout.write(prompt);
            process.stdin.setRawMode(true);
            process.stdin.resume();
            process.stdin.setEncoding('utf8');
            
            let input = '';
            process.stdin.on('data', (key) => {
                if (key === '\r' || key === '\n') {
                    process.stdin.setRawMode(false);
                    process.stdin.pause();
                    process.stdin.removeAllListeners('data');
                    process.stdout.write('\n');
                    resolve(input);
                } else if (key === '\u0003') { // Ctrl+C
                    process.exit(0);
                } else if (key === '\u007f') { // Backspace
                    if (input.length > 0) {
                        input = input.slice(0, -1);
                        process.stdout.write('\b \b');
                    }
                } else {
                    input += key;
                    process.stdout.write('*');
                }
            });
        });
    }

    validateApiKey(key, type) {
        const patterns = {
            google: /^AIza[0-9A-Za-z_-]{35}$/,
            openai: /^sk-[A-Za-z0-9]{20}T3BlbkFJ[A-Za-z0-9]{20}$/,
            anthropic: /^sk-ant-[A-Za-z0-9_-]{95}$/,
            supabase_url: /^https:\/\/[a-z0-9]+\.supabase\.co$/,
            supabase_key: /^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/
        };

        if (patterns[type] && !patterns[type].test(key)) {
            console.log(`⚠️  Warning: ${type} API key format looks invalid`);
            return false;
        }
        return true;
    }

    async checkExistingEnv() {
        if (fs.existsSync(this.envPath)) {
            const answer = await this.question(
                '📋 .env.local already exists. Do you want to:\n' +
                '  1) Update existing file\n' +
                '  2) Create backup and replace\n' +
                '  3) Cancel\n' +
                'Choose (1-3): '
            );

            switch(answer.trim()) {
                case '1':
                    return 'update';
                case '2':
                    const backupPath = `${this.envPath}.backup.${Date.now()}`;
                    fs.copyFileSync(this.envPath, backupPath);
                    console.log(`📁 Backup created: ${backupPath}`);
                    return 'replace';
                case '3':
                default:
                    console.log('👋 Setup cancelled');
                    return 'cancel';
            }
        }
        return 'new';
    }

    async collectApiKeys() {
        console.log('\n🔑 API Key Configuration');
        console.log('=' .repeat(50));
        
        const keys = {};

        // Supabase Configuration
        console.log('\n📊 SUPABASE CONFIGURATION (Required)');
        keys.supabaseUrl = await this.question('Supabase URL (https://your-project.supabase.co): ');
        this.validateApiKey(keys.supabaseUrl, 'supabase_url');
        
        keys.supabaseAnonKey = await this.secureQuestion('Supabase Anon Key (hidden): ');
        this.validateApiKey(keys.supabaseAnonKey, 'supabase_key');
        
        keys.supabaseServiceKey = await this.secureQuestion('Supabase Service Role Key (hidden): ');
        this.validateApiKey(keys.supabaseServiceKey, 'supabase_key');

        // AI API Keys
        console.log('\n🤖 AI API KEYS');
        console.log('At least one AI provider is required for Interactive AI Gallery');
        
        const wantGemini = await this.question('Configure Google Gemini API? (y/n): ');
        if (wantGemini.toLowerCase() === 'y') {
            keys.geminiKey = await this.secureQuestion('Google Gemini API Key (hidden): ');
            this.validateApiKey(keys.geminiKey, 'google');
        }

        const wantOpenAI = await this.question('Configure OpenAI API? (y/n): ');
        if (wantOpenAI.toLowerCase() === 'y') {
            keys.openaiKey = await this.secureQuestion('OpenAI API Key (hidden): ');
            this.validateApiKey(keys.openaiKey, 'openai');
        }

        const wantAnthropic = await this.question('Configure Anthropic Claude API? (y/n): ');
        if (wantAnthropic.toLowerCase() === 'y') {
            keys.anthropicKey = await this.secureQuestion('Anthropic API Key (hidden): ');
            this.validateApiKey(keys.anthropicKey, 'anthropic');
        }

        // Netlify Configuration (Optional)
        console.log('\n🚀 NETLIFY CONFIGURATION (Optional)');
        const wantNetlify = await this.question('Configure Netlify deployment? (y/n): ');
        if (wantNetlify.toLowerCase() === 'y') {
            keys.netlifySiteId = await this.question('Netlify Site ID: ');
            keys.netlifyAuthToken = await this.secureQuestion('Netlify Auth Token (hidden): ');
        }

        return keys;
    }

    generateEnvContent(keys) {
        let content = fs.readFileSync(this.templatePath, 'utf8');

        // Replace template placeholders with actual values
        if (keys.supabaseUrl) {
            content = content.replace('https://YOUR_PROJECT_ID.supabase.co', keys.supabaseUrl);
        }
        if (keys.supabaseAnonKey) {
            content = content.replace('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.YOUR_ANON_KEY', keys.supabaseAnonKey);
        }
        if (keys.supabaseServiceKey) {
            content = content.replace('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.YOUR_SERVICE_ROLE_KEY', keys.supabaseServiceKey);
        }
        if (keys.geminiKey) {
            content = content.replace('AIza.YOUR_GOOGLE_API_KEY', keys.geminiKey);
        }
        if (keys.openaiKey) {
            content = content.replace('sk-YOUR_OPENAI_API_KEY', keys.openaiKey);
        }
        if (keys.anthropicKey) {
            content = content.replace('sk-ant-YOUR_ANTHROPIC_KEY', keys.anthropicKey);
        }
        if (keys.netlifySiteId) {
            content = content.replace('YOUR_NETLIFY_SITE_ID', keys.netlifySiteId);
        }
        if (keys.netlifyAuthToken) {
            content = content.replace('YOUR_NETLIFY_AUTH_TOKEN', keys.netlifyAuthToken);
        }

        // Generate secure JWT secret
        const jwtSecret = require('crypto').randomBytes(32).toString('hex');
        content = content.replace('YOUR_SUPER_SECRET_JWT_KEY_CHANGE_THIS', jwtSecret);

        return content;
    }

    async validateEnvironment() {
        console.log('\n🔍 Validating environment configuration...');
        
        const envContent = fs.readFileSync(this.envPath, 'utf8');
        const checks = [
            { name: 'Supabase URL', pattern: /VITE_SUPABASE_URL=https:\/\/[^.]+\.supabase\.co/ },
            { name: 'Supabase Anon Key', pattern: /VITE_SUPABASE_ANON_KEY=eyJ[A-Za-z0-9_-]+/ },
            { name: 'Service Role Key', pattern: /SUPABASE_SERVICE_ROLE_KEY=eyJ[A-Za-z0-9_-]+/ },
            { name: 'At least one AI API key', pattern: /(VITE_GOOGLE_API_KEY=AIza|OPENAI_API_KEY=sk-|ANTHROPIC_API_KEY=sk-ant-)/ }
        ];

        let allValid = true;
        for (const check of checks) {
            if (check.pattern.test(envContent)) {
                console.log(`✅ ${check.name}`);
            } else {
                console.log(`❌ ${check.name} - Missing or invalid`);
                allValid = false;
            }
        }

        return allValid;
    }

    async run() {
        try {
            // Check if template exists
            if (!fs.existsSync(this.templatePath)) {
                console.log('❌ Template file not found:', this.templatePath);
                console.log('Please ensure .env.local.template exists');
                return;
            }

            // Check existing environment
            const existingAction = await this.checkExistingEnv();
            if (existingAction === 'cancel') {
                return;
            }

            // Collect API keys
            const keys = await this.collectApiKeys();
            
            // Generate environment file
            console.log('\n📝 Generating .env.local file...');
            const envContent = this.generateEnvContent(keys);
            fs.writeFileSync(this.envPath, envContent);

            // Validate configuration
            const isValid = await this.validateEnvironment();
            
            if (isValid) {
                console.log('\n🎉 Environment configuration complete!');
                console.log('✅ .env.local file created successfully');
                console.log('🔒 Your API keys are secure and not committed to git');
                console.log('\n📋 Next steps:');
                console.log('  1. Run: npm install (if not done)');
                console.log('  2. Run: npm run dev');
                console.log('  3. Start developing Interactive AI Gallery features!');
                
                // Security reminders
                console.log('\n🔒 Security reminders:');
                console.log('  • Never commit .env.local to git');
                console.log('  • Use different keys for production');
                console.log('  • Monitor API usage and costs');
                console.log('  • Rotate keys regularly');
            } else {
                console.log('\n⚠️  Configuration incomplete. Please run the script again.');
            }

        } catch (error) {
            console.error('❌ Setup failed:', error.message);
        } finally {
            this.rl.close();
        }
    }
}

// Run the setup
const setup = new EnvironmentSetup();
setup.run();