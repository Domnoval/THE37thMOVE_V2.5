/**
 * WebGL Foundation - Core Three.js Infrastructure
 * THE37thMOVE Cosmic Portal Project
 * 
 * Provides the foundational Three.js scene setup that all other agents will build upon.
 * Optimized for cosmic portal with stone iris and glow effects.
 * Target: 60fps desktop, 30fps+ mobile with adaptive quality.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { PerformanceMonitor } from '../utils/performance-monitor.js';
import { DeviceDetection } from '../utils/device-detection.js';
import { FallbackSystem } from '../utils/fallback-system.js';
import { QUALITY_SETTINGS } from '../config/quality-settings.js';

export class WebGLFoundation {
  constructor(options = {}) {
    this.options = {
      canvas: options.canvas,
      width: options.width || window.innerWidth,
      height: options.height || window.innerHeight,
      enableControls: options.enableControls !== false,
      enablePostProcessing: options.enablePostProcessing !== false,
      debug: options.debug || false,
      ...options
    };

    // Core Three.js components
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;

    // System components
    this.performanceMonitor = new PerformanceMonitor();
    this.deviceDetection = new DeviceDetection();
    this.fallbackSystem = new FallbackSystem();

    // State management
    this.isInitialized = false;
    this.isRunning = false;
    this.qualityLevel = 'high';
    this.assets = new Map();
    this.loadingManager = new THREE.LoadingManager();

    // Animation and timing
    this.clock = new THREE.Clock();
    this.animationId = null;
    this.frameCallbacks = [];

    // Event handling
    this.eventListeners = [];

    // Initialize the foundation
    this.init();
  }

  /**
   * Initialize the WebGL foundation
   */
  async init() {
    try {
      console.log('🚀 Initializing WebGL Foundation for THE37thMOVE...');

      // Check WebGL support
      if (!this.fallbackSystem.checkWebGLSupport()) {
        throw new Error('WebGL not supported');
      }

      // Detect device capabilities
      await this.deviceDetection.analyze();
      this.qualityLevel = this.deviceDetection.getRecommendedQuality();

      console.log(`📱 Device detected: ${this.deviceDetection.deviceType}, Quality: ${this.qualityLevel}`);

      // Initialize Three.js components
      this.initScene();
      this.initCamera();
      this.initRenderer();
      this.initLighting();
      
      if (this.options.enableControls) {
        this.initControls();
      }

      // Setup performance monitoring
      this.performanceMonitor.init();
      this.setupPerformanceCallbacks();

      // Setup event listeners
      this.setupEventListeners();

      // Setup loading manager
      this.setupLoadingManager();

      this.isInitialized = true;
      console.log('✅ WebGL Foundation initialized successfully');

      // Dispatch initialization complete event
      this.dispatchEvent('foundation-ready', {
        qualityLevel: this.qualityLevel,
        deviceCapabilities: this.deviceDetection.capabilities
      });

    } catch (error) {
      console.error('❌ WebGL Foundation initialization failed:', error);
      await this.fallbackSystem.activate(error);
      throw error;
    }
  }

  /**
   * Initialize the Three.js scene
   */
  initScene() {
    this.scene = new THREE.Scene();
    
    // Set background for cosmic theme - deep space gradient
    const gradientTexture = this.createCosmicGradient();
    this.scene.background = gradientTexture;
    
    // Enable fog for mystical depth
    this.scene.fog = new THREE.Fog(0x0a0a1a, 50, 200);

    console.log('🌌 Scene initialized with cosmic background');
  }

  /**
   * Initialize the camera with cosmic portal optimized settings
   */
  initCamera() {
    const aspect = this.options.width / this.options.height;
    
    // PerspectiveCamera optimized for portal viewing
    this.camera = new THREE.PerspectiveCamera(
      75, // FOV - wide enough for immersive portal experience
      aspect,
      0.1, // Near plane
      1000 // Far plane - sufficient for cosmic depth
    );

    // Position camera for optimal portal viewing
    this.camera.position.set(0, 0, 5);
    this.camera.lookAt(0, 0, 0);

    console.log('📷 Camera initialized for cosmic portal viewing');
  }

  /**
   * Initialize the WebGL renderer with performance optimizations
   */
  initRenderer() {
    const quality = QUALITY_SETTINGS[this.qualityLevel];
    
    const rendererOptions = {
      canvas: this.options.canvas,
      alpha: true,
      antialias: quality.antialias,
      powerPreference: this.deviceDetection.isMobile ? 'low-power' : 'high-performance',
      failIfMajorPerformanceCaveat: false,
      preserveDrawingBuffer: false,
      premultipliedAlpha: false,
      stencil: false,
      depth: true
    };

    this.renderer = new THREE.WebGLRenderer(rendererOptions);
    
    // Configure renderer for cosmic portal aesthetics
    this.renderer.setSize(this.options.width, this.options.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality.maxPixelRatio));
    
    // Enable shadows for mystical lighting effects
    this.renderer.shadowMap.enabled = quality.shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // Color space and tone mapping for cosmic visuals
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    // Performance optimizations
    this.renderer.info.autoReset = false;
    
    console.log(`🎨 Renderer initialized (Quality: ${this.qualityLevel}, Shadows: ${quality.shadows})`);
  }

  /**
   * Initialize lighting system optimized for mystical atmosphere
   */
  initLighting() {
    const quality = QUALITY_SETTINGS[this.qualityLevel];

    // Ambient light for overall cosmic glow
    const ambientLight = new THREE.AmbientLight(0x4a4a6a, 0.3);
    this.scene.add(ambientLight);

    // Main directional light (cosmic sun)
    const mainLight = new THREE.DirectionalLight(0xffa500, 0.8); // Orange cosmic glow
    mainLight.position.set(10, 10, 5);
    mainLight.castShadow = quality.shadows;
    
    if (quality.shadows) {
      mainLight.shadow.mapSize.width = quality.shadowMapSize;
      mainLight.shadow.mapSize.height = quality.shadowMapSize;
      mainLight.shadow.camera.near = 0.1;
      mainLight.shadow.camera.far = 50;
      mainLight.shadow.camera.left = -10;
      mainLight.shadow.camera.right = 10;
      mainLight.shadow.camera.top = 10;
      mainLight.shadow.camera.bottom = -10;
    }
    
    this.scene.add(mainLight);

    // Rim light for stone iris definition
    const rimLight = new THREE.DirectionalLight(0x6a5acd, 0.4); // Purple cosmic accent
    rimLight.position.set(-5, 0, 10);
    this.scene.add(rimLight);

    // Point lights for mystical glows (if quality allows)
    if (quality.dynamicLights > 0) {
      const glowLight1 = new THREE.PointLight(0xff6b35, 0.5, 15); // Orange glow
      glowLight1.position.set(3, 3, 3);
      this.scene.add(glowLight1);

      if (quality.dynamicLights > 1) {
        const glowLight2 = new THREE.PointLight(0x4ecdc4, 0.3, 12); // Cyan mystic glow
        glowLight2.position.set(-3, -2, 4);
        this.scene.add(glowLight2);
      }
    }

    console.log(`💡 Lighting system initialized (${quality.dynamicLights} dynamic lights)`);
  }

  /**
   * Initialize orbital controls for cosmic navigation
   */
  initControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    
    // Configure controls for portal navigation
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.screenSpacePanning = false;
    
    // Limit controls for focused portal experience
    this.controls.minDistance = 2;
    this.controls.maxDistance = 15;
    this.controls.maxPolarAngle = Math.PI * 0.75;
    
    // Smooth rotation for mystical feel
    this.controls.rotateSpeed = this.deviceDetection.isMobile ? 0.3 : 0.5;
    this.controls.zoomSpeed = 0.8;
    this.controls.panSpeed = 0.8;

    console.log('🎮 Orbital controls initialized for cosmic navigation');
  }

  /**
   * Create cosmic gradient background
   */
  createCosmicGradient() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext('2d');

    // Create cosmic gradient
    const gradient = context.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, '#0a0a1a'); // Deep space
    gradient.addColorStop(0.5, '#1a1a3a'); // Mid space
    gradient.addColorStop(1, '#2d1b69'); // Cosmic purple

    context.fillStyle = gradient;
    context.fillRect(0, 0, 512, 512);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    
    return texture;
  }

  /**
   * Setup performance monitoring callbacks
   */
  setupPerformanceCallbacks() {
    this.performanceMonitor.onQualityChange = (newQuality) => {
      console.log(`🎯 Quality adjusted: ${this.qualityLevel} -> ${newQuality}`);
      this.qualityLevel = newQuality;
      this.updateQualitySettings();
    };

    this.performanceMonitor.onMemoryWarning = (usage) => {
      console.warn(`⚠️ Memory usage high: ${usage}MB`);
      this.dispatchEvent('memory-warning', { usage });
    };
  }

  /**
   * Setup event listeners for window resize and visibility
   */
  setupEventListeners() {
    const handleResize = () => {
      if (!this.isInitialized) return;

      this.options.width = window.innerWidth;
      this.options.height = window.innerHeight;

      this.camera.aspect = this.options.width / this.options.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(this.options.width, this.options.height);

      this.dispatchEvent('resize', {
        width: this.options.width,
        height: this.options.height
      });
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        this.pause();
      } else {
        this.resume();
      }
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    this.eventListeners.push(
      () => window.removeEventListener('resize', handleResize),
      () => document.removeEventListener('visibilitychange', handleVisibilityChange)
    );
  }

  /**
   * Setup loading manager for asset tracking
   */
  setupLoadingManager() {
    this.loadingManager.onStart = (url, itemsLoaded, itemsTotal) => {
      console.log(`📦 Loading started: ${itemsLoaded}/${itemsTotal}`);
      this.dispatchEvent('loading-start', { url, itemsLoaded, itemsTotal });
    };

    this.loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
      const progress = itemsLoaded / itemsTotal;
      this.dispatchEvent('loading-progress', { url, itemsLoaded, itemsTotal, progress });
    };

    this.loadingManager.onLoad = () => {
      console.log('✅ All assets loaded');
      this.dispatchEvent('loading-complete');
    };

    this.loadingManager.onError = (url) => {
      console.error(`❌ Asset loading failed: ${url}`);
      this.dispatchEvent('loading-error', { url });
    };
  }

  /**
   * Start the render loop
   */
  start() {
    if (!this.isInitialized) {
      throw new Error('Foundation not initialized. Call init() first.');
    }

    if (this.isRunning) {
      console.warn('WebGL Foundation is already running');
      return;
    }

    this.isRunning = true;
    this.performanceMonitor.start();
    this.animate();

    console.log('▶️ WebGL Foundation started');
    this.dispatchEvent('started');
  }

  /**
   * Stop the render loop
   */
  stop() {
    if (!this.isRunning) return;

    this.isRunning = false;
    this.performanceMonitor.stop();
    
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    console.log('⏹️ WebGL Foundation stopped');
    this.dispatchEvent('stopped');
  }

  /**
   * Pause the render loop (preserves state)
   */
  pause() {
    if (!this.isRunning) return;
    
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    
    this.dispatchEvent('paused');
  }

  /**
   * Resume the render loop
   */
  resume() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    this.animate();
    
    this.dispatchEvent('resumed');
  }

  /**
   * Main animation loop
   */
  animate() {
    if (!this.isRunning) return;

    this.animationId = requestAnimationFrame(() => this.animate());

    const deltaTime = this.clock.getDelta();
    const elapsedTime = this.clock.getElapsedTime();

    // Update controls
    if (this.controls) {
      this.controls.update();
    }

    // Update performance monitor
    this.performanceMonitor.update();

    // Execute frame callbacks
    this.frameCallbacks.forEach(callback => {
      try {
        callback(deltaTime, elapsedTime);
      } catch (error) {
        console.error('Frame callback error:', error);
      }
    });

    // Render the scene
    this.renderer.render(this.scene, this.camera);

    // Reset renderer info for next frame
    this.renderer.info.reset();
  }

  /**
   * Add a callback to be executed every frame
   */
  addFrameCallback(callback) {
    if (typeof callback !== 'function') {
      throw new Error('Frame callback must be a function');
    }
    this.frameCallbacks.push(callback);
    return () => this.removeFrameCallback(callback);
  }

  /**
   * Remove a frame callback
   */
  removeFrameCallback(callback) {
    const index = this.frameCallbacks.indexOf(callback);
    if (index > -1) {
      this.frameCallbacks.splice(index, 1);
    }
  }

  /**
   * Update quality settings
   */
  updateQualitySettings() {
    const quality = QUALITY_SETTINGS[this.qualityLevel];
    
    // Update pixel ratio
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality.maxPixelRatio));
    
    // Update shadows
    this.renderer.shadowMap.enabled = quality.shadows;
    
    console.log(`🎯 Quality settings updated: ${this.qualityLevel}`);
  }

  /**
   * Get scene statistics
   */
  getStats() {
    return {
      isInitialized: this.isInitialized,
      isRunning: this.isRunning,
      qualityLevel: this.qualityLevel,
      performance: this.performanceMonitor.getStats(),
      renderer: {
        drawCalls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles,
        points: this.renderer.info.render.points,
        lines: this.renderer.info.render.lines
      },
      memory: {
        geometries: this.renderer.info.memory.geometries,
        textures: this.renderer.info.memory.textures
      }
    };
  }

  /**
   * Dispose of all resources
   */
  dispose() {
    console.log('🧹 Disposing WebGL Foundation...');

    this.stop();

    // Dispose of controls
    if (this.controls) {
      this.controls.dispose();
    }

    // Dispose of renderer
    if (this.renderer) {
      this.renderer.dispose();
    }

    // Dispose of assets
    this.assets.forEach(asset => {
      if (asset.dispose) asset.dispose();
    });
    this.assets.clear();

    // Remove event listeners
    this.eventListeners.forEach(removeListener => removeListener());
    this.eventListeners = [];

    // Dispose performance monitor
    this.performanceMonitor.dispose();

    this.isInitialized = false;
    console.log('✅ WebGL Foundation disposed');
  }

  /**
   * Dispatch custom events
   */
  dispatchEvent(type, data = {}) {
    const event = new CustomEvent(`webgl-foundation:${type}`, {
      detail: data
    });
    window.dispatchEvent(event);
  }

  /**
   * Add event listener for foundation events
   */
  addEventListener(type, callback) {
    const eventType = type.startsWith('webgl-foundation:') ? type : `webgl-foundation:${type}`;
    window.addEventListener(eventType, callback);
    return () => window.removeEventListener(eventType, callback);
  }
}

export default WebGLFoundation;