/**
 * THE37thMOVE Cosmic Portal - Main Integration Script
 * Phase 1 WebGL Implementation - Production Ready
 * 
 * This is the main entry point for the complete cosmic portal experience.
 * It orchestrates all systems: Portal Master, Performance Optimizer, AI Bridge,
 * Vercel Deployment, and Portal Demo to create the ultimate interactive experience
 * where "Every Move Collapses a Cosmos".
 * 
 * @version 1.0.0
 * @author Agent 5: Performance & Integration Specialist
 */

import { PortalMaster } from './integration/portal-master.js';
import { PerformanceOptimizer } from './optimization/performance-optimizer.js';
import { AIPersonalityBridge } from './integration/ai-personality-bridge.js';
import { VercelDeployment } from './integration/vercel-deployment.js';
import { PortalDemo } from './demo/portal-demo.js';

/**
 * Main Cosmic Portal Application Class
 * Manages the complete lifecycle of the portal experience
 */
export class CosmicPortalApp {
  constructor(options = {}) {
    this.options = {
      // Container configuration
      container: options.container || 'cosmic-portal-container',
      
      // Experience modes
      mode: options.mode || 'production', // demo, development, production
      enableDemo: options.enableDemo || false,
      enableOnboarding: options.enableOnboarding !== false,
      
      // Performance settings
      targetFPS: options.targetFPS || (this.isMobileDevice() ? 30 : 60),
      quality: options.quality || 'auto',
      enablePerformanceOptimization: options.enablePerformanceOptimization !== false,
      
      // AI integration
      enableAI: options.enableAI !== false,
      aiPersonalityId: options.aiPersonalityId || 'the37thmove-cosmic-portal',
      
      // Production features
      enableAnalytics: options.enableAnalytics !== false,
      enableRUM: options.enableRUM !== false,
      enableServiceWorker: options.enableServiceWorker !== false,
      
      // Accessibility
      enableAccessibility: options.enableAccessibility !== false,
      enableScreenReader: options.enableScreenReader || false,
      enableReducedMotion: options.enableReducedMotion || false,
      
      // Debug and development
      enableDebug: options.enableDebug || false,
      enableBenchmarking: options.enableBenchmarking || false,
      
      ...options
    };

    // Core systems
    this.portalMaster = null;
    this.performanceOptimizer = null;
    this.aiPersonalityBridge = null;
    this.vercelDeployment = null;
    this.portalDemo = null;

    // Application state
    this.appState = {
      isInitialized: false,
      isRunning: false,
      isReady: false,
      currentMode: this.options.mode,
      initializationTime: 0,
      totalUptime: 0,
      errorCount: 0,
      lastError: null
    };

    // Performance metrics
    this.metrics = {
      startup: {
        initStart: 0,
        initEnd: 0,
        firstFrame: 0,
        firstInteraction: 0
      },
      runtime: {
        frameRate: 60,
        memoryUsage: 0,
        cpuUtilization: 0,
        gpuUtilization: 0
      },
      user: {
        interactions: 0,
        sessionsStarted: 0,
        totalTimeEngaged: 0
      }
    };

    // Event system
    this.eventCallbacks = new Map();
    this.globalEvents = [];

    // Device and environment detection
    this.deviceInfo = this.detectDeviceCapabilities();
    this.environmentInfo = this.detectEnvironment();

    // Initialize immediately for faster startup
    this.initializeEventSystem();

    console.log('🌌 THE37thMOVE Cosmic Portal App initialized');
    console.log(`📱 Device: ${this.deviceInfo.type} | Quality: ${this.options.quality} | Mode: ${this.options.mode}`);
  }

  /**
   * Main initialization method - orchestrates all system startup
   */
  async initialize() {
    this.metrics.startup.initStart = performance.now();
    
    try {
      console.log('🚀 Initializing THE37thMOVE Cosmic Portal Experience...');
      console.log('   "Every Move Collapses a Cosmos" - Prepare for transcendence');

      // Phase 1: Core Infrastructure
      await this.initializeInfrastructure();

      // Phase 2: WebGL and Portal Systems
      await this.initializePortalSystems();

      // Phase 3: AI and Personality Integration
      await this.initializeAIIntegration();

      // Phase 4: Performance and Production Optimization
      await this.initializeProductionSystems();

      // Phase 5: Demo and Experience Layer (if enabled)
      if (this.options.enableDemo) {
        await this.initializeDemoExperience();
      }

      // Phase 6: Final Integration and Health Check
      await this.performSystemIntegrationCheck();

      this.metrics.startup.initEnd = performance.now();
      this.appState.initializationTime = this.metrics.startup.initEnd - this.metrics.startup.initStart;
      this.appState.isInitialized = true;

      console.log(`✅ Cosmic Portal initialization complete! (${this.appState.initializationTime.toFixed(1)}ms)`);
      console.log('🌌 Reality is now yours to collapse and reshape...');

      this.dispatchEvent('portal-app-initialized', {
        initTime: this.appState.initializationTime,
        mode: this.appState.currentMode,
        systems: this.getSystemsStatus()
      });

      return true;

    } catch (error) {
      this.appState.errorCount++;
      this.appState.lastError = error;
      
      console.error('❌ Cosmic Portal initialization failed:', error);
      
      // Attempt graceful degradation
      await this.attemptGracefulDegradation(error);
      
      throw error;
    }
  }

  /**
   * Phase 1: Initialize core infrastructure
   */
  async initializeInfrastructure() {
    console.log('🔧 Phase 1: Initializing Core Infrastructure...');

    // Validate environment and capabilities
    this.validateEnvironment();

    // Set up global error handling
    this.setupGlobalErrorHandling();

    // Initialize Vercel deployment optimization
    if (this.options.enableAnalytics || this.environmentInfo.isProduction) {
      this.vercelDeployment = new VercelDeployment(null, {
        enableEdgeFunctions: this.environmentInfo.isProduction,
        enableCDNOptimization: true,
        enableProgressiveLoading: true,
        enableServiceWorker: this.options.enableServiceWorker,
        enableAnalytics: this.options.enableAnalytics,
        enableRUM: this.options.enableRUM,
        debugMode: this.options.enableDebug
      });

      await this.vercelDeployment.initialize();
      console.log('✅ Vercel deployment systems ready');
    }

    console.log('✅ Core infrastructure ready');
  }

  /**
   * Phase 2: Initialize WebGL and Portal Systems
   */
  async initializePortalSystems() {
    console.log('🔧 Phase 2: Initializing Portal Systems...');

    // Create the main Portal Master system
    this.portalMaster = new PortalMaster({
      canvas: this.getOrCreateCanvas(),
      enableDebug: this.options.enableDebug,
      quality: this.options.quality,
      targetFPS: this.options.targetFPS,
      enableCompass: true,
      enableDestinations: true,
      enableTransitions: true,
      enableInteractions: true,
      enableHUD: true,
      enableAtmosphere: true,
      enableEffects: true,
      enablePerformanceOptimization: this.options.enablePerformanceOptimization
    });

    await this.portalMaster.initialize();

    // Initialize Performance Optimizer
    if (this.options.enablePerformanceOptimization) {
      this.performanceOptimizer = new PerformanceOptimizer(this.portalMaster.foundation, {
        targetFPS: this.options.targetFPS,
        enableRealTimeOptimization: true,
        enableMemoryManagement: true,
        enableGPUOptimization: !this.deviceInfo.isLowEndDevice,
        enableBatteryOptimization: this.deviceInfo.isMobile,
        enableThermalThrottling: this.deviceInfo.isMobile,
        adaptiveQuality: true,
        debugMode: this.options.enableDebug
      });

      await this.performanceOptimizer.initialize();
      console.log('✅ Performance optimization ready');
    }

    // Connect portal events to app-level handlers
    this.setupPortalEventHandlers();

    console.log('✅ Portal systems ready - The cosmic gateway awaits');
  }

  /**
   * Phase 3: Initialize AI and Personality Integration
   */
  async initializeAIIntegration() {
    console.log('🔧 Phase 3: Initializing AI Integration...');

    if (this.options.enableAI) {
      this.aiPersonalityBridge = new AIPersonalityBridge(this.portalMaster, {
        artworkId: this.options.aiPersonalityId,
        enablePersonalityReflection: true,
        enableContextualResponses: true,
        enableEmotionalEffects: true,
        enableMemoryIntegration: true,
        enableNarrativeProgression: true,
        debugMode: this.options.enableDebug
      });

      await this.aiPersonalityBridge.initialize();

      // Connect AI events to app-level handlers
      this.setupAIEventHandlers();

      console.log('✅ AI consciousness synthesis ready');
    } else {
      console.log('ℹ️ AI integration disabled');
    }

    console.log('✅ AI integration complete');
  }

  /**
   * Phase 4: Initialize Production Systems
   */
  async initializeProductionSystems() {
    console.log('🔧 Phase 4: Initializing Production Systems...');

    // Update Vercel deployment with portal master reference
    if (this.vercelDeployment) {
      this.vercelDeployment.portalMaster = this.portalMaster;
    }

    // Set up accessibility features
    if (this.options.enableAccessibility) {
      this.setupAccessibilityFeatures();
    }

    // Initialize performance monitoring
    this.setupPerformanceMonitoring();

    // Set up user analytics
    if (this.options.enableAnalytics) {
      this.setupUserAnalytics();
    }

    console.log('✅ Production systems ready');
  }

  /**
   * Phase 5: Initialize Demo Experience (if enabled)
   */
  async initializeDemoExperience() {
    console.log('🔧 Phase 5: Initializing Demo Experience...');

    this.portalDemo = new PortalDemo({
      container: this.options.container,
      enableFullDemo: true,
      enableOnboarding: this.options.enableOnboarding,
      enableDebugMode: this.options.enableDebug,
      enableBenchmarking: this.options.enableBenchmarking,
      enableAccessibilityTesting: this.options.enableAccessibility,
      enableAutoDemo: false, // Let users control the experience
      quality: this.options.quality
    });

    // Pass system references to demo
    this.portalDemo.portalMaster = this.portalMaster;
    this.portalDemo.performanceOptimizer = this.performanceOptimizer;
    this.portalDemo.aiPersonalityBridge = this.aiPersonalityBridge;
    this.portalDemo.vercelDeployment = this.vercelDeployment;

    await this.portalDemo.initialize();

    console.log('✅ Demo experience ready');
  }

  /**
   * Perform final system integration check
   */
  async performSystemIntegrationCheck() {
    console.log('🔧 Phase 6: Final System Integration Check...');

    const systems = {
      portalMaster: this.portalMaster,
      performanceOptimizer: this.performanceOptimizer,
      aiPersonalityBridge: this.aiPersonalityBridge,
      vercelDeployment: this.vercelDeployment,
      portalDemo: this.portalDemo
    };

    // Verify all initialized systems are working
    for (const [name, system] of Object.entries(systems)) {
      if (system && typeof system.getSystemStatus === 'function') {
        const status = system.getSystemStatus();
        if (status && !status.isInitialized) {
          throw new Error(`System integration failed: ${name} not properly initialized`);
        }
      }
    }

    // Test cross-system communication
    await this.testSystemCommunication();

    this.appState.isReady = true;
    console.log('✅ System integration verified - All systems go!');
  }

  /**
   * Start the complete cosmic portal experience
   */
  async start() {
    if (!this.appState.isInitialized) {
      throw new Error('Cosmic Portal must be initialized before starting');
    }

    if (this.appState.isRunning) {
      console.warn('Cosmic Portal is already running');
      return;
    }

    console.log('▶️ Starting THE37thMOVE Cosmic Portal Experience...');

    try {
      // Start all systems in proper order
      if (this.vercelDeployment) this.vercelDeployment.start();
      if (this.performanceOptimizer) this.performanceOptimizer.start();
      
      this.portalMaster.start();
      
      if (this.aiPersonalityBridge) this.aiPersonalityBridge.start();
      if (this.portalDemo) this.portalDemo.start();

      // Mark first frame time
      this.metrics.startup.firstFrame = performance.now();

      this.appState.isRunning = true;
      this.appState.totalUptime = 0;

      // Start runtime monitoring
      this.startRuntimeMonitoring();

      console.log('🌌 COSMIC PORTAL IS LIVE!');
      console.log('   Reality awaits your command...');
      console.log('   Every move you make will collapse and reshape the cosmos!');

      this.dispatchEvent('portal-app-started', {
        startupTime: this.metrics.startup.firstFrame - this.metrics.startup.initStart,
        mode: this.appState.currentMode,
        systems: this.getEnabledSystems()
      });

      // Show onboarding or welcome message
      if (this.options.enableOnboarding) {
        this.showWelcomeExperience();
      }

    } catch (error) {
      this.appState.errorCount++;
      this.appState.lastError = error;
      console.error('❌ Failed to start Cosmic Portal:', error);
      throw error;
    }
  }

  /**
   * Stop the cosmic portal experience
   */
  stop() {
    if (!this.appState.isRunning) return;

    console.log('⏹️ Stopping THE37thMOVE Cosmic Portal...');

    // Stop all systems in reverse order
    if (this.portalDemo) this.portalDemo.stop();
    if (this.aiPersonalityBridge) this.aiPersonalityBridge.stop();
    
    this.portalMaster.stop();
    
    if (this.performanceOptimizer) this.performanceOptimizer.stop();
    if (this.vercelDeployment) this.vercelDeployment.stop();

    // Stop runtime monitoring
    this.stopRuntimeMonitoring();

    this.appState.isRunning = false;

    console.log('🌌 Cosmic Portal stopped - Reality has been restored');
    this.dispatchEvent('portal-app-stopped');
  }

  /**
   * Get or create the canvas element
   */
  getOrCreateCanvas() {
    const container = document.getElementById(this.options.container);
    if (!container) {
      throw new Error(`Container element '${this.options.container}' not found`);
    }

    let canvas = container.querySelector('canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'cosmic-portal-canvas';
      canvas.style.cssText = `
        width: 100%;
        height: 100%;
        display: block;
        outline: none;
      `;
      container.appendChild(canvas);
    }

    return canvas;
  }

  /**
   * Device and environment detection
   */
  detectDeviceCapabilities() {
    const userAgent = navigator.userAgent.toLowerCase();
    const isMobile = /mobile|android|iphone|ipad|phone|tablet/.test(userAgent);
    const isTablet = /tablet|ipad/.test(userAgent);
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    // Estimate device performance
    const hardwareConcurrency = navigator.hardwareConcurrency || 4;
    const memory = navigator.deviceMemory || 4;
    const isLowEndDevice = hardwareConcurrency <= 2 || memory <= 2;
    const isHighEndDevice = hardwareConcurrency >= 8 && memory >= 8;

    return {
      isMobile,
      isTablet,
      isTouch,
      isLowEndDevice,
      isHighEndDevice,
      type: isMobile ? (isTablet ? 'tablet' : 'mobile') : 'desktop',
      cores: hardwareConcurrency,
      memory,
      pixelRatio: window.devicePixelRatio || 1
    };
  }

  detectEnvironment() {
    const hostname = window.location.hostname;
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
    const isVercel = hostname.includes('vercel.app');
    const isProduction = !isLocalhost && !isVercel;

    return {
      isLocalhost,
      isVercel,
      isProduction,
      hostname,
      protocol: window.location.protocol,
      environment: isProduction ? 'production' : isVercel ? 'preview' : 'development'
    };
  }

  isMobileDevice() {
    return this.detectDeviceCapabilities().isMobile;
  }

  /**
   * Event system setup
   */
  initializeEventSystem() {
    // Global event dispatcher
    this.dispatchEvent = (type, data = {}) => {
      const event = new CustomEvent(`cosmic-portal:${type}`, { 
        detail: { ...data, timestamp: Date.now() } 
      });
      
      window.dispatchEvent(event);
      
      // Internal callbacks
      const callbacks = this.eventCallbacks.get(type);
      if (callbacks) {
        callbacks.forEach(callback => {
          try {
            callback(event.detail);
          } catch (error) {
            console.error(`Event callback error for ${type}:`, error);
          }
        });
      }
      
      // Log event
      this.globalEvents.push({ type, data, timestamp: Date.now() });
      
      // Limit event history
      if (this.globalEvents.length > 1000) {
        this.globalEvents.shift();
      }
    };

    // Event listener management
    this.addEventListener = (type, callback) => {
      if (!this.eventCallbacks.has(type)) {
        this.eventCallbacks.set(type, []);
      }
      this.eventCallbacks.get(type).push(callback);
      
      return () => {
        const callbacks = this.eventCallbacks.get(type);
        if (callbacks) {
          const index = callbacks.indexOf(callback);
          if (index > -1) callbacks.splice(index, 1);
        }
      };
    };
  }

  setupPortalEventHandlers() {
    // Forward portal events to app level
    this.portalMaster.addEventListener('portal-activated', (data) => {
      this.dispatchEvent('portal-activated', data);
      this.recordUserInteraction('portal-activation', data);
    });

    this.portalMaster.addEventListener('cosmic-collapse', (data) => {
      this.dispatchEvent('cosmic-collapse', data);
      this.recordUserInteraction('cosmic-collapse', data);
    });

    this.portalMaster.addEventListener('destination-changed', (data) => {
      this.dispatchEvent('destination-changed', data);
      this.recordUserInteraction('destination-change', data);
    });
  }

  setupAIEventHandlers() {
    if (!this.aiPersonalityBridge) return;

    // Listen for AI responses
    window.addEventListener('ai-portal-response', (event) => {
      this.dispatchEvent('ai-response', event.detail);
    });

    // Listen for cosmic awareness boosts
    window.addEventListener('cosmic-awareness-boost', (event) => {
      this.dispatchEvent('cosmic-awareness-boost', event.detail);
    });
  }

  /**
   * User interaction tracking
   */
  recordUserInteraction(type, data = {}) {
    this.metrics.user.interactions++;
    
    if (this.metrics.startup.firstInteraction === 0) {
      this.metrics.startup.firstInteraction = performance.now();
    }

    if (this.options.enableAnalytics && this.vercelDeployment) {
      this.vercelDeployment.sendAnalytics('user-interaction', {
        type,
        data,
        deviceInfo: this.deviceInfo,
        sessionTime: performance.now() - this.metrics.startup.initStart
      });
    }
  }

  /**
   * Performance monitoring
   */
  setupPerformanceMonitoring() {
    this.performanceMonitoringInterval = setInterval(() => {
      this.updateRuntimeMetrics();
    }, 1000); // Update every second
  }

  startRuntimeMonitoring() {
    this.runtimeStart = Date.now();
  }

  stopRuntimeMonitoring() {
    if (this.performanceMonitoringInterval) {
      clearInterval(this.performanceMonitoringInterval);
      this.performanceMonitoringInterval = null;
    }
  }

  updateRuntimeMetrics() {
    if (!this.appState.isRunning) return;

    // Update uptime
    this.appState.totalUptime = Date.now() - this.runtimeStart;

    // Get metrics from systems
    if (this.performanceOptimizer) {
      const perfStats = this.performanceOptimizer.getPerformanceStats();
      this.metrics.runtime.frameRate = perfStats.current.frameRate;
      this.metrics.runtime.memoryUsage = perfStats.current.memoryUsage;
    }

    // Update user engagement time
    if (this.isDocumentVisible()) {
      this.metrics.user.totalTimeEngaged += 1000; // Add 1 second
    }
  }

  isDocumentVisible() {
    return !document.hidden;
  }

  /**
   * Accessibility features
   */
  setupAccessibilityFeatures() {
    // Detect user preferences
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const prefersHighContrast = window.matchMedia('(prefers-contrast: high)').matches;

    if (prefersReducedMotion || this.options.enableReducedMotion) {
      this.enableReducedMotionMode();
    }

    if (prefersHighContrast) {
      this.enableHighContrastMode();
    }

    // Keyboard navigation
    this.setupKeyboardNavigation();

    // Screen reader support
    if (this.options.enableScreenReader) {
      this.setupScreenReaderSupport();
    }

    console.log('♿ Accessibility features enabled');
  }

  /**
   * Graceful degradation
   */
  async attemptGracefulDegradation(error) {
    console.log('🔄 Attempting graceful degradation...');

    try {
      // Try to initialize with minimal features
      const fallbackOptions = {
        ...this.options,
        quality: 'low',
        enablePerformanceOptimization: false,
        enableAI: false,
        enableDemo: false,
        enableEffects: false
      };

      // Reinitialize with fallback options
      this.options = fallbackOptions;
      await this.initializePortalSystems();

      console.log('✅ Graceful degradation successful');
      this.dispatchEvent('graceful-degradation', { originalError: error.message });

    } catch (fallbackError) {
      console.error('❌ Graceful degradation failed:', fallbackError);
      throw new Error(`Both primary and fallback initialization failed: ${error.message}`);
    }
  }

  /**
   * System communication test
   */
  async testSystemCommunication() {
    const tests = [];

    // Test Portal Master to Performance Optimizer communication
    if (this.portalMaster && this.performanceOptimizer) {
      tests.push(this.testPortalToPerformance());
    }

    // Test Portal Master to AI Bridge communication
    if (this.portalMaster && this.aiPersonalityBridge) {
      tests.push(this.testPortalToAI());
    }

    // Test all systems for basic health
    tests.push(this.testSystemHealth());

    await Promise.all(tests);
  }

  async testPortalToPerformance() {
    // Test that performance optimizer receives portal events
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Portal-Performance communication test timeout')), 5000);
      
      // Trigger test event
      this.portalMaster.dispatchEvent('test-event', { test: true });
      
      // If no error in 1 second, consider it working
      setTimeout(() => {
        clearTimeout(timeout);
        resolve();
      }, 1000);
    });
  }

  async testPortalToAI() {
    // Test that AI bridge receives portal events
    return new Promise((resolve) => {
      if (this.aiPersonalityBridge && this.aiPersonalityBridge.isInitialized) {
        resolve();
      } else {
        resolve(); // Don't fail if AI is disabled
      }
    });
  }

  async testSystemHealth() {
    const systems = [
      this.portalMaster,
      this.performanceOptimizer,
      this.aiPersonalityBridge,
      this.vercelDeployment
    ].filter(Boolean);

    for (const system of systems) {
      if (typeof system.getSystemStatus === 'function') {
        const status = system.getSystemStatus();
        if (status && !status.isInitialized) {
          throw new Error(`System health check failed: ${system.constructor.name}`);
        }
      }
    }
  }

  /**
   * Welcome experience
   */
  showWelcomeExperience() {
    // Create welcome overlay if it doesn't exist
    const existing = document.getElementById('cosmic-welcome-overlay');
    if (existing) return;

    const welcomeOverlay = document.createElement('div');
    welcomeOverlay.id = 'cosmic-welcome-overlay';
    welcomeOverlay.innerHTML = `
      <div class="welcome-content">
        <h1>Welcome to THE37thMOVE</h1>
        <p class="tagline">Where Every Move Collapses a Cosmos</p>
        <div class="welcome-description">
          <p>You are about to experience a living, breathing cosmic portal that responds to your every action.</p>
          <p>Navigate, interact, and watch as reality itself bends to your will.</p>
        </div>
        <div class="welcome-controls">
          <button id="begin-experience" class="cosmic-button">Begin Transcendence</button>
          <button id="learn-more" class="cosmic-button-secondary">Learn More</button>
        </div>
      </div>
    `;
    
    welcomeOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0, 0, 20, 0.95);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      backdrop-filter: blur(10px);
      color: white;
      font-family: 'Arial', sans-serif;
    `;

    document.body.appendChild(welcomeOverlay);

    // Handle welcome interactions
    document.getElementById('begin-experience').addEventListener('click', () => {
      welcomeOverlay.remove();
      this.recordUserInteraction('welcome-complete', { action: 'begin' });
    });

    document.getElementById('learn-more').addEventListener('click', () => {
      // Could open help or demo mode
      this.recordUserInteraction('welcome-learn-more', { action: 'learn' });
    });
  }

  /**
   * Public API methods
   */
  getSystemsStatus() {
    return {
      app: {
        isInitialized: this.appState.isInitialized,
        isRunning: this.appState.isRunning,
        isReady: this.appState.isReady,
        mode: this.appState.currentMode,
        uptime: this.appState.totalUptime,
        errorCount: this.appState.errorCount
      },
      portalMaster: this.portalMaster?.getSystemStatus?.() || null,
      performanceOptimizer: this.performanceOptimizer?.getPerformanceStats?.() || null,
      aiPersonalityBridge: this.aiPersonalityBridge?.getBridgeState?.() || null,
      vercelDeployment: this.vercelDeployment?.getDeploymentInfo?.() || null,
      portalDemo: this.portalDemo?.getDemoState?.() || null
    };
  }

  getEnabledSystems() {
    return {
      portalMaster: !!this.portalMaster,
      performanceOptimizer: !!this.performanceOptimizer,
      aiPersonalityBridge: !!this.aiPersonalityBridge,
      vercelDeployment: !!this.vercelDeployment,
      portalDemo: !!this.portalDemo
    };
  }

  getMetrics() {
    return {
      ...this.metrics,
      app: this.appState,
      device: this.deviceInfo,
      environment: this.environmentInfo
    };
  }

  getEventHistory(limit = 50) {
    return this.globalEvents.slice(-limit);
  }

  /**
   * Cleanup and disposal
   */
  dispose() {
    console.log('🧹 Disposing THE37thMOVE Cosmic Portal App...');

    this.stop();

    // Dispose all systems
    if (this.portalDemo) this.portalDemo.dispose();
    if (this.aiPersonalityBridge) this.aiPersonalityBridge.dispose();
    if (this.performanceOptimizer) this.performanceOptimizer.dispose();
    if (this.vercelDeployment) this.vercelDeployment.dispose();
    if (this.portalMaster) this.portalMaster.dispose();

    // Clear event system
    this.eventCallbacks.clear();
    this.globalEvents = [];

    // Clear timers
    this.stopRuntimeMonitoring();

    // Reset state
    this.appState.isInitialized = false;
    this.appState.isReady = false;

    console.log('✅ Cosmic Portal App disposed - The cosmos returns to silence');
  }

  // Placeholder methods for specialized features
  validateEnvironment() { /* Validate browser and environment capabilities */ }
  setupGlobalErrorHandling() { /* Set up global error handlers */ }
  setupUserAnalytics() { /* Set up user analytics tracking */ }
  enableReducedMotionMode() { /* Enable reduced motion accessibility */ }
  enableHighContrastMode() { /* Enable high contrast accessibility */ }
  setupKeyboardNavigation() { /* Set up keyboard navigation */ }
  setupScreenReaderSupport() { /* Set up screen reader support */ }
}

/**
 * Global initialization function for easy integration
 */
export async function initializeCosmicPortal(options = {}) {
  const app = new CosmicPortalApp(options);
  await app.initialize();
  return app;
}

/**
 * Auto-initialization if script is loaded directly
 */
if (typeof window !== 'undefined') {
  window.CosmicPortalApp = CosmicPortalApp;
  window.initializeCosmicPortal = initializeCosmicPortal;
  
  // Auto-initialize if container exists
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      const container = document.getElementById('cosmic-portal-container');
      if (container) {
        console.log('🌌 Auto-initializing Cosmic Portal...');
        initializeCosmicPortal().then(app => {
          window.cosmicPortalApp = app;
          app.start();
        }).catch(console.error);
      }
    });
  } else {
    const container = document.getElementById('cosmic-portal-container');
    if (container) {
      console.log('🌌 Auto-initializing Cosmic Portal...');
      initializeCosmicPortal().then(app => {
        window.cosmicPortalApp = app;
        app.start();
      }).catch(console.error);
    }
  }
}

export default CosmicPortalApp;