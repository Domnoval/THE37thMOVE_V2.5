/**
 * Destination Manager - Six Cosmic Environment System
 * THE37thMOVE Cosmic Portal Project
 * 
 * Manages six cosmic environment definitions (Portal, Gallery, About, Workshop, Store, Archive),
 * dynamic loading and unloading of environment assets, state management for user location
 * and navigation history, bookmark system, deep-linking, and analytics integration.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { QUALITY_SETTINGS } from '../config/quality-settings.js';

export class DestinationManager {
  constructor(foundation, options = {}) {
    this.foundation = foundation;
    this.options = {
      enableDynamicLoading: options.enableDynamicLoading !== false,
      enableBookmarks: options.enableBookmarks !== false,
      enableDeepLinking: options.enableDeepLinking !== false,
      enableAnalytics: options.enableAnalytics !== false,
      preloadDistance: options.preloadDistance || 2, // Preload adjacent environments
      unloadDistance: options.unloadDistance || 3, // Unload distant environments
      transitionBuffer: options.transitionBuffer || 1000, // ms
      quality: options.quality || foundation?.qualityLevel || 'high',
      ...options
    };

    if (!foundation) {
      throw new Error('Destination Manager requires a WebGL Foundation instance');
    }

    this.quality = QUALITY_SETTINGS[this.options.quality];
    this.scene = foundation.scene;
    this.camera = foundation.camera;
    this.renderer = foundation.renderer;

    // Destination definitions
    this.destinations = this.initializeDestinations();
    
    // State management
    this.currentDestination = null;
    this.previousDestination = null;
    this.isTransitioning = false;
    this.transitionStartTime = 0;
    this.navigationHistory = [];
    this.bookmarks = new Map();
    
    // Asset management
    this.loadedEnvironments = new Map();
    this.loadingQueue = [];
    this.isLoading = false;
    this.preloadedEnvironments = new Set();
    
    // Environment groups for organization
    this.environmentGroups = new Map();
    
    // Deep linking state
    this.urlParams = new URLSearchParams(window.location.search);
    this.hashParams = new URLSearchParams(window.location.hash.substring(1));
    
    // Analytics tracking
    this.analytics = {
      visitCounts: new Map(),
      timeSpent: new Map(),
      sessionStart: performance.now(),
      lastLocationChange: performance.now()
    };
    
    // Performance metrics
    this.performanceMetrics = {
      loadedAssets: 0,
      memoryUsage: 0,
      loadingTime: 0,
      transitionCount: 0
    };
    
    // Event callbacks
    this.onDestinationChange = null;
    this.onEnvironmentLoaded = null;
    this.onEnvironmentUnloaded = null;
    this.onBookmarkAdded = null;
    this.onNavigationUpdate = null;
    
    this.init();
  }

  async init() {
    try {
      console.log('🗺️ Initializing Destination Manager...');
      
      this.initializeEnvironmentGroups();
      if (this.options.enableDeepLinking) {
        this.setupDeepLinking();
      }
      if (this.options.enableBookmarks) {
        this.loadBookmarks();
      }
      this.setupHistoryManagement();
      this.setupAnalytics();
      
      // Set initial destination
      await this.setInitialDestination();
      
      // Start preloading system
      if (this.options.enableDynamicLoading) {
        this.startPreloadingSystem();
      }
      
      console.log('🗺️ Destination Manager initialized successfully');
      
    } catch (error) {
      console.error('❌ Destination Manager initialization failed:', error);
      throw error;
    }
  }

  initializeDestinations() {
    return {
      portal: {
        id: 'portal',
        name: 'Portal Gate',
        description: 'The Central Portal - Gateway to All Realms',
        rune: 'ᚷ', // Gebo - gift, balance
        category: 'hub',
        position: new THREE.Vector3(0, 0, 0),
        cameraPosition: new THREE.Vector3(0, 0, 5),
        lookAtTarget: new THREE.Vector3(0, 0, 0),
        ambientColor: 0x4ECDC4,
        fogColor: 0x0a0a1a,
        fogDensity: 0.02,
        lightingConfig: {
          ambient: { color: 0x4a4a6a, intensity: 0.3 },
          directional: { color: 0xffa500, intensity: 0.8, position: new THREE.Vector3(10, 10, 5) },
          point: [
            { color: 0xff6b35, intensity: 0.5, position: new THREE.Vector3(3, 3, 3), distance: 15 }
          ]
        },
        assets: {
          models: [],
          textures: [],
          audio: ['portal-ambient.ogg', 'portal-activation.wav'],
          shaders: ['portal-void', 'energy-flow']
        },
        metadata: {
          priority: 'critical',
          loadOrder: 1,
          preloadAlways: true,
          unloadNever: true
        }
      },
      
      gallery: {
        id: 'gallery',
        name: 'Art Sanctum',
        description: 'Gallery of Cosmic Visions and Sacred Art',
        rune: 'ᚨ', // Ansuz - divine breath, communication
        category: 'content',
        position: new THREE.Vector3(20, 0, 0),
        cameraPosition: new THREE.Vector3(10, 5, 10),
        lookAtTarget: new THREE.Vector3(0, 2, 0),
        ambientColor: 0x6A5ACD,
        fogColor: 0x1a1a3a,
        fogDensity: 0.015,
        lightingConfig: {
          ambient: { color: 0x5a5a8a, intensity: 0.4 },
          directional: { color: 0xffffff, intensity: 0.6, position: new THREE.Vector3(5, 8, 8) },
          point: [
            { color: 0x6a5acd, intensity: 0.4, position: new THREE.Vector3(-3, 4, 2), distance: 12 },
            { color: 0x9370db, intensity: 0.3, position: new THREE.Vector3(3, 2, -3), distance: 10 }
          ]
        },
        assets: {
          models: ['gallery-frame.glb', 'artwork-displays.glb'],
          textures: ['gallery-wall.jpg', 'marble-floor.jpg', 'artwork-01.jpg', 'artwork-02.jpg'],
          audio: ['gallery-ambient.ogg', 'footsteps-marble.wav'],
          shaders: ['marble-material', 'frame-gold']
        },
        metadata: {
          priority: 'high',
          loadOrder: 2,
          preloadAlways: false,
          unloadNever: false
        }
      },
      
      workshop: {
        id: 'workshop',
        name: 'Creation Forge',
        description: 'Workshop of Digital Alchemy and Code Magic',
        rune: 'ᚦ', // Thurisaz - giant, force, transformation
        category: 'interactive',
        position: new THREE.Vector3(-20, 0, 0),
        cameraPosition: new THREE.Vector3(-10, 3, 8),
        lookAtTarget: new THREE.Vector3(0, 1, 0),
        ambientColor: 0xFF6B35,
        fogColor: 0x2a1a0a,
        fogDensity: 0.025,
        lightingConfig: {
          ambient: { color: 0x6a4a2a, intensity: 0.2 },
          directional: { color: 0xff8c42, intensity: 0.9, position: new THREE.Vector3(-8, 6, 4) },
          point: [
            { color: 0xff6b35, intensity: 0.7, position: new THREE.Vector3(-2, 2, 2), distance: 8 },
            { color: 0xffa500, intensity: 0.4, position: new THREE.Vector3(2, 3, -2), distance: 12 },
            { color: 0xff4500, intensity: 0.3, position: new THREE.Vector3(0, 1, 4), distance: 6 }
          ]
        },
        assets: {
          models: ['forge-table.glb', 'tools.glb', 'cauldron.glb'],
          textures: ['forge-stone.jpg', 'metal-worn.jpg', 'fire-embers.jpg'],
          audio: ['forge-fire.ogg', 'hammer-anvil.wav', 'magic-sparkle.wav'],
          shaders: ['fire-flicker', 'molten-metal', 'sparks-particle']
        },
        metadata: {
          priority: 'high',
          loadOrder: 3,
          preloadAlways: false,
          unloadNever: false
        }
      },
      
      about: {
        id: 'about',
        name: 'Origin Story',
        description: 'The Tale of THE37thMOVE - Origins and Purpose',
        rune: 'ᚱ', // Raidho - journey, quest
        category: 'narrative',
        position: new THREE.Vector3(0, 0, 20),
        cameraPosition: new THREE.Vector3(5, 8, -10),
        lookAtTarget: new THREE.Vector3(0, 0, 0),
        ambientColor: 0xFF69B4,
        fogColor: 0x2a1a2a,
        fogDensity: 0.018,
        lightingConfig: {
          ambient: { color: 0x6a5a6a, intensity: 0.35 },
          directional: { color: 0xffc0cb, intensity: 0.7, position: new THREE.Vector3(3, 10, -5) },
          point: [
            { color: 0xff69b4, intensity: 0.5, position: new THREE.Vector3(0, 5, 0), distance: 15 },
            { color: 0xda70d6, intensity: 0.3, position: new THREE.Vector3(-4, 3, 3), distance: 10 }
          ]
        },
        assets: {
          models: ['story-tome.glb', 'cosmic-tree.glb', 'memory-crystals.glb'],
          textures: ['ancient-parchment.jpg', 'cosmic-bark.jpg', 'crystal-formations.jpg'],
          audio: ['story-ambient.ogg', 'page-turn.wav', 'crystal-chime.wav'],
          shaders: ['parchment-aged', 'crystal-refraction', 'memory-glow']
        },
        metadata: {
          priority: 'medium',
          loadOrder: 4,
          preloadAlways: false,
          unloadNever: false
        }
      },
      
      store: {
        id: 'store',
        name: 'Artifact Vault',
        description: 'Sacred Artifacts and Mystical Offerings',
        rune: 'ᚠ', // Fehu - wealth, prosperity
        category: 'commerce',
        position: new THREE.Vector3(0, 0, -20),
        cameraPosition: new THREE.Vector3(-8, 4, -8),
        lookAtTarget: new THREE.Vector3(0, 0, 0),
        ambientColor: 0xFFD700,
        fogColor: 0x2a2a0a,
        fogDensity: 0.012,
        lightingConfig: {
          ambient: { color: 0x8a8a5a, intensity: 0.4 },
          directional: { color: 0xffffff, intensity: 0.8, position: new THREE.Vector3(-4, 8, -4) },
          point: [
            { color: 0xffd700, intensity: 0.6, position: new THREE.Vector3(0, 3, 0), distance: 12 },
            { color: 0xffb347, intensity: 0.4, position: new THREE.Vector3(3, 2, 3), distance: 8 },
            { color: 0xdaa520, intensity: 0.3, position: new THREE.Vector3(-2, 4, -2), distance: 10 }
          ]
        },
        assets: {
          models: ['treasure-chest.glb', 'display-cases.glb', 'golden-artifacts.glb'],
          textures: ['gold-metal.jpg', 'velvet-red.jpg', 'gemstone-collection.jpg'],
          audio: ['treasure-ambient.ogg', 'coins-jingle.wav', 'gem-sparkle.wav'],
          shaders: ['gold-metallic', 'gemstone-facets', 'velvet-soft']
        },
        metadata: {
          priority: 'medium',
          loadOrder: 5,
          preloadAlways: false,
          unloadNever: false
        }
      },
      
      archive: {
        id: 'archive',
        name: 'Memory Codex',
        description: 'Archive of Ancient Wisdom and Future Knowledge',
        rune: 'ᛁ', // Isa - ice, preservation, memory
        category: 'knowledge',
        position: new THREE.Vector3(15, 15, 0),
        cameraPosition: new THREE.Vector3(12, 6, 0),
        lookAtTarget: new THREE.Vector3(0, 3, 0),
        ambientColor: 0x87CEEB,
        fogColor: 0x0a1a2a,
        fogDensity: 0.008,
        lightingConfig: {
          ambient: { color: 0x5a6a8a, intensity: 0.45 },
          directional: { color: 0xe6f3ff, intensity: 0.7, position: new THREE.Vector3(6, 12, 2) },
          point: [
            { color: 0x87ceeb, intensity: 0.4, position: new THREE.Vector3(0, 6, 0), distance: 18 },
            { color: 0xb0e0e6, intensity: 0.3, position: new THREE.Vector3(4, 4, 4), distance: 14 },
            { color: 0x4682b4, intensity: 0.2, position: new THREE.Vector3(-3, 8, -3), distance: 16 }
          ]
        },
        assets: {
          models: ['library-shelves.glb', 'floating-books.glb', 'knowledge-orb.glb'],
          textures: ['ancient-wood.jpg', 'book-leather.jpg', 'parchment-scroll.jpg'],
          audio: ['library-ambient.ogg', 'book-pages.wav', 'knowledge-whisper.wav'],
          shaders: ['ancient-wood-grain', 'floating-text', 'wisdom-glow']
        },
        metadata: {
          priority: 'low',
          loadOrder: 6,
          preloadAlways: false,
          unloadNever: false
        }
      }
    };
  }

  initializeEnvironmentGroups() {
    // Create groups for organized management
    Object.values(this.destinations).forEach(destination => {
      if (!this.environmentGroups.has(destination.category)) {
        const group = new THREE.Group();
        group.name = `Environment_${destination.category}`;
        this.environmentGroups.set(destination.category, group);
        this.scene.add(group);
      }
    });

    console.log('🏗️ Environment groups initialized');
  }

  setupDeepLinking() {
    // Handle initial URL parameters
    const targetDestination = this.urlParams.get('destination') || this.hashParams.get('d');
    if (targetDestination && this.destinations[targetDestination]) {
      this.initialDestination = targetDestination;
    }

    // Setup history API for navigation
    window.addEventListener('popstate', (event) => {
      if (event.state && event.state.destination) {
        this.navigateToDestination(event.state.destination, false);
      }
    });

    console.log('🔗 Deep linking setup complete');
  }

  loadBookmarks() {
    try {
      const savedBookmarks = localStorage.getItem('the37thmove_bookmarks');
      if (savedBookmarks) {
        const bookmarkData = JSON.parse(savedBookmarks);
        bookmarkData.forEach(bookmark => {
          this.bookmarks.set(bookmark.id, {
            ...bookmark,
            timestamp: new Date(bookmark.timestamp)
          });
        });
        console.log(`📑 Loaded ${this.bookmarks.size} bookmarks`);
      }
    } catch (error) {
      console.warn('Failed to load bookmarks:', error);
    }
  }

  setupHistoryManagement() {
    // Initialize navigation history
    this.navigationHistory = [];
    
    // Load history from session storage
    try {
      const savedHistory = sessionStorage.getItem('the37thmove_history');
      if (savedHistory) {
        this.navigationHistory = JSON.parse(savedHistory);
      }
    } catch (error) {
      console.warn('Failed to load navigation history:', error);
    }
  }

  setupAnalytics() {
    if (!this.options.enableAnalytics) return;

    // Initialize visit counts
    Object.keys(this.destinations).forEach(id => {
      this.analytics.visitCounts.set(id, 0);
      this.analytics.timeSpent.set(id, 0);
    });

    // Load analytics from local storage
    try {
      const savedAnalytics = localStorage.getItem('the37thmove_analytics');
      if (savedAnalytics) {
        const analyticsData = JSON.parse(savedAnalytics);
        Object.entries(analyticsData.visitCounts || {}).forEach(([id, count]) => {
          this.analytics.visitCounts.set(id, count);
        });
        Object.entries(analyticsData.timeSpent || {}).forEach(([id, time]) => {
          this.analytics.timeSpent.set(id, time);
        });
      }
    } catch (error) {
      console.warn('Failed to load analytics:', error);
    }

    console.log('📊 Analytics system initialized');
  }

  async setInitialDestination() {
    const initial = this.initialDestination || 'portal';
    await this.navigateToDestination(initial, false);
  }

  startPreloadingSystem() {
    // Start preloading adjacent environments
    setInterval(() => {
      this.updatePreloading();
    }, 5000); // Check every 5 seconds

    console.log('⚡ Preloading system started');
  }

  updatePreloading() {
    if (this.isTransitioning || !this.currentDestination) return;

    const currentDest = this.destinations[this.currentDestination];
    if (!currentDest) return;

    // Determine which environments to preload based on proximity and priority
    const toPreload = this.getEnvironmentsToPreload(currentDest);
    const toUnload = this.getEnvironmentsToUnload(currentDest);

    // Preload environments
    toPreload.forEach(destId => {
      if (!this.loadedEnvironments.has(destId) && !this.preloadedEnvironments.has(destId)) {
        this.preloadEnvironment(destId);
      }
    });

    // Unload distant environments
    toUnload.forEach(destId => {
      if (this.loadedEnvironments.has(destId) && destId !== this.currentDestination) {
        this.unloadEnvironment(destId);
      }
    });
  }

  getEnvironmentsToPreload(currentDest) {
    const toPreload = [];
    
    // Always preload high-priority destinations
    Object.values(this.destinations).forEach(dest => {
      if (dest.metadata.preloadAlways && !this.loadedEnvironments.has(dest.id)) {
        toPreload.push(dest.id);
      }
    });
    
    // Preload by category relationships
    const relatedCategories = this.getRelatedCategories(currentDest.category);
    Object.values(this.destinations).forEach(dest => {
      if (relatedCategories.includes(dest.category) && dest.id !== currentDest.id) {
        toPreload.push(dest.id);
      }
    });
    
    return toPreload.slice(0, this.options.preloadDistance);
  }

  getEnvironmentsToUnload(currentDest) {
    const toUnload = [];
    
    this.loadedEnvironments.forEach((_, destId) => {
      const dest = this.destinations[destId];
      if (dest && !dest.metadata.unloadNever && destId !== currentDest.id) {
        // Calculate "distance" - this could be conceptual rather than spatial
        const distance = this.calculateDestinationDistance(currentDest.id, destId);
        if (distance > this.options.unloadDistance) {
          toUnload.push(destId);
        }
      }
    });
    
    return toUnload;
  }

  getRelatedCategories(category) {
    const relationships = {
      hub: ['content', 'interactive'],
      content: ['hub', 'narrative'],
      interactive: ['hub', 'commerce'],
      narrative: ['content', 'knowledge'],
      commerce: ['interactive', 'hub'],
      knowledge: ['narrative', 'content']
    };
    
    return relationships[category] || [];
  }

  calculateDestinationDistance(from, to) {
    // Simple heuristic based on navigation history and category relationships
    const fromDest = this.destinations[from];
    const toDest = this.destinations[to];
    
    if (!fromDest || !toDest) return Infinity;
    
    // Same category = close
    if (fromDest.category === toDest.category) return 1;
    
    // Related categories = medium distance
    const relatedCategories = this.getRelatedCategories(fromDest.category);
    if (relatedCategories.includes(toDest.category)) return 2;
    
    // Check navigation history
    const historyDistance = this.getHistoryDistance(from, to);
    if (historyDistance < Infinity) return historyDistance;
    
    // Default distance
    return 3;
  }

  getHistoryDistance(from, to) {
    // Find recent navigation patterns
    const recentHistory = this.navigationHistory.slice(-10);
    let distance = Infinity;
    
    for (let i = 0; i < recentHistory.length - 1; i++) {
      if (recentHistory[i] === from) {
        const nextIndex = recentHistory.indexOf(to, i + 1);
        if (nextIndex !== -1) {
          distance = Math.min(distance, nextIndex - i);
        }
      }
    }
    
    return distance;
  }

  async preloadEnvironment(destinationId) {
    if (this.preloadedEnvironments.has(destinationId)) return;
    
    console.log(`⚡ Preloading environment: ${destinationId}`);
    this.preloadedEnvironments.add(destinationId);
    
    try {
      await this.loadEnvironmentAssets(destinationId);
      console.log(`✅ Environment preloaded: ${destinationId}`);
    } catch (error) {
      console.error(`❌ Failed to preload environment ${destinationId}:`, error);
      this.preloadedEnvironments.delete(destinationId);
    }
  }

  async unloadEnvironment(destinationId) {
    if (!this.loadedEnvironments.has(destinationId)) return;
    
    const dest = this.destinations[destinationId];
    if (dest?.metadata.unloadNever) return;
    
    console.log(`🗑️ Unloading environment: ${destinationId}`);
    
    const environment = this.loadedEnvironments.get(destinationId);
    if (environment) {
      // Remove from scene
      const group = this.environmentGroups.get(dest.category);
      if (group && environment.rootObject) {
        group.remove(environment.rootObject);
      }
      
      // Dispose resources
      this.disposeEnvironmentAssets(environment);
    }
    
    this.loadedEnvironments.delete(destinationId);
    this.preloadedEnvironments.delete(destinationId);
    
    console.log(`✅ Environment unloaded: ${destinationId}`);
  }

  async loadEnvironmentAssets(destinationId) {
    const destination = this.destinations[destinationId];
    if (!destination) throw new Error(`Unknown destination: ${destinationId}`);
    
    const loadingStart = performance.now();
    const environment = {
      id: destinationId,
      rootObject: new THREE.Group(),
      models: [],
      textures: [],
      materials: [],
      audio: [],
      shaders: []
    };
    
    environment.rootObject.name = `Environment_${destinationId}`;
    environment.rootObject.position.copy(destination.position);
    
    // Load models
    for (const modelPath of destination.assets.models) {
      try {
        const model = await this.loadModel(modelPath);
        environment.models.push(model);
        environment.rootObject.add(model);
      } catch (error) {
        console.warn(`Failed to load model ${modelPath}:`, error);
      }
    }
    
    // Load textures
    for (const texturePath of destination.assets.textures) {
      try {
        const texture = await this.loadTexture(texturePath);
        environment.textures.push(texture);
      } catch (error) {
        console.warn(`Failed to load texture ${texturePath}:`, error);
      }
    }
    
    // Setup lighting
    this.setupEnvironmentLighting(environment, destination.lightingConfig);
    
    // Setup environment effects
    this.setupEnvironmentEffects(environment, destination);
    
    this.loadedEnvironments.set(destinationId, environment);
    
    const loadingTime = performance.now() - loadingStart;
    console.log(`⚡ Environment assets loaded: ${destinationId} (${loadingTime.toFixed(2)}ms)`);
    
    // Trigger callback
    if (this.onEnvironmentLoaded) {
      this.onEnvironmentLoaded(destinationId, environment);
    }
    
    return environment;
  }

  async loadModel(modelPath) {
    // This would integrate with a model loader (GLTFLoader, etc.)
    // For now, return a placeholder
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({ color: Math.random() * 0xffffff });
    return new THREE.Mesh(geometry, material);
  }

  async loadTexture(texturePath) {
    return new Promise((resolve, reject) => {
      const loader = new THREE.TextureLoader();
      loader.load(
        `/assets/textures/${texturePath}`,
        resolve,
        undefined,
        reject
      );
    });
  }

  setupEnvironmentLighting(environment, lightingConfig) {
    const lightingGroup = new THREE.Group();
    lightingGroup.name = 'EnvironmentLighting';
    
    // Ambient light
    if (lightingConfig.ambient) {
      const ambientLight = new THREE.AmbientLight(
        lightingConfig.ambient.color,
        lightingConfig.ambient.intensity
      );
      lightingGroup.add(ambientLight);
    }
    
    // Directional light
    if (lightingConfig.directional) {
      const directionalLight = new THREE.DirectionalLight(
        lightingConfig.directional.color,
        lightingConfig.directional.intensity
      );
      directionalLight.position.copy(lightingConfig.directional.position);
      lightingGroup.add(directionalLight);
    }
    
    // Point lights
    if (lightingConfig.point) {
      lightingConfig.point.forEach((pointConfig, index) => {
        const pointLight = new THREE.PointLight(
          pointConfig.color,
          pointConfig.intensity,
          pointConfig.distance
        );
        pointLight.position.copy(pointConfig.position);
        pointLight.name = `PointLight_${index}`;
        lightingGroup.add(pointLight);
      });
    }
    
    environment.rootObject.add(lightingGroup);
  }

  setupEnvironmentEffects(environment, destination) {
    // Setup fog
    if (destination.fogColor !== undefined) {
      // Store fog settings for when this environment becomes active
      environment.fogSettings = {
        color: destination.fogColor,
        density: destination.fogDensity
      };
    }
    
    // Setup ambient effects
    this.createAmbientEffects(environment, destination);
  }

  createAmbientEffects(environment, destination) {
    // Create atmospheric particles
    const particleCount = Math.floor((this.quality.effects?.particleCount || 100) * 0.5);
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    
    const ambientColor = new THREE.Color(destination.ambientColor);
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      // Random positions around environment
      positions[i3] = (Math.random() - 0.5) * 30;
      positions[i3 + 1] = Math.random() * 15;
      positions[i3 + 2] = (Math.random() - 0.5) * 30;
      
      // Colors based on environment theme
      const color = ambientColor.clone();
      color.multiplyScalar(0.5 + Math.random() * 0.5);
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
      
      sizes[i] = 0.1 + Math.random() * 0.2;
    }
    
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.1,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });
    
    const ambientParticles = new THREE.Points(particleGeometry, particleMaterial);
    ambientParticles.name = 'AmbientParticles';
    environment.rootObject.add(ambientParticles);
  }

  disposeEnvironmentAssets(environment) {
    // Dispose geometries and materials
    environment.rootObject.traverse((object) => {
      if (object.geometry) {
        object.geometry.dispose();
      }
      if (object.material) {
        if (Array.isArray(object.material)) {
          object.material.forEach(material => material.dispose());
        } else {
          object.material.dispose();
        }
      }
    });
    
    // Dispose textures
    environment.textures.forEach(texture => texture.dispose());
    
    console.log(`🗑️ Disposed assets for environment: ${environment.id}`);
  }

  // Public navigation methods
  async navigateToDestination(destinationId, addToHistory = true) {
    if (this.isTransitioning) {
      console.warn('Navigation blocked: transition in progress');
      return false;
    }
    
    const destination = this.destinations[destinationId];
    if (!destination) {
      console.error(`Unknown destination: ${destinationId}`);
      return false;
    }
    
    console.log(`🧭 Navigating to: ${destination.name}`);
    
    this.isTransitioning = true;
    this.transitionStartTime = performance.now();
    
    // Update analytics
    this.updateAnalytics(destinationId);
    
    // Save current state
    this.previousDestination = this.currentDestination;
    
    try {
      // Load environment if not loaded
      if (!this.loadedEnvironments.has(destinationId)) {
        await this.loadEnvironmentAssets(destinationId);
      }
      
      // Switch environments
      await this.switchToEnvironment(destinationId);
      
      // Update state
      this.currentDestination = destinationId;
      
      // Update history
      if (addToHistory) {
        this.addToNavigationHistory(destinationId);
        this.updateURL(destinationId);
      }
      
      // Update scene settings
      this.updateSceneSettings(destination);
      
      // Trigger callback
      if (this.onDestinationChange) {
        this.onDestinationChange(destinationId, this.previousDestination);
      }
      
      console.log(`✅ Navigation complete: ${destination.name}`);
      return true;
      
    } catch (error) {
      console.error(`❌ Navigation failed: ${error.message}`);
      return false;
    } finally {
      this.isTransitioning = false;
    }
  }

  async switchToEnvironment(destinationId) {
    const environment = this.loadedEnvironments.get(destinationId);
    const destination = this.destinations[destinationId];
    
    if (!environment || !destination) return;
    
    // Hide current environment
    if (this.previousDestination) {
      const prevEnvironment = this.loadedEnvironments.get(this.previousDestination);
      if (prevEnvironment) {
        prevEnvironment.rootObject.visible = false;
      }
    }
    
    // Show new environment
    const group = this.environmentGroups.get(destination.category);
    if (group && !group.children.includes(environment.rootObject)) {
      group.add(environment.rootObject);
    }
    environment.rootObject.visible = true;
    
    // Update camera position
    this.updateCameraPosition(destination);
  }

  updateCameraPosition(destination) {
    // This would integrate with a camera transition system
    if (this.foundation.camera) {
      this.foundation.camera.position.copy(destination.cameraPosition);
      this.foundation.camera.lookAt(destination.lookAtTarget);
    }
  }

  updateSceneSettings(destination) {
    // Update fog
    if (destination.fogColor !== undefined && this.scene.fog) {
      this.scene.fog.color.setHex(destination.fogColor);
      if (this.scene.fog.density !== undefined) {
        this.scene.fog.density = destination.fogDensity || 0.02;
      }
    }
    
    // Update background
    if (this.scene.background && this.scene.background.isColor) {
      this.scene.background.setHex(destination.ambientColor);
    }
  }

  updateAnalytics(destinationId) {
    if (!this.options.enableAnalytics) return;
    
    const currentTime = performance.now();
    
    // Update time spent in previous location
    if (this.currentDestination) {
      const timeSpent = currentTime - this.analytics.lastLocationChange;
      const currentTimeSpent = this.analytics.timeSpent.get(this.currentDestination) || 0;
      this.analytics.timeSpent.set(this.currentDestination, currentTimeSpent + timeSpent);
    }
    
    // Update visit count
    const currentVisits = this.analytics.visitCounts.get(destinationId) || 0;
    this.analytics.visitCounts.set(destinationId, currentVisits + 1);
    
    this.analytics.lastLocationChange = currentTime;
    
    // Save analytics
    this.saveAnalytics();
  }

  addToNavigationHistory(destinationId) {
    this.navigationHistory.push(destinationId);
    
    // Limit history size
    if (this.navigationHistory.length > 50) {
      this.navigationHistory.shift();
    }
    
    // Save to session storage
    try {
      sessionStorage.setItem('the37thmove_history', JSON.stringify(this.navigationHistory));
    } catch (error) {
      console.warn('Failed to save navigation history:', error);
    }
    
    // Trigger callback
    if (this.onNavigationUpdate) {
      this.onNavigationUpdate(this.navigationHistory);
    }
  }

  updateURL(destinationId) {
    if (!this.options.enableDeepLinking) return;
    
    const url = new URL(window.location);
    url.searchParams.set('destination', destinationId);
    
    const state = { destination: destinationId };
    const title = this.destinations[destinationId]?.name || 'THE37thMOVE';
    
    history.pushState(state, title, url.toString());
  }

  // Bookmark management
  addBookmark(destinationId, customName = null) {
    if (!this.options.enableBookmarks) return false;
    
    const destination = this.destinations[destinationId];
    if (!destination) return false;
    
    const bookmark = {
      id: destinationId,
      name: customName || destination.name,
      description: destination.description,
      timestamp: new Date(),
      visitCount: this.analytics.visitCounts.get(destinationId) || 0
    };
    
    this.bookmarks.set(destinationId, bookmark);
    this.saveBookmarks();
    
    if (this.onBookmarkAdded) {
      this.onBookmarkAdded(bookmark);
    }
    
    console.log(`📑 Bookmark added: ${bookmark.name}`);
    return true;
  }

  removeBookmark(destinationId) {
    if (this.bookmarks.has(destinationId)) {
      this.bookmarks.delete(destinationId);
      this.saveBookmarks();
      console.log(`📑 Bookmark removed: ${destinationId}`);
      return true;
    }
    return false;
  }

  saveBookmarks() {
    try {
      const bookmarkData = Array.from(this.bookmarks.values());
      localStorage.setItem('the37thmove_bookmarks', JSON.stringify(bookmarkData));
    } catch (error) {
      console.warn('Failed to save bookmarks:', error);
    }
  }

  saveAnalytics() {
    if (!this.options.enableAnalytics) return;
    
    try {
      const analyticsData = {
        visitCounts: Object.fromEntries(this.analytics.visitCounts),
        timeSpent: Object.fromEntries(this.analytics.timeSpent),
        lastUpdate: Date.now()
      };
      localStorage.setItem('the37thmove_analytics', JSON.stringify(analyticsData));
    } catch (error) {
      console.warn('Failed to save analytics:', error);
    }
  }

  // Utility methods
  getDestinationInfo(destinationId) {
    return this.destinations[destinationId] || null;
  }

  getAllDestinations() {
    return { ...this.destinations };
  }

  getCurrentDestination() {
    return this.currentDestination;
  }

  getPreviousDestination() {
    return this.previousDestination;
  }

  getNavigationHistory() {
    return [...this.navigationHistory];
  }

  getBookmarks() {
    return Array.from(this.bookmarks.values());
  }

  getAnalytics() {
    if (!this.options.enableAnalytics) return null;
    
    return {
      visitCounts: Object.fromEntries(this.analytics.visitCounts),
      timeSpent: Object.fromEntries(this.analytics.timeSpent),
      sessionDuration: performance.now() - this.analytics.sessionStart,
      currentLocation: this.currentDestination,
      totalNavigations: this.navigationHistory.length
    };
  }

  canNavigateBack() {
    return this.navigationHistory.length > 1;
  }

  async navigateBack() {
    if (!this.canNavigateBack()) return false;
    
    // Remove current location from history
    this.navigationHistory.pop();
    
    // Get previous location
    const previousId = this.navigationHistory[this.navigationHistory.length - 1];
    
    return await this.navigateToDestination(previousId, false);
  }

  getLoadedEnvironments() {
    return Array.from(this.loadedEnvironments.keys());
  }

  isEnvironmentLoaded(destinationId) {
    return this.loadedEnvironments.has(destinationId);
  }

  // Quality management
  setQuality(newQuality) {
    if (QUALITY_SETTINGS[newQuality]) {
      this.options.quality = newQuality;
      this.quality = QUALITY_SETTINGS[newQuality];
      
      // Update loaded environments
      this.loadedEnvironments.forEach((environment, id) => {
        this.updateEnvironmentQuality(environment, newQuality);
      });
      
      console.log(`🗺️ Destination Manager quality updated: ${newQuality}`);
    }
  }

  updateEnvironmentQuality(environment, quality) {
    // Update particle counts, LOD levels, etc. based on quality
    const qualitySettings = QUALITY_SETTINGS[quality];
    
    environment.rootObject.traverse((object) => {
      if (object.name === 'AmbientParticles' && object.isPoints) {
        const newParticleCount = Math.floor((qualitySettings.effects?.particleCount || 100) * 0.5);
        // Would need to recreate particles with new count
      }
    });
  }

  // Event system
  addEventListener(type, callback) {
    switch (type) {
      case 'destination-change':
        this.onDestinationChange = callback;
        break;
      case 'environment-loaded':
        this.onEnvironmentLoaded = callback;
        break;
      case 'environment-unloaded':
        this.onEnvironmentUnloaded = callback;
        break;
      case 'bookmark-added':
        this.onBookmarkAdded = callback;
        break;
      case 'navigation-update':
        this.onNavigationUpdate = callback;
        break;
    }
    
    return () => this.removeEventListener(type);
  }

  removeEventListener(type) {
    switch (type) {
      case 'destination-change':
        this.onDestinationChange = null;
        break;
      case 'environment-loaded':
        this.onEnvironmentLoaded = null;
        break;
      case 'environment-unloaded':
        this.onEnvironmentUnloaded = null;
        break;
      case 'bookmark-added':
        this.onBookmarkAdded = null;
        break;
      case 'navigation-update':
        this.onNavigationUpdate = null;
        break;
    }
  }

  // Debug and utility methods
  getSystemState() {
    return {
      currentDestination: this.currentDestination,
      previousDestination: this.previousDestination,
      isTransitioning: this.isTransitioning,
      loadedEnvironments: this.getLoadedEnvironments(),
      navigationHistory: this.getNavigationHistory(),
      bookmarksCount: this.bookmarks.size,
      performanceMetrics: this.performanceMetrics
    };
  }

  // Cleanup
  dispose() {
    console.log('🧹 Disposing Destination Manager...');
    
    // Save final state
    this.saveAnalytics();
    this.saveBookmarks();
    
    // Unload all environments
    Array.from(this.loadedEnvironments.keys()).forEach(id => {
      this.unloadEnvironment(id);
    });
    
    // Remove environment groups
    this.environmentGroups.forEach(group => {
      this.scene.remove(group);
    });
    
    // Remove event listeners
    window.removeEventListener('popstate', this.handlePopState);
    
    console.log('✅ Destination Manager disposed');
  }
}

export default DestinationManager;