/**
 * Portal Scene - Complete Portal Assembly and Management
 * THE37thMOVE Cosmic Portal Project
 * 
 * Combines all portal components into a cohesive scene with coordinated animations,
 * portal activation states, quality-based component switching, and interaction detection.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { QUALITY_SETTINGS } from '../config/quality-settings.js';
import { PortalIris } from '../geometry/portal-iris.js';
import { EnergyRings } from '../geometry/energy-rings.js';
import { PortalFrame } from '../geometry/portal-frame.js';
import { PortalMaterials } from '../materials/portal-materials.js';

export class PortalScene {
  constructor(foundation, options = {}) {
    this.foundation = foundation;
    this.options = {
      portalRadius: options.portalRadius || 4,
      enableInteractions: options.enableInteractions !== false,
      enableParticles: options.enableParticles !== false,
      enableAmbientEffects: options.enableAmbientEffects !== false,
      quality: options.quality || foundation?.qualityLevel || 'high',
      activationState: options.activationState || 'dormant',
      ...options
    };

    if (!foundation) {
      throw new Error('Portal Scene requires a WebGL Foundation instance');
    }

    this.quality = QUALITY_SETTINGS[this.options.quality];
    this.scene = foundation.scene;
    this.camera = foundation.camera;
    this.renderer = foundation.renderer;

    // Portal components
    this.portalIris = null;
    this.energyRings = null;
    this.portalFrame = null;
    this.portalMaterials = null;

    // Scene management
    this.portalGroup = new THREE.Group();
    this.portalGroup.name = 'CosmicPortal';

    // Animation and state
    this.time = 0;
    this.activationState = this.options.activationState;
    this.interactionRadius = this.options.portalRadius * 3;
    this.isUserNearby = false;

    // Interaction detection
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.lastMousePosition = new THREE.Vector2();

    // Performance tracking
    this.performanceMetrics = {
      triangleCount: 0,
      drawCalls: 0,
      materialCount: 0,
      lastUpdateTime: 0
    };

    // Event callbacks
    this.onPortalActivated = null;
    this.onProximityChanged = null;
    this.onInteractionDetected = null;

    this.init();
  }

  async init() {
    try {
      console.log('🌌 Initializing Portal Scene...');
      
      await this.initializeMaterials();
      await this.createPortalComponents();
      this.assemblePortal();
      this.setupInteractionSystems();
      this.setupAnimationSystems();
      
      // Add portal to main scene
      this.scene.add(this.portalGroup);
      
      // Register with foundation's frame callback
      this.foundation.addFrameCallback((deltaTime, elapsedTime) => {
        this.update(deltaTime, elapsedTime);
      });

      console.log(`🌌 Portal Scene initialized successfully (State: ${this.activationState})`);
      this.logPerformanceMetrics();
      
    } catch (error) {
      console.error('❌ Portal Scene initialization failed:', error);
      throw error;
    }
  }

  async initializeMaterials() {
    this.portalMaterials = new PortalMaterials({
      quality: this.options.quality,
      enableNormalMaps: this.quality.materials?.normalMaps !== false,
      enableRoughnessVariation: true,
      enableEmissiveAnimation: true,
      enableProceduralTextures: true
    });

    console.log('🎨 Portal materials initialized');
  }

  async createPortalComponents() {
    // Create portal iris (center stone ring)
    this.portalIris = new PortalIris({
      radius: this.options.portalRadius,
      thickness: 0.3,
      quality: this.options.quality,
      enableCarving: true,
      enableRunes: true,
      enableEnergyChannels: true
    });

    // Create energy rings (glowing concentric rings)
    const ringCount = this.quality.geometry?.portalRings || 5;
    this.energyRings = new EnergyRings({
      portalRadius: this.options.portalRadius,
      ringCount: Math.min(ringCount, 6),
      baseRadius: this.options.portalRadius + 1,
      ringSpacing: 0.8,
      quality: this.options.quality,
      enableParticles: this.options.enableParticles
    });

    // Create portal frame (ancient architecture)
    this.portalFrame = new PortalFrame({
      portalRadius: this.options.portalRadius,
      frameWidth: 2.5,
      frameHeight: 12,
      frameDepth: 1.2,
      columnCount: 8,
      quality: this.options.quality,
      enableEngravings: true,
      enableSymbols: true,
      enableWeathering: true,
      enableGlow: true
    });

    console.log('🏗️ Portal components created');
  }

  assemblePortal() {
    // Position and scale components
    this.positionPortalComponents();
    
    // Add components to portal group
    this.portalGroup.add(this.portalIris.mesh);
    this.portalGroup.add(this.energyRings.mesh);
    this.portalGroup.add(this.portalFrame.mesh);

    // Create ambient effects if enabled
    if (this.options.enableAmbientEffects) {
      this.createAmbientEffects();
    }

    // Set initial activation state
    this.setActivationState(this.activationState);

    // Position portal in world
    this.portalGroup.position.set(0, 0, 0);
    this.portalGroup.rotation.set(0, 0, 0);

    console.log('🔧 Portal assembly complete');
  }

  positionPortalComponents() {
    // Portal iris at center
    this.portalIris.mesh.position.set(0, 0, 0);
    
    // Energy rings slightly offset forward
    this.energyRings.mesh.position.set(0, 0, 0.1);
    
    // Portal frame positioned for optimal framing
    this.portalFrame.mesh.position.set(0, -2, -0.5);
    
    // Subtle variations for organic feel
    this.energyRings.mesh.rotation.x = 0.02;
    this.portalFrame.mesh.rotation.y = 0.01;
  }

  createAmbientEffects() {
    // Atmospheric mist around portal
    this.createPortalMist();
    
    // Subtle ground glow
    this.createGroundGlow();
    
    // Floating particles
    if (this.options.enableParticles && this.quality.effects?.particleEffects !== 'minimal') {
      this.createAmbientParticles();
    }
  }

  createPortalMist() {
    const mistGeometry = new THREE.PlaneGeometry(
      this.options.portalRadius * 4,
      this.options.portalRadius * 4,
      32, 32
    );

    // Add subtle vertex displacement for organic mist movement
    const positions = mistGeometry.attributes.position;
    const vertices = positions.array;
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i];
      const y = vertices[i + 1];
      const distance = Math.sqrt(x * x + y * y);
      vertices[i + 2] = Math.sin(distance * 0.1) * 0.1; // Z displacement
    }
    positions.needsUpdate = true;

    const mistMaterial = this.portalMaterials.getMaterial('mistParticle') ||
      new THREE.MeshBasicMaterial({
        color: 0x6a5acd,
        transparent: true,
        opacity: 0.15,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });

    const mist = new THREE.Mesh(mistGeometry, mistMaterial);
    mist.name = 'PortalMist';
    mist.position.set(0, -1, -2);
    mist.rotation.x = -Math.PI / 2;
    
    this.portalGroup.add(mist);
    this.ambientMist = mist;
  }

  createGroundGlow() {
    const glowGeometry = new THREE.RingGeometry(
      this.options.portalRadius * 2,
      this.options.portalRadius * 4,
      32
    );

    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0x4ecdc4,
      transparent: true,
      opacity: 0.1,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });

    const groundGlow = new THREE.Mesh(glowGeometry, glowMaterial);
    groundGlow.name = 'GroundGlow';
    groundGlow.position.set(0, -0.1, 0);
    groundGlow.rotation.x = -Math.PI / 2;
    
    this.portalGroup.add(groundGlow);
    this.groundGlow = groundGlow;
  }

  createAmbientParticles() {
    const particleCount = Math.floor(this.quality.geometry?.particleCount * 0.3) || 100;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    // Generate particle positions around portal
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      // Random position in cylindrical volume around portal
      const angle = Math.random() * Math.PI * 2;
      const radius = this.options.portalRadius + Math.random() * 6;
      const height = (Math.random() - 0.5) * 8;
      
      positions[i3] = Math.cos(angle) * radius;
      positions[i3 + 1] = height;
      positions[i3 + 2] = Math.sin(angle) * radius;
      
      // Particle colors (cosmic theme)
      const colorVariation = Math.random();
      if (colorVariation < 0.6) {
        // Orange energy particles
        colors[i3] = 1.0; // R
        colors[i3 + 1] = 0.6 + Math.random() * 0.4; // G
        colors[i3 + 2] = 0.2; // B
      } else {
        // Cyan mystical particles
        colors[i3] = 0.3; // R
        colors[i3 + 1] = 0.8; // G
        colors[i3 + 2] = 0.8; // B
      }
      
      sizes[i] = 0.5 + Math.random() * 1.0;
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
    
    this.portalGroup.add(ambientParticles);
    this.ambientParticles = ambientParticles;
  }

  setupInteractionSystems() {
    if (!this.options.enableInteractions) return;

    // Mouse/touch interaction listeners
    this.foundation.renderer.domElement.addEventListener('mousemove', (event) => {
      this.handleMouseMove(event);
    });

    this.foundation.renderer.domElement.addEventListener('click', (event) => {
      this.handlePortalClick(event);
    });

    // Touch support
    this.foundation.renderer.domElement.addEventListener('touchmove', (event) => {
      if (event.touches.length > 0) {
        const touch = event.touches[0];
        this.handleMouseMove(touch);
      }
    });

    console.log('🖱️ Interaction systems initialized');
  }

  setupAnimationSystems() {
    // Store animation callbacks for cleanup
    this.animationCallbacks = [];

    // Register component-specific updates
    this.animationCallbacks.push((deltaTime, elapsedTime) => {
      if (this.portalIris) this.portalIris.update(deltaTime, elapsedTime);
      if (this.energyRings) this.energyRings.update(deltaTime, elapsedTime);
      if (this.portalFrame) this.portalFrame.update(deltaTime, elapsedTime);
      if (this.portalMaterials) this.portalMaterials.update(deltaTime, elapsedTime);
    });

    console.log('⚡ Animation systems initialized');
  }

  // Main update loop
  update(deltaTime, elapsedTime) {
    this.time = elapsedTime;

    // Update all animation callbacks
    this.animationCallbacks.forEach(callback => {
      try {
        callback(deltaTime, elapsedTime);
      } catch (error) {
        console.error('Animation callback error:', error);
      }
    });

    // Update ambient effects
    this.updateAmbientEffects(deltaTime);

    // Check proximity interactions
    this.updateProximityDetection();

    // Update performance metrics
    this.updatePerformanceMetrics();
  }

  updateAmbientEffects(deltaTime) {
    if (this.ambientMist) {
      // Slow rotation and breathing for mist
      this.ambientMist.rotation.z += deltaTime * 0.1;
      const breathe = Math.sin(this.time * 0.5) * 0.05 + 1.0;
      this.ambientMist.scale.setScalar(breathe);
    }

    if (this.groundGlow) {
      // Pulsing ground glow
      const pulse = Math.sin(this.time * 1.2) * 0.05 + 0.15;
      this.groundGlow.material.opacity = pulse;
    }

    if (this.ambientParticles) {
      // Floating particle animation
      const positions = this.ambientParticles.geometry.attributes.position;
      const posArray = positions.array;
      
      for (let i = 0; i < posArray.length; i += 3) {
        // Slow vertical drift
        posArray[i + 1] += Math.sin(this.time + i) * 0.01;
        
        // Wrap particles that drift too far
        if (posArray[i + 1] > 8) posArray[i + 1] = -8;
        if (posArray[i + 1] < -8) posArray[i + 1] = 8;
      }
      
      positions.needsUpdate = true;
    }
  }

  updateProximityDetection() {
    if (!this.foundation.camera) return;

    const cameraPosition = this.foundation.camera.position;
    const portalPosition = this.portalGroup.position;
    const distance = cameraPosition.distanceTo(portalPosition);
    
    const wasNearby = this.isUserNearby;
    this.isUserNearby = distance < this.interactionRadius;
    
    // Trigger proximity change event
    if (wasNearby !== this.isUserNearby && this.onProximityChanged) {
      this.onProximityChanged(this.isUserNearby, distance);
    }

    // Adjust effects based on proximity
    if (this.isUserNearby) {
      this.enhanceProximityEffects(distance);
    }
  }

  enhanceProximityEffects(distance) {
    const proximityFactor = Math.max(0, (this.interactionRadius - distance) / this.interactionRadius);
    
    // Enhance energy ring intensity
    if (this.energyRings) {
      const baseState = this.activationState;
      const enhancedIntensity = proximityFactor * 0.3;
      // This would enhance the current activation state
    }

    // Increase symbol glow on frame
    if (this.portalFrame && this.portalMaterials) {
      const symbolMaterial = this.portalMaterials.getMaterial('runeSymbol');
      if (symbolMaterial && symbolMaterial.userData.baseEmissiveIntensity) {
        const enhancement = 1.0 + proximityFactor * 0.5;
        // Apply proximity enhancement
      }
    }
  }

  updatePerformanceMetrics() {
    if (this.foundation.renderer) {
      this.performanceMetrics.triangleCount = this.foundation.renderer.info.render.triangles;
      this.performanceMetrics.drawCalls = this.foundation.renderer.info.render.calls;
      this.performanceMetrics.lastUpdateTime = performance.now();
    }

    if (this.portalMaterials) {
      this.performanceMetrics.materialCount = this.portalMaterials.materialCount;
    }
  }

  // Interaction handlers
  handleMouseMove(event) {
    const rect = this.foundation.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    // Check for portal hover
    this.checkPortalHover();
  }

  handlePortalClick(event) {
    this.checkPortalHover();
    
    if (this.lastHoveredComponent && this.onInteractionDetected) {
      this.onInteractionDetected('click', this.lastHoveredComponent);
      
      // Trigger portal activation sequence if appropriate
      if (this.activationState === 'dormant') {
        this.triggerActivationSequence();
      }
    }
  }

  checkPortalHover() {
    if (!this.foundation.camera) return;

    this.raycaster.setFromCamera(this.mouse, this.foundation.camera);
    
    // Check intersections with portal components
    const intersects = this.raycaster.intersectObject(this.portalGroup, true);
    
    if (intersects.length > 0) {
      const intersection = intersects[0];
      this.lastHoveredComponent = intersection.object.name;
      
      if (this.onInteractionDetected) {
        this.onInteractionDetected('hover', this.lastHoveredComponent);
      }
    } else {
      this.lastHoveredComponent = null;
    }
  }

  // Portal state management
  setActivationState(newState) {
    if (this.activationState === newState) return;
    
    const previousState = this.activationState;
    this.activationState = newState;

    console.log(`🌌 Portal activation: ${previousState} → ${newState}`);

    // Update all components
    if (this.portalIris) this.portalIris.setActivationState(newState);
    if (this.energyRings) this.energyRings.setActivationState(newState);
    if (this.portalFrame) this.portalFrame.setActivationState(newState);
    if (this.portalMaterials) this.portalMaterials.setActivationState(newState);

    // Update ambient effects
    this.updateAmbientEffectsForState(newState);

    // Dispatch event
    if (this.onPortalActivated) {
      this.onPortalActivated(newState, previousState);
    }

    // Emit foundation event
    this.foundation.dispatchEvent('portal-activation-changed', {
      newState,
      previousState,
      portal: this
    });
  }

  updateAmbientEffectsForState(state) {
    const stateConfig = {
      dormant: { mistOpacity: 0.1, glowOpacity: 0.05, particleOpacity: 0.4 },
      charging: { mistOpacity: 0.25, glowOpacity: 0.15, particleOpacity: 0.7 },
      active: { mistOpacity: 0.4, glowOpacity: 0.25, particleOpacity: 1.0 }
    }[state] || { mistOpacity: 0.1, glowOpacity: 0.05, particleOpacity: 0.4 };

    if (this.ambientMist) {
      this.ambientMist.material.opacity = stateConfig.mistOpacity;
    }
    if (this.groundGlow) {
      this.groundGlow.material.userData.baseOpacity = stateConfig.glowOpacity;
    }
    if (this.ambientParticles) {
      this.ambientParticles.material.opacity = stateConfig.particleOpacity;
    }
  }

  triggerActivationSequence() {
    console.log('🔥 Triggering portal activation sequence...');
    
    // Sequence: dormant → charging → active
    if (this.activationState === 'dormant') {
      this.setActivationState('charging');
      
      // After 3 seconds, activate
      setTimeout(() => {
        if (this.activationState === 'charging') {
          this.setActivationState('active');
        }
      }, 3000);
      
      // After 10 seconds, return to dormant
      setTimeout(() => {
        if (this.activationState === 'active') {
          this.setActivationState('dormant');
        }
      }, 10000);
    }
  }

  // Quality management
  setQuality(newQuality) {
    if (QUALITY_SETTINGS[newQuality]) {
      const oldQuality = this.options.quality;
      this.options.quality = newQuality;
      this.quality = QUALITY_SETTINGS[newQuality];
      
      // Update all components
      if (this.portalIris) this.portalIris.setQuality(newQuality);
      if (this.energyRings) this.energyRings.setQuality(newQuality);
      if (this.portalFrame) this.portalFrame.setQuality(newQuality);
      if (this.portalMaterials) this.portalMaterials.setQuality(newQuality);

      console.log(`🌌 Portal Scene quality: ${oldQuality} → ${newQuality}`);
    }
  }

  // Utility methods
  getPortalCenter() {
    const center = new THREE.Vector3();
    this.portalGroup.getWorldPosition(center);
    return center;
  }

  getPortalRadius() {
    return this.options.portalRadius;
  }

  getActivationState() {
    return this.activationState;
  }

  getBoundingBox() {
    const box = new THREE.Box3();
    box.setFromObject(this.portalGroup);
    return box;
  }

  getDistanceToCamera() {
    if (!this.foundation.camera) return Infinity;
    return this.foundation.camera.position.distanceTo(this.getPortalCenter());
  }

  // Performance and debugging
  logPerformanceMetrics() {
    console.group('🌌 Portal Scene Performance');
    console.log('Triangles:', this.performanceMetrics.triangleCount);
    console.log('Draw Calls:', this.performanceMetrics.drawCalls);
    console.log('Materials:', this.performanceMetrics.materialCount);
    console.log('Quality:', this.options.quality);
    console.log('Activation State:', this.activationState);
    if (this.portalIris) console.log('Iris Radius:', this.portalIris.radius);
    if (this.energyRings) console.log('Ring Count:', this.energyRings.getRingCount());
    if (this.portalFrame) console.log('Frame Height:', this.portalFrame.getFrameHeight());
    console.groupEnd();
  }

  getDebugInfo() {
    return {
      activationState: this.activationState,
      quality: this.options.quality,
      isUserNearby: this.isUserNearby,
      performance: this.performanceMetrics,
      components: {
        iris: !!this.portalIris,
        rings: !!this.energyRings,
        frame: !!this.portalFrame,
        materials: !!this.portalMaterials
      },
      ambientEffects: {
        mist: !!this.ambientMist,
        groundGlow: !!this.groundGlow,
        particles: !!this.ambientParticles
      }
    };
  }

  // Cleanup
  dispose() {
    console.log('🧹 Disposing Portal Scene...');
    
    // Remove from foundation frame callbacks
    if (this.foundation && this.update) {
      this.foundation.removeFrameCallback(this.update);
    }

    // Dispose components
    if (this.portalIris) this.portalIris.dispose();
    if (this.energyRings) this.energyRings.dispose();
    if (this.portalFrame) this.portalFrame.dispose();
    if (this.portalMaterials) this.portalMaterials.dispose();

    // Remove from scene
    if (this.scene && this.portalGroup) {
      this.scene.remove(this.portalGroup);
    }

    // Cleanup event listeners
    const canvas = this.foundation?.renderer?.domElement;
    if (canvas) {
      canvas.removeEventListener('mousemove', this.handleMouseMove);
      canvas.removeEventListener('click', this.handlePortalClick);
      canvas.removeEventListener('touchmove', this.handleMouseMove);
    }

    // Clear references
    this.animationCallbacks = [];
    this.portalIris = null;
    this.energyRings = null;
    this.portalFrame = null;
    this.portalMaterials = null;
  }

  // Getters
  get isInitialized() {
    return !!(this.portalIris && this.energyRings && this.portalFrame && this.portalMaterials);
  }

  get isAnimating() {
    return this.isInitialized;
  }

  get mesh() {
    return this.portalGroup;
  }
}

export default PortalScene;