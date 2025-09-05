/**
 * Portal Demo - Complete Integration Showcase
 * THE37thMOVE Cosmic Portal Project
 * 
 * Full portal experience demonstration with all systems active,
 * interactive showcase, performance benchmarking, user onboarding,
 * debug controls, and accessibility testing. This is the ultimate
 * demonstration of "Every Move Collapses a Cosmos" in action.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { PortalMaster } from '../integration/portal-master.js';
import { PerformanceOptimizer } from '../optimization/performance-optimizer.js';
import { AIPersonalityBridge } from '../integration/ai-personality-bridge.js';
import { VercelDeployment } from '../integration/vercel-deployment.js';

export class PortalDemo {
  constructor(options = {}) {
    this.options = {
      container: options.container || 'portal-demo-container',
      enableFullDemo: options.enableFullDemo !== false,
      enableOnboarding: options.enableOnboarding !== false,
      enableDebugMode: options.enableDebugMode || false,
      enableBenchmarking: options.enableBenchmarking || false,
      enableAccessibilityTesting: options.enableAccessibilityTesting || false,
      enableAutoDemo: options.enableAutoDemo || false,
      demoScenarios: options.demoScenarios || [
        'portal-awakening',
        'cosmic-navigation',
        'reality-collapse',
        'ai-interaction',
        'destination-tour',
        'transcendent-finale'
      ],
      quality: options.quality || 'auto',
      ...options
    };

    // Core systems
    this.portalMaster = null;
    this.performanceOptimizer = null;
    this.aiPersonalityBridge = null;
    this.vercelDeployment = null;

    // Demo state management
    this.demoState = {
      isInitialized: false,
      isRunning: false,
      currentScenario: null,
      scenarioIndex: 0,
      totalScenarios: this.options.demoScenarios.length,
      autoPlayEnabled: false,
      userOnboarded: false
    };

    // Demo scenarios
    this.scenarios = {
      'portal-awakening': {
        name: 'Portal Awakening',
        description: 'Experience the cosmic portal coming to life',
        duration: 15000, // 15 seconds
        actions: ['camera-approach', 'portal-activation', 'energy-surge']
      },
      'cosmic-navigation': {
        name: 'Cosmic Navigation',
        description: 'Navigate between cosmic destinations',
        duration: 20000,
        actions: ['compass-reveal', 'destination-selection', 'reality-transition']
      },
      'reality-collapse': {
        name: 'Reality Collapse',
        description: 'Witness reality collapsing and reforming',
        duration: 10000,
        actions: ['user-interaction', 'cosmic-collapse', 'reality-rebuild']
      },
      'ai-interaction': {
        name: 'AI Consciousness Synthesis',
        description: 'See how AI responds to portal interactions',
        duration: 18000,
        actions: ['ai-awakening', 'personality-reflection', 'contextual-response']
      },
      'destination-tour': {
        name: 'Cosmic Destination Tour',
        description: 'Explore all six cosmic environments',
        duration: 30000,
        actions: ['void-exploration', 'crystal-harmony', 'forest-wisdom', 'ocean-flow', 'mountain-transcendence', 'nebula-birth']
      },
      'transcendent-finale': {
        name: 'Transcendent Finale',
        description: 'The ultimate cosmic experience',
        duration: 25000,
        actions: ['full-activation', 'reality-mastery', 'cosmic-unity', 'transcendence']
      }
    };

    // User interface elements
    this.ui = {
      container: null,
      canvas: null,
      overlays: {
        loading: null,
        onboarding: null,
        controls: null,
        debug: null,
        performance: null,
        accessibility: null
      },
      controls: {
        playPause: null,
        next: null,
        previous: null,
        restart: null,
        quality: null,
        volume: null
      }
    };

    // Performance benchmarking
    this.benchmark = {
      enabled: this.options.enableBenchmarking,
      startTime: 0,
      metrics: {
        initTime: 0,
        firstFrame: 0,
        averageFPS: 0,
        minFPS: Infinity,
        maxFPS: 0,
        memoryPeak: 0,
        drawCallsAvg: 0,
        interactionLatency: []
      },
      results: []
    };

    // Accessibility features
    this.accessibility = {
      enabled: this.options.enableAccessibilityTesting,
      screenReaderEnabled: false,
      highContrastMode: false,
      reducedMotion: false,
      keyboardNavigation: true,
      announcements: []
    };

    // Demo automation
    this.automation = {
      enabled: this.options.enableAutoDemo,
      currentAction: null,
      actionQueue: [],
      timers: [],
      scenarioTimer: null
    };

    // Event tracking
    this.events = {
      userInteractions: [],
      systemEvents: [],
      performanceEvents: [],
      accessibilityEvents: []
    };

    // Audio system for demo narration
    this.audio = {
      enabled: true,
      context: null,
      narrator: null,
      ambientTrack: null,
      volume: 0.7,
      muted: false
    };

    console.log('🎬 Portal Demo initialized - Ready to showcase cosmic mastery');
  }

  /**
   * Initialize the complete demo system
   */
  async initialize() {
    const initStartTime = performance.now();

    try {
      console.log('🚀 Initializing Portal Demo - The Ultimate Cosmic Experience...');

      // Initialize UI container
      this.initializeUI();

      // Show loading overlay
      this.showLoadingOverlay();

      // Initialize core systems
      await this.initializeCoreSystems();

      // Set up performance optimization
      await this.initializePerformanceOptimization();

      // Initialize AI integration
      await this.initializeAIIntegration();

      // Set up deployment optimization
      await this.initializeDeploymentOptimization();

      // Initialize demo scenarios
      this.initializeDemoScenarios();

      // Set up user interface
      this.initializeDemoInterface();

      // Initialize accessibility features
      if (this.accessibility.enabled) {
        this.initializeAccessibilityFeatures();
      }

      // Set up benchmarking
      if (this.benchmark.enabled) {
        this.initializeBenchmarking();
      }

      // Initialize audio system
      await this.initializeAudioSystem();

      // Set up event tracking
      this.initializeEventTracking();

      this.demoState.isInitialized = true;
      this.benchmark.metrics.initTime = performance.now() - initStartTime;

      console.log(`✅ Portal Demo ready! Initialization time: ${this.benchmark.metrics.initTime.toFixed(1)}ms`);

      // Hide loading overlay
      this.hideLoadingOverlay();

      // Show onboarding if enabled
      if (this.options.enableOnboarding && !this.demoState.userOnboarded) {
        this.showOnboarding();
      }

      return true;
    } catch (error) {
      console.error('❌ Portal Demo initialization failed:', error);
      this.showErrorOverlay(error);
      throw error;
    }
  }

  /**
   * Initialize UI container and canvas
   */
  initializeUI() {
    // Get or create container
    const containerId = this.options.container;
    this.ui.container = document.getElementById(containerId) || this.createDemoContainer();

    // Create canvas
    this.ui.canvas = document.createElement('canvas');
    this.ui.canvas.id = 'cosmic-portal-canvas';
    this.ui.canvas.style.width = '100%';
    this.ui.canvas.style.height = '100%';
    this.ui.container.appendChild(this.ui.canvas);

    // Create overlay elements
    this.createDemoOverlays();

    console.log('🖥️ Demo UI initialized');
  }

  createDemoContainer() {
    const container = document.createElement('div');
    container.id = this.options.container;
    container.style.cssText = `
      position: relative;
      width: 100vw;
      height: 100vh;
      background: #000;
      overflow: hidden;
    `;
    document.body.appendChild(container);
    return container;
  }

  createDemoOverlays() {
    // Loading overlay
    this.ui.overlays.loading = this.createOverlay('loading', `
      <div class="loading-content">
        <div class="cosmic-spinner"></div>
        <h2>Initializing Cosmic Portal</h2>
        <p>Loading the fabric of reality...</p>
        <div class="loading-bar"><div class="loading-progress"></div></div>
      </div>
    `);

    // Onboarding overlay
    this.ui.overlays.onboarding = this.createOverlay('onboarding', `
      <div class="onboarding-content">
        <h1>Welcome to THE37thMOVE</h1>
        <p>Experience a cosmic portal where <strong>every move collapses a cosmos</strong></p>
        <div class="onboarding-steps">
          <div class="step active">
            <h3>Navigate with Wonder</h3>
            <p>Use mouse/touch to explore the portal</p>
          </div>
          <div class="step">
            <h3>Interact with Purpose</h3>
            <p>Click portal elements to trigger cosmic events</p>
          </div>
          <div class="step">
            <h3>Transcend Reality</h3>
            <p>Watch as your actions reshape the universe</p>
          </div>
        </div>
        <button id="start-demo">Begin Cosmic Journey</button>
      </div>
    `);

    // Controls overlay
    this.ui.overlays.controls = this.createOverlay('controls', `
      <div class="demo-controls">
        <div class="scenario-info">
          <h3 id="scenario-title">Portal Demo</h3>
          <p id="scenario-description">Interactive cosmic experience</p>
          <div class="progress-bar">
            <div class="progress-fill" id="scenario-progress"></div>
          </div>
        </div>
        <div class="control-buttons">
          <button id="prev-scenario">◀ Previous</button>
          <button id="play-pause">⏸ Pause</button>
          <button id="next-scenario">Next ▶</button>
          <button id="restart-demo">🔄 Restart</button>
        </div>
        <div class="settings">
          <label>Quality: <select id="quality-select">
            <option value="auto">Auto</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select></label>
          <label>Volume: <input type="range" id="volume-slider" min="0" max="100" value="70"></label>
        </div>
      </div>
    `, false);

    // Debug overlay
    if (this.options.enableDebugMode) {
      this.ui.overlays.debug = this.createOverlay('debug', `
        <div class="debug-panel">
          <h3>Debug Information</h3>
          <div class="debug-metrics">
            <div>FPS: <span id="debug-fps">--</span></div>
            <div>Memory: <span id="debug-memory">--</span>MB</div>
            <div>Draw Calls: <span id="debug-drawcalls">--</span></div>
            <div>Triangles: <span id="debug-triangles">--</span></div>
            <div>Quality: <span id="debug-quality">--</span></div>
            <div>AI State: <span id="debug-ai-state">--</span></div>
          </div>
          <div class="debug-controls">
            <button id="trigger-collapse">Trigger Collapse</button>
            <button id="cycle-destinations">Cycle Destinations</button>
            <button id="force-quality">Force Quality</button>
            <button id="test-ai-response">Test AI Response</button>
          </div>
        </div>
      `, false);
    }

    // Performance overlay
    if (this.benchmark.enabled) {
      this.ui.overlays.performance = this.createOverlay('performance', `
        <div class="performance-panel">
          <h3>Performance Metrics</h3>
          <div class="perf-charts">
            <canvas id="fps-chart" width="300" height="100"></canvas>
            <canvas id="memory-chart" width="300" height="100"></canvas>
          </div>
          <div class="perf-stats">
            <div>Avg FPS: <span id="perf-avg-fps">--</span></div>
            <div>Min FPS: <span id="perf-min-fps">--</span></div>
            <div>Peak Memory: <span id="perf-peak-memory">--</span>MB</div>
            <div>Init Time: <span id="perf-init-time">--</span>ms</div>
          </div>
        </div>
      `, false);
    }

    // Accessibility overlay
    if (this.accessibility.enabled) {
      this.ui.overlays.accessibility = this.createOverlay('accessibility', `
        <div class="accessibility-panel">
          <h3>Accessibility Options</h3>
          <div class="a11y-options">
            <label><input type="checkbox" id="screen-reader"> Screen Reader Mode</label>
            <label><input type="checkbox" id="high-contrast"> High Contrast</label>
            <label><input type="checkbox" id="reduced-motion"> Reduced Motion</label>
            <label><input type="checkbox" id="keyboard-nav" checked> Keyboard Navigation</label>
          </div>
          <div class="a11y-announcements" id="announcements" aria-live="polite"></div>
        </div>
      `, false);
    }
  }

  createOverlay(id, content, visible = true) {
    const overlay = document.createElement('div');
    overlay.id = `${id}-overlay`;
    overlay.className = `demo-overlay ${visible ? 'visible' : 'hidden'}`;
    overlay.innerHTML = content;
    this.ui.container.appendChild(overlay);
    return overlay;
  }

  /**
   * Initialize core portal systems
   */
  async initializeCoreSystems() {
    console.log('🔧 Initializing Core Portal Systems...');

    // Initialize Portal Master with all systems
    this.portalMaster = new PortalMaster({
      canvas: this.ui.canvas,
      enableDebug: this.options.enableDebugMode,
      quality: this.options.quality,
      enableCompass: true,
      enableDestinations: true,
      enableTransitions: true,
      enableInteractions: true,
      enableHUD: true,
      enableAtmosphere: true,
      enableEffects: true
    });

    await this.portalMaster.initialize();
    console.log('✅ Portal Master initialized');
  }

  /**
   * Initialize performance optimization
   */
  async initializePerformanceOptimization() {
    console.log('⚡ Initializing Performance Optimization...');

    this.performanceOptimizer = new PerformanceOptimizer(this.portalMaster.foundation, {
      enableRealTimeOptimization: true,
      enableMemoryManagement: true,
      enableGPUOptimization: true,
      enableBatteryOptimization: true,
      enableThermalThrottling: true,
      debugMode: this.options.enableDebugMode
    });

    await this.performanceOptimizer.initialize();
    console.log('✅ Performance Optimizer ready');
  }

  /**
   * Initialize AI integration
   */
  async initializeAIIntegration() {
    console.log('🤖 Initializing AI Integration...');

    this.aiPersonalityBridge = new AIPersonalityBridge(this.portalMaster, {
      enablePersonalityReflection: true,
      enableContextualResponses: true,
      enableEmotionalEffects: true,
      enableMemoryIntegration: true,
      enableNarrativeProgression: true,
      debugMode: this.options.enableDebugMode
    });

    await this.aiPersonalityBridge.initialize();
    console.log('✅ AI Personality Bridge connected');
  }

  /**
   * Initialize deployment optimization
   */
  async initializeDeploymentOptimization() {
    console.log('🚀 Initializing Deployment Optimization...');

    this.vercelDeployment = new VercelDeployment(this.portalMaster, {
      enableEdgeFunctions: true,
      enableCDNOptimization: true,
      enableProgressiveLoading: true,
      enableServiceWorker: true,
      enableAnalytics: true,
      enableRUM: true,
      debugMode: this.options.enableDebugMode
    });

    await this.vercelDeployment.initialize();
    console.log('✅ Vercel Deployment optimized');
  }

  /**
   * Initialize demo scenarios
   */
  initializeDemoScenarios() {
    console.log('🎬 Initializing Demo Scenarios...');

    // Set up scenario automation
    this.options.demoScenarios.forEach((scenarioId, index) => {
      const scenario = this.scenarios[scenarioId];
      if (scenario) {
        scenario.index = index;
        scenario.automated = this.createScenarioAutomation(scenarioId);
      }
    });

    console.log(`✅ ${this.options.demoScenarios.length} scenarios ready`);
  }

  createScenarioAutomation(scenarioId) {
    const scenario = this.scenarios[scenarioId];
    const automation = [];

    scenario.actions.forEach((action, index) => {
      const delay = (index * scenario.duration) / scenario.actions.length;
      automation.push({
        action,
        delay,
        execute: () => this.executeScenarioAction(scenarioId, action)
      });
    });

    return automation;
  }

  /**
   * Initialize demo interface
   */
  initializeDemoInterface() {
    console.log('🖥️ Initializing Demo Interface...');

    // Set up control event listeners
    this.setupControlEventListeners();

    // Initialize scenario display
    this.updateScenarioDisplay();

    // Set up keyboard shortcuts
    this.setupKeyboardShortcuts();

    console.log('✅ Demo interface ready');
  }

  setupControlEventListeners() {
    // Play/Pause button
    const playPauseBtn = document.getElementById('play-pause');
    if (playPauseBtn) {
      playPauseBtn.addEventListener('click', () => this.togglePlayPause());
    }

    // Scenario navigation
    const nextBtn = document.getElementById('next-scenario');
    const prevBtn = document.getElementById('prev-scenario');
    if (nextBtn) nextBtn.addEventListener('click', () => this.nextScenario());
    if (prevBtn) prevBtn.addEventListener('click', () => this.previousScenario());

    // Restart button
    const restartBtn = document.getElementById('restart-demo');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => this.restartDemo());
    }

    // Quality selector
    const qualitySelect = document.getElementById('quality-select');
    if (qualitySelect) {
      qualitySelect.addEventListener('change', (e) => {
        this.setQuality(e.target.value);
      });
    }

    // Volume control
    const volumeSlider = document.getElementById('volume-slider');
    if (volumeSlider) {
      volumeSlider.addEventListener('input', (e) => {
        this.setVolume(e.target.value / 100);
      });
    }

    // Start demo button (onboarding)
    const startBtn = document.getElementById('start-demo');
    if (startBtn) {
      startBtn.addEventListener('click', () => this.startDemo());
    }

    // Debug controls
    if (this.options.enableDebugMode) {
      this.setupDebugControls();
    }

    // Accessibility controls
    if (this.accessibility.enabled) {
      this.setupAccessibilityControls();
    }
  }

  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (event) => {
      if (!this.demoState.isRunning) return;

      switch (event.code) {
        case 'Space':
          event.preventDefault();
          this.togglePlayPause();
          break;
        case 'ArrowRight':
          event.preventDefault();
          this.nextScenario();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          this.previousScenario();
          break;
        case 'KeyR':
          if (event.ctrlKey) {
            event.preventDefault();
            this.restartDemo();
          }
          break;
        case 'KeyD':
          if (event.ctrlKey) {
            event.preventDefault();
            this.toggleDebugMode();
          }
          break;
        case 'Escape':
          this.showControls();
          break;
      }
    });
  }

  /**
   * Demo execution methods
   */
  async startDemo() {
    if (this.demoState.isRunning) return;

    console.log('▶️ Starting Portal Demo Experience...');

    try {
      // Hide onboarding
      this.hideOnboarding();

      // Start all systems
      this.portalMaster.start();
      this.performanceOptimizer.start();
      this.aiPersonalityBridge.start();
      this.vercelDeployment.start();

      // Start benchmarking
      if (this.benchmark.enabled) {
        this.startBenchmarking();
      }

      // Show controls
      this.showControls();

      // Start first scenario
      this.demoState.isRunning = true;
      this.demoState.scenarioIndex = 0;
      await this.executeScenario(this.options.demoScenarios[0]);

      console.log('🎬 Demo experience started!');

      // Announce to screen readers
      this.announceToScreenReader('Portal demo started. Use arrow keys to navigate scenarios.');

    } catch (error) {
      console.error('Demo start failed:', error);
      this.showErrorOverlay(error);
    }
  }

  async executeScenario(scenarioId) {
    const scenario = this.scenarios[scenarioId];
    if (!scenario) return;

    console.log(`🎬 Executing scenario: ${scenario.name}`);
    
    this.demoState.currentScenario = scenarioId;
    this.updateScenarioDisplay();
    this.announceToScreenReader(`Starting ${scenario.name}: ${scenario.description}`);

    // Execute automated actions
    if (this.automation.enabled && scenario.automated) {
      this.executeAutomatedScenario(scenario);
    }

    // Set up scenario completion timer
    this.automation.scenarioTimer = setTimeout(() => {
      this.completeScenario();
    }, scenario.duration);
  }

  executeAutomatedScenario(scenario) {
    scenario.automated.forEach(automation => {
      const timer = setTimeout(() => {
        automation.execute();
      }, automation.delay);
      
      this.automation.timers.push(timer);
    });
  }

  executeScenarioAction(scenarioId, action) {
    console.log(`🎭 Executing action: ${action} for ${scenarioId}`);

    switch (action) {
      case 'camera-approach':
        this.animateCameraApproach();
        break;
      case 'portal-activation':
        this.triggerPortalActivation();
        break;
      case 'energy-surge':
        this.triggerEnergySurge();
        break;
      case 'compass-reveal':
        this.revealCompass();
        break;
      case 'destination-selection':
        this.selectRandomDestination();
        break;
      case 'reality-transition':
        this.triggerRealityTransition();
        break;
      case 'user-interaction':
        this.simulateUserInteraction();
        break;
      case 'cosmic-collapse':
        this.triggerCosmicCollapse();
        break;
      case 'reality-rebuild':
        this.triggerRealityRebuild();
        break;
      case 'ai-awakening':
        this.triggerAIAwakening();
        break;
      case 'personality-reflection':
        this.triggerPersonalityReflection();
        break;
      case 'contextual-response':
        this.triggerContextualResponse();
        break;
      // Add more actions as needed...
      default:
        console.log(`Unknown action: ${action}`);
    }

    // Record action for analytics
    this.recordDemoEvent('scenario-action', { scenarioId, action });
  }

  completeScenario() {
    const currentScenario = this.scenarios[this.demoState.currentScenario];
    console.log(`✅ Scenario completed: ${currentScenario?.name}`);

    // Clear automation timers
    this.clearAutomationTimers();

    // Auto-advance to next scenario if enabled
    if (this.automation.enabled && this.demoState.scenarioIndex < this.options.demoScenarios.length - 1) {
      setTimeout(() => this.nextScenario(), 2000);
    }
  }

  nextScenario() {
    if (this.demoState.scenarioIndex < this.options.demoScenarios.length - 1) {
      this.demoState.scenarioIndex++;
      const nextScenarioId = this.options.demoScenarios[this.demoState.scenarioIndex];
      this.executeScenario(nextScenarioId);
    } else {
      this.completeDemoExperience();
    }
  }

  previousScenario() {
    if (this.demoState.scenarioIndex > 0) {
      this.demoState.scenarioIndex--;
      const prevScenarioId = this.options.demoScenarios[this.demoState.scenarioIndex];
      this.executeScenario(prevScenarioId);
    }
  }

  completeDemoExperience() {
    console.log('🌟 Demo experience completed!');
    
    this.announceToScreenReader('Demo experience completed! Thank you for exploring the cosmic portal.');
    
    // Show completion overlay
    this.showCompletionOverlay();

    // Generate performance report
    if (this.benchmark.enabled) {
      this.generatePerformanceReport();
    }
  }

  /**
   * Control methods
   */
  togglePlayPause() {
    if (this.automation.enabled) {
      this.automation.enabled = false;
      this.clearAutomationTimers();
      this.announceToScreenReader('Demo paused');
    } else {
      this.automation.enabled = true;
      this.announceToScreenReader('Demo resumed');
    }
    this.updatePlayPauseButton();
  }

  restartDemo() {
    console.log('🔄 Restarting demo...');
    
    this.clearAutomationTimers();
    this.demoState.scenarioIndex = 0;
    this.executeScenario(this.options.demoScenarios[0]);
    
    this.announceToScreenReader('Demo restarted');
  }

  setQuality(quality) {
    if (this.portalMaster && this.portalMaster.foundation) {
      this.portalMaster.foundation.qualityLevel = quality;
      this.portalMaster.foundation.updateQualitySettings();
      
      console.log(`🎯 Quality set to: ${quality}`);
      this.announceToScreenReader(`Quality changed to ${quality}`);
    }
  }

  setVolume(volume) {
    this.audio.volume = Math.max(0, Math.min(1, volume));
    
    if (this.audio.context && this.audio.narrator) {
      this.audio.narrator.volume = this.audio.volume;
    }
    
    console.log(`🔊 Volume set to: ${(volume * 100).toFixed(0)}%`);
  }

  /**
   * UI update methods
   */
  updateScenarioDisplay() {
    const scenario = this.scenarios[this.demoState.currentScenario];
    if (!scenario) return;

    const titleEl = document.getElementById('scenario-title');
    const descEl = document.getElementById('scenario-description');
    const progressEl = document.getElementById('scenario-progress');

    if (titleEl) titleEl.textContent = scenario.name;
    if (descEl) descEl.textContent = scenario.description;
    
    // Update progress bar
    if (progressEl) {
      const progress = (this.demoState.scenarioIndex / this.demoState.totalScenarios) * 100;
      progressEl.style.width = `${progress}%`;
    }
  }

  updatePlayPauseButton() {
    const btn = document.getElementById('play-pause');
    if (btn) {
      btn.textContent = this.automation.enabled ? '⏸ Pause' : '▶ Play';
    }
  }

  /**
   * Overlay management
   */
  showLoadingOverlay() {
    this.ui.overlays.loading?.classList.add('visible');
  }

  hideLoadingOverlay() {
    this.ui.overlays.loading?.classList.remove('visible');
  }

  showOnboarding() {
    this.ui.overlays.onboarding?.classList.add('visible');
  }

  hideOnboarding() {
    this.ui.overlays.onboarding?.classList.remove('visible');
    this.demoState.userOnboarded = true;
  }

  showControls() {
    this.ui.overlays.controls?.classList.add('visible');
  }

  hideControls() {
    this.ui.overlays.controls?.classList.remove('visible');
  }

  showErrorOverlay(error) {
    const errorOverlay = this.createOverlay('error', `
      <div class="error-content">
        <h2>🚨 System Error</h2>
        <p>The cosmic portal encountered an error:</p>
        <code>${error.message}</code>
        <button onclick="location.reload()">Restart Portal</button>
      </div>
    `);
  }

  showCompletionOverlay() {
    const completionOverlay = this.createOverlay('completion', `
      <div class="completion-content">
        <h2>🌟 Transcendence Complete</h2>
        <p>You have experienced the full power of the cosmic portal!</p>
        <div class="completion-stats">
          <div>Total Experience Time: ${this.getExperienceTime()}</div>
          <div>Scenarios Completed: ${this.demoState.totalScenarios}</div>
          <div>Reality Collapses Witnessed: ${this.getCollapseCount()}</div>
        </div>
        <button id="restart-complete">Experience Again</button>
        <button id="share-experience">Share Experience</button>
      </div>
    `);

    // Set up completion buttons
    const restartBtn = document.getElementById('restart-complete');
    const shareBtn = document.getElementById('share-experience');
    
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        completionOverlay.remove();
        this.restartDemo();
      });
    }
    
    if (shareBtn) {
      shareBtn.addEventListener('click', () => this.shareExperience());
    }
  }

  /**
   * Utility methods
   */
  clearAutomationTimers() {
    this.automation.timers.forEach(timer => clearTimeout(timer));
    this.automation.timers = [];
    
    if (this.automation.scenarioTimer) {
      clearTimeout(this.automation.scenarioTimer);
      this.automation.scenarioTimer = null;
    }
  }

  recordDemoEvent(type, data) {
    this.events.systemEvents.push({
      timestamp: Date.now(),
      type,
      data
    });
  }

  announceToScreenReader(message) {
    if (this.accessibility.screenReaderEnabled) {
      const announcements = document.getElementById('announcements');
      if (announcements) {
        announcements.textContent = message;
      }
      
      this.accessibility.announcements.push({
        timestamp: Date.now(),
        message
      });
    }
  }

  getExperienceTime() {
    if (this.benchmark.startTime) {
      const duration = Date.now() - this.benchmark.startTime;
      return `${Math.floor(duration / 60000)}:${Math.floor((duration % 60000) / 1000).toString().padStart(2, '0')}`;
    }
    return '--:--';
  }

  getCollapseCount() {
    return this.events.systemEvents.filter(e => e.type === 'cosmic-collapse').length;
  }

  /**
   * Public API methods
   */
  getDemoState() {
    return {
      ...this.demoState,
      currentScenario: this.scenarios[this.demoState.currentScenario],
      progress: this.demoState.scenarioIndex / this.demoState.totalScenarios,
      experienceTime: this.getExperienceTime()
    };
  }

  getSystemsStatus() {
    return {
      portalMaster: this.portalMaster?.getSystemStatus?.() || null,
      performanceOptimizer: this.performanceOptimizer?.getPerformanceStats?.() || null,
      aiPersonalityBridge: this.aiPersonalityBridge?.getBridgeState?.() || null,
      vercelDeployment: this.vercelDeployment?.getDeploymentInfo?.() || null
    };
  }

  /**
   * Start the demo system
   */
  start() {
    if (!this.demoState.isInitialized) {
      throw new Error('Portal Demo must be initialized before starting');
    }

    console.log('🎬 Portal Demo system ready for user interaction');
    return true;
  }

  /**
   * Stop the demo system
   */
  stop() {
    console.log('⏹️ Stopping Portal Demo...');

    this.clearAutomationTimers();
    this.demoState.isRunning = false;

    // Stop all systems
    if (this.portalMaster) this.portalMaster.stop();
    if (this.performanceOptimizer) this.performanceOptimizer.stop();
    if (this.aiPersonalityBridge) this.aiPersonalityBridge.stop();
    if (this.vercelDeployment) this.vercelDeployment.stop();
  }

  /**
   * Cleanup and disposal
   */
  dispose() {
    console.log('🧹 Disposing Portal Demo...');

    this.stop();

    // Dispose all systems
    if (this.portalMaster) this.portalMaster.dispose();
    if (this.performanceOptimizer) this.performanceOptimizer.dispose();
    if (this.aiPersonalityBridge) this.aiPersonalityBridge.dispose();
    if (this.vercelDeployment) this.vercelDeployment.dispose();

    // Clean up UI
    if (this.ui.container && this.ui.container.parentNode) {
      this.ui.container.parentNode.removeChild(this.ui.container);
    }

    console.log('✅ Portal Demo disposed - Reality restored');
  }

  // Placeholder methods for specialized demo features
  initializeAccessibilityFeatures() { /* Implement accessibility features */ }
  initializeBenchmarking() { /* Implement benchmarking system */ }
  initializeAudioSystem() { /* Implement audio/narration system */ }
  initializeEventTracking() { /* Implement event tracking */ }
  setupDebugControls() { /* Implement debug controls */ }
  setupAccessibilityControls() { /* Implement accessibility controls */ }
  startBenchmarking() { /* Start performance benchmarking */ }
  generatePerformanceReport() { /* Generate performance report */ }
  toggleDebugMode() { /* Toggle debug mode */ }
  shareExperience() { /* Share demo experience */ }
  
  // Scenario action methods
  animateCameraApproach() { /* Animate camera approaching portal */ }
  triggerPortalActivation() { /* Trigger portal activation */ }
  triggerEnergySurge() { /* Trigger energy surge effect */ }
  revealCompass() { /* Reveal navigation compass */ }
  selectRandomDestination() { /* Select random destination */ }
  triggerRealityTransition() { /* Trigger reality transition */ }
  simulateUserInteraction() { /* Simulate user interaction */ }
  triggerCosmicCollapse() { /* Trigger cosmic collapse */ }
  triggerRealityRebuild() { /* Trigger reality rebuild */ }
  triggerAIAwakening() { /* Trigger AI awakening */ }
  triggerPersonalityReflection() { /* Trigger personality reflection */ }
  triggerContextualResponse() { /* Trigger contextual AI response */ }
}

export default PortalDemo;