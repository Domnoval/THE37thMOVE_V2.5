/**
 * Environment Validation Script
 * Validates that all required environment variables are set up correctly
 * for the TTS Portal Interactive AI Gallery development
 */

const fs = require('fs');
const path = require('path');
const chalk = require('chalk') || { 
  green: (str) => str, 
  red: (str) => str, 
  yellow: (str) => str, 
  blue: (str) => str,
  cyan: (str) => str,
  gray: (str) => str 
};

// Configuration
const PROJECT_ROOT = path.resolve(__dirname, '..');
const FRONTEND_DIR = path.join(PROJECT_ROOT, 'awesome-website', 'frontend');

// Required environment variables
const REQUIRED_ENV_VARS = {
  // Supabase Configuration
  VITE_SUPABASE_URL: {
    description: 'Supabase project URL',
    example: 'https://your-project.supabase.co',
    required: true,
    validate: (value) => value.startsWith('https://') && value.includes('supabase.co'),
  },
  VITE_SUPABASE_ANON_KEY: {
    description: 'Supabase anonymous/public API key',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    required: true,
    validate: (value) => value.length > 50 && value.startsWith('eyJ'),
  },
  SUPABASE_SERVICE_ROLE_KEY: {
    description: 'Supabase service role key (server-side only)',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    required: false,
    validate: (value) => value.length > 50 && value.startsWith('eyJ'),
  },

  // AI Provider Configuration
  VITE_OPENAI_API_KEY: {
    description: 'OpenAI API key',
    example: 'sk-...',
    required: false,
    validate: (value) => value.startsWith('sk-'),
  },
  VITE_ANTHROPIC_API_KEY: {
    description: 'Anthropic API key',
    example: 'sk-ant-...',
    required: false,
    validate: (value) => value.startsWith('sk-ant-'),
  },
  VITE_GOOGLE_AI_API_KEY: {
    description: 'Google AI API key',
    example: 'AIza...',
    required: false,
    validate: (value) => value.startsWith('AIza'),
  },

  // Application Configuration
  VITE_APP_URL: {
    description: 'Application URL',
    example: 'http://localhost:5173',
    required: true,
    validate: (value) => value.startsWith('http'),
  },
  VITE_API_URL: {
    description: 'API base URL',
    example: 'http://localhost:3000',
    required: true,
    validate: (value) => value.startsWith('http'),
  },

  // Development Configuration
  NODE_ENV: {
    description: 'Node environment',
    example: 'development',
    required: false,
    validate: (value) => ['development', 'production', 'test'].includes(value),
  },
  VITE_DEBUG: {
    description: 'Enable debug mode',
    example: 'true',
    required: false,
    validate: (value) => ['true', 'false'].includes(value.toLowerCase()),
  },

  // Optional Analytics & Monitoring
  VITE_ANALYTICS_ID: {
    description: 'Analytics tracking ID',
    example: 'GA-XXXXXXXXX',
    required: false,
  },
  VITE_SENTRY_DSN: {
    description: 'Sentry DSN for error tracking',
    example: 'https://xxx@sentry.io/xxx',
    required: false,
    validate: (value) => value.startsWith('https://') && value.includes('sentry.io'),
  },
};

// File paths to check
const ENV_FILES = [
  '.env.example',
  '.env.local',
  '.env.development',
  '.env.production',
];

/**
 * Load environment variables from a file
 */
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return {};
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const env = {};
  
  content.split('\n').forEach(line => {
    line = line.trim();
    if (line && !line.startsWith('#')) {
      const [key, ...valueParts] = line.split('=');
      const value = valueParts.join('=').replace(/^["']|["']$/g, '');
      if (key && value) {
        env[key.trim()] = value.trim();
      }
    }
  });

  return env;
}

/**
 * Check if required tools are installed
 */
function checkRequiredTools() {
  console.log(chalk.blue('\n📋 Checking required tools...'));
  
  const tools = [
    { name: 'Node.js', command: 'node --version', minVersion: '18.0.0' },
    { name: 'npm', command: 'npm --version', minVersion: '8.0.0' },
    { name: 'Git', command: 'git --version' },
  ];

  const { execSync } = require('child_process');
  let allGood = true;

  tools.forEach(tool => {
    try {
      const version = execSync(tool.command, { encoding: 'utf8' }).trim();
      console.log(chalk.green(`✅ ${tool.name}: ${version}`));
      
      if (tool.minVersion) {
        const currentVersion = version.match(/\d+\.\d+\.\d+/)?.[0];
        if (currentVersion && compareVersions(currentVersion, tool.minVersion) < 0) {
          console.log(chalk.yellow(`⚠️  Warning: ${tool.name} version ${currentVersion} is below recommended ${tool.minVersion}`));
        }
      }
    } catch (error) {
      console.log(chalk.red(`❌ ${tool.name}: Not installed or not in PATH`));
      allGood = false;
    }
  });

  return allGood;
}

/**
 * Compare version strings
 */
function compareVersions(a, b) {
  const aParts = a.split('.').map(Number);
  const bParts = b.split('.').map(Number);
  
  for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
    const aPart = aParts[i] || 0;
    const bPart = bParts[i] || 0;
    
    if (aPart < bPart) return -1;
    if (aPart > bPart) return 1;
  }
  
  return 0;
}

/**
 * Check environment files
 */
function checkEnvironmentFiles() {
  console.log(chalk.blue('\n📄 Checking environment files...'));
  
  let hasLocalEnv = false;
  
  ENV_FILES.forEach(fileName => {
    const filePath = path.join(PROJECT_ROOT, fileName);
    const frontendFilePath = path.join(FRONTEND_DIR, fileName);
    
    if (fs.existsSync(filePath)) {
      console.log(chalk.green(`✅ Found: ${fileName} (root)`));
      if (fileName === '.env.local') hasLocalEnv = true;
    } else if (fs.existsSync(frontendFilePath)) {
      console.log(chalk.green(`✅ Found: ${fileName} (frontend)`));
      if (fileName === '.env.local') hasLocalEnv = true;
    } else if (fileName === '.env.example') {
      console.log(chalk.red(`❌ Missing: ${fileName} - This should exist as a template`));
    } else {
      console.log(chalk.gray(`⚪ Optional: ${fileName} - Not found`));
    }
  });

  if (!hasLocalEnv) {
    console.log(chalk.yellow(`⚠️  No .env.local file found. Copy .env.example to .env.local and configure it.`));
  }

  return hasLocalEnv;
}

/**
 * Validate environment variables
 */
function validateEnvironmentVariables() {
  console.log(chalk.blue('\n🔧 Validating environment variables...'));

  // Load environment variables from files
  const envFiles = [
    path.join(PROJECT_ROOT, '.env.local'),
    path.join(FRONTEND_DIR, '.env.local'),
    path.join(PROJECT_ROOT, '.env.development'),
    path.join(FRONTEND_DIR, '.env.development'),
  ];

  let allEnvVars = { ...process.env };
  
  envFiles.forEach(filePath => {
    const fileEnv = loadEnvFile(filePath);
    allEnvVars = { ...allEnvVars, ...fileEnv };
  });

  let validCount = 0;
  let errorCount = 0;
  let warningCount = 0;
  const issues = [];

  Object.entries(REQUIRED_ENV_VARS).forEach(([key, config]) => {
    const value = allEnvVars[key];
    
    if (!value) {
      if (config.required) {
        console.log(chalk.red(`❌ ${key}: Missing (required)`));
        issues.push({
          type: 'error',
          variable: key,
          issue: 'Missing required environment variable',
          suggestion: `Set ${key}="${config.example}" in your .env.local file`,
        });
        errorCount++;
      } else {
        console.log(chalk.yellow(`⚠️  ${key}: Missing (optional)`));
        warningCount++;
      }
    } else {
      if (config.validate && !config.validate(value)) {
        console.log(chalk.red(`❌ ${key}: Invalid format`));
        issues.push({
          type: 'error',
          variable: key,
          issue: 'Invalid format',
          suggestion: `Expected format: ${config.example}`,
        });
        errorCount++;
      } else {
        console.log(chalk.green(`✅ ${key}: OK`));
        validCount++;
      }
    }
  });

  console.log(chalk.blue(`\n📊 Summary:`));
  console.log(chalk.green(`✅ Valid: ${validCount}`));
  console.log(chalk.yellow(`⚠️  Warnings: ${warningCount}`));
  console.log(chalk.red(`❌ Errors: ${errorCount}`));

  if (issues.length > 0) {
    console.log(chalk.blue('\n🔧 Suggestions to fix issues:'));
    issues.forEach((issue, index) => {
      console.log(chalk.cyan(`${index + 1}. ${issue.variable}:`));
      console.log(`   ${issue.issue}`);
      console.log(`   ${issue.suggestion}`);
      console.log('');
    });
  }

  return errorCount === 0;
}

/**
 * Check project dependencies
 */
function checkDependencies() {
  console.log(chalk.blue('\n📦 Checking project dependencies...'));
  
  const packageJsonPath = path.join(FRONTEND_DIR, 'package.json');
  
  if (!fs.existsSync(packageJsonPath)) {
    console.log(chalk.red('❌ package.json not found'));
    return false;
  }

  const nodeModulesPath = path.join(FRONTEND_DIR, 'node_modules');
  
  if (!fs.existsSync(nodeModulesPath)) {
    console.log(chalk.red('❌ node_modules not found. Run: npm install'));
    return false;
  }

  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  const lockFile = path.join(FRONTEND_DIR, 'package-lock.json');
  
  if (fs.existsSync(lockFile)) {
    console.log(chalk.green('✅ package-lock.json found'));
  } else {
    console.log(chalk.yellow('⚠️  package-lock.json not found - dependencies might not be locked'));
  }

  // Check critical dependencies
  const criticalDeps = ['react', 'typescript', 'vite', 'vitest', '@supabase/supabase-js'];
  let allCriticalDeps = true;

  criticalDeps.forEach(dep => {
    if (packageJson.dependencies?.[dep] || packageJson.devDependencies?.[dep]) {
      console.log(chalk.green(`✅ ${dep}: installed`));
    } else {
      console.log(chalk.red(`❌ ${dep}: missing`));
      allCriticalDeps = false;
    }
  });

  return allCriticalDeps;
}

/**
 * Generate environment template
 */
function generateEnvTemplate() {
  const templatePath = path.join(PROJECT_ROOT, '.env.example');
  
  if (fs.existsSync(templatePath)) {
    console.log(chalk.blue('\n.env.example already exists'));
    return;
  }

  console.log(chalk.blue('\n📝 Generating .env.example template...'));
  
  let template = '# TTS Portal Interactive AI Gallery Environment Configuration\n';
  template += '# Copy this file to .env.local and configure the values\n\n';

  Object.entries(REQUIRED_ENV_VARS).forEach(([key, config]) => {
    template += `# ${config.description}\n`;
    template += `# Example: ${config.example}\n`;
    template += `${config.required ? '' : '# '}${key}=${config.example}\n\n`;
  });

  fs.writeFileSync(templatePath, template);
  console.log(chalk.green(`✅ Created: ${templatePath}`));
}

/**
 * Main validation function
 */
function main() {
  console.log(chalk.cyan('🚀 TTS Portal Development Environment Validation\n'));
  console.log(chalk.gray(`Project: ${PROJECT_ROOT}`));
  console.log(chalk.gray(`Frontend: ${FRONTEND_DIR}\n`));

  const toolsOk = checkRequiredTools();
  const filesOk = checkEnvironmentFiles();
  const envOk = validateEnvironmentVariables();
  const depsOk = checkDependencies();

  console.log(chalk.blue('\n' + '='.repeat(50)));
  console.log(chalk.blue('📋 Environment Validation Summary'));
  console.log(chalk.blue('='.repeat(50)));

  const checks = [
    { name: 'Required Tools', status: toolsOk },
    { name: 'Environment Files', status: filesOk },
    { name: 'Environment Variables', status: envOk },
    { name: 'Dependencies', status: depsOk },
  ];

  checks.forEach(check => {
    const icon = check.status ? '✅' : '❌';
    const color = check.status ? chalk.green : chalk.red;
    console.log(color(`${icon} ${check.name}`));
  });

  const allGood = checks.every(check => check.status);

  if (allGood) {
    console.log(chalk.green('\n🎉 All checks passed! Your development environment is ready.'));
    console.log(chalk.cyan('\nNext steps:'));
    console.log('  1. npm run dev - Start the development server');
    console.log('  2. npm run test - Run the tests');
    console.log('  3. npm run build - Build for production\n');
  } else {
    console.log(chalk.red('\n❌ Some checks failed. Please fix the issues above.'));
    console.log(chalk.cyan('\nFor help, check:'));
    console.log('  - README.md for setup instructions');
    console.log('  - .env.example for environment variable templates');
    console.log('  - package.json for dependency information\n');
    
    generateEnvTemplate();
  }

  process.exit(allGood ? 0 : 1);
}

// Run validation if this script is executed directly
if (require.main === module) {
  main();
}

module.exports = {
  validateEnvironmentVariables,
  checkRequiredTools,
  checkEnvironmentFiles,
  checkDependencies,
  generateEnvTemplate,
};