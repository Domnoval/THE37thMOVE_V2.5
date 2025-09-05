/**
 * Cosmic HUD - Floating Mystical User Interface
 * THE37thMOVE Cosmic Portal Project
 * 
 * Provides floating mystical UI elements with ancient aesthetics,
 * energy meter displays, portal charging indicators, navigation breadcrumbs,
 * settings panels, help systems, and mobile-responsive touch interfaces.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { QUALITY_SETTINGS } from '../config/quality-settings.js';

export class CosmicHUD {
  constructor(foundation, options = {}) {
    this.foundation = foundation;
    this.options = {
      enableFloatingElements: options.enableFloatingElements !== false,
      enableEnergyIndicators: options.enableEnergyIndicators !== false,
      enableBreadcrumbs: options.enableBreadcrumbs !== false,
      enableSettings: options.enableSettings !== false,
      enableHelpSystem: options.enableHelpSystem !== false,
      enableMobileOptimization: options.enableMobileOptimization !== false,
      hudOpacity: options.hudOpacity || 0.85,
      animationSpeed: options.animationSpeed || 1.0,
      mysticalIntensity: options.mysticalIntensity || 1.0,
      quality: options.quality || foundation?.qualityLevel || 'high',
      ...options
    };

    if (!foundation) {
      throw new Error('Cosmic HUD requires a WebGL Foundation instance');
    }

    this.quality = QUALITY_SETTINGS[this.options.quality];
    this.scene = foundation.scene;
    this.camera = foundation.camera;
    this.renderer = foundation.renderer;

    // HUD state management
    this.hudVisible = true;
    this.currentEnergy = 0.5;
    this.maxEnergy = 1.0;
    this.portalChargeLevel = 0;
    this.isCharging = false;
    this.currentLocation = 'portal';
    this.navigationPath = [];

    // UI component groups
    this.hudGroup = new THREE.Group();
    this.hudGroup.name = 'CosmicHUD';
    
    this.floatingElements = new THREE.Group();
    this.floatingElements.name = 'FloatingElements';
    
    this.energyIndicators = new THREE.Group();
    this.energyIndicators.name = 'EnergyIndicators';
    
    this.navigationElements = new THREE.Group();
    this.navigationElements.name = 'NavigationElements';
    
    this.settingsPanel = new THREE.Group();
    this.settingsPanel.name = 'SettingsPanel';

    // HUD components
    this.components = {
      energyOrb: null,
      chargeMeter: null,
      breadcrumbs: [],
      settingsButton: null,
      helpButton: null,
      compass: null,
      statusDisplay: null
    };

    // Material cache for UI elements
    this.hudMaterials = new Map();

    // Floating animations
    this.floatingAnimations = [];
    this.time = 0;

    // Mobile responsiveness
    this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    this.touchSupport = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    // Event callbacks
    this.onSettingsToggle = null;
    this.onHelpToggle = null;
    this.onEnergyChange = null;
    this.onLocationChange = null;

    // Settings state
    this.settingsVisible = false;
    this.helpVisible = false;

    // Performance tracking
    this.performanceMetrics = {
      visibleElements: 0,
      floatingAnimations: 0,
      updateTime: 0
    };

    this.init();
  }

  async init() {
    try {
      console.log('🌌 Initializing Cosmic HUD System...');
      
      await this.createHUDMaterials();
      await this.createEnergyIndicators();
      await this.createFloatingElements();
      if (this.options.enableBreadcrumbs) {
        await this.createNavigationElements();
      }
      if (this.options.enableSettings) {
        await this.createSettingsPanel();
      }
      if (this.options.enableHelpSystem) {
        await this.createHelpSystem();
      }
      this.setupInteractionHandlers();
      this.setupMobileOptimizations();
      
      // Assemble HUD
      this.assembleHUD();
      
      // Add to scene
      this.scene.add(this.hudGroup);
      
      // Register with foundation's frame callback
      this.foundation.addFrameCallback((deltaTime, elapsedTime) => {
        this.update(deltaTime, elapsedTime);
      });

      console.log('🌌 Cosmic HUD System initialized successfully');
      
    } catch (error) {
      console.error('❌ Cosmic HUD initialization failed:', error);
      throw error;
    }
  }

  async createHUDMaterials() {
    // Mystical glow material
    this.hudMaterials.set('mysticalGlow', new THREE.MeshBasicMaterial({
      color: 0x4ECDC4,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    }));

    // Energy material
    this.hudMaterials.set('energy', new THREE.MeshBasicMaterial({
      color: 0xFF6B35,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    }));

    // Ancient stone material
    this.hudMaterials.set('ancientStone', new THREE.MeshStandardMaterial({
      color: 0x2C3E50,
      roughness: 0.8,
      metalness: 0.2,
      transparent: true,
      opacity: 0.7
    }));

    // Rune material
    this.hudMaterials.set('rune', new THREE.MeshBasicMaterial({
      color: 0xDAA520,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    }));

    // Background material
    this.hudMaterials.set('background', new THREE.MeshBasicMaterial({
      color: 0x0F1419,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide
    }));

    console.log('🎨 HUD materials created');
  }

  async createEnergyIndicators() {
    if (!this.options.enableEnergyIndicators) return;

    // Create energy orb - central power indicator
    this.createEnergyOrb();
    
    // Create charge meter - portal charging progress
    this.createChargeMeter();
    
    // Create status display
    this.createStatusDisplay();

    console.log('⚡ Energy indicators created');
  }

  createEnergyOrb() {
    // Core orb geometry
    const orbGeometry = new THREE.SphereGeometry(0.15, 16, 12);
    const orbCore = new THREE.Mesh(orbGeometry, this.hudMaterials.get('energy'));
    orbCore.name = 'EnergyOrbCore';

    // Outer glow ring
    const ringGeometry = new THREE.RingGeometry(0.2, 0.25, 32);
    const glowRing = new THREE.Mesh(ringGeometry, this.hudMaterials.get('mysticalGlow'));
    glowRing.name = 'EnergyOrbGlow';

    // Energy particles around orb
    const particleCount = this.quality.effects?.hudParticles || 20;
    this.createOrbParticles(particleCount);

    // Assemble energy orb
    this.components.energyOrb = new THREE.Group();
    this.components.energyOrb.name = 'EnergyOrb';
    this.components.energyOrb.add(orbCore);
    this.components.energyOrb.add(glowRing);
    if (this.orbParticles) {
      this.components.energyOrb.add(this.orbParticles);
    }

    // Position in screen space
    this.components.energyOrb.position.set(-5, 3, 0);
    this.energyIndicators.add(this.components.energyOrb);

    // Add floating animation
    this.addFloatingAnimation(this.components.energyOrb, {
      amplitude: 0.1,
      frequency: 1.5,
      phase: 0
    });
  }

  createOrbParticles(count) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // Particles orbit around orb
      const angle = (i / count) * Math.PI * 2;
      const radius = 0.3 + Math.random() * 0.2;
      
      positions[i3] = Math.cos(angle) * radius;
      positions[i3 + 1] = (Math.random() - 0.5) * 0.1;
      positions[i3 + 2] = Math.sin(angle) * radius;
      
      // Energy color gradients
      const energyColor = new THREE.Color().setHSL(0.15 + Math.random() * 0.1, 0.8, 0.6);
      colors[i3] = energyColor.r;
      colors[i3 + 1] = energyColor.g;
      colors[i3 + 2] = energyColor.b;
      
      sizes[i] = 0.05 + Math.random() * 0.05;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });

    this.orbParticles = new THREE.Points(particleGeometry, particleMaterial);
    this.orbParticles.name = 'EnergyOrbParticles';
  }

  createChargeMeter() {
    // Charge meter background
    const meterGeometry = new THREE.RingGeometry(0.4, 0.5, 64);
    const meterBackground = new THREE.Mesh(meterGeometry, this.hudMaterials.get('ancientStone'));
    meterBackground.name = 'ChargeMeterBackground';

    // Charge progress arc
    const progressGeometry = new THREE.RingGeometry(0.42, 0.48, 64, 1, 0, Math.PI * 2);
    const progressMaterial = this.hudMaterials.get('energy').clone();
    const progressArc = new THREE.Mesh(progressGeometry, progressMaterial);
    progressArc.name = 'ChargeMeterProgress';

    // Rune markers around meter
    this.createChargeRunes();

    // Assemble charge meter
    this.components.chargeMeter = new THREE.Group();
    this.components.chargeMeter.name = 'ChargeMeter';
    this.components.chargeMeter.add(meterBackground);
    this.components.chargeMeter.add(progressArc);
    if (this.chargeRunes) {
      this.components.chargeMeter.add(this.chargeRunes);
    }

    // Position charge meter
    this.components.chargeMeter.position.set(-5, -2, 0);
    this.energyIndicators.add(this.components.chargeMeter);

    // Store reference for updates
    this.chargeProgressArc = progressArc;
  }

  createChargeRunes() {
    this.chargeRunes = new THREE.Group();
    this.chargeRunes.name = 'ChargeRunes';
    
    const runeSymbols = ['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ'];
    const radius = 0.6;
    
    runeSymbols.forEach((rune, index) => {
      const angle = (index / runeSymbols.length) * Math.PI * 2;
      const runeElement = this.createRuneText(rune, 0.08);
      
      runeElement.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        0.01
      );
      
      this.chargeRunes.add(runeElement);
      
      // Add subtle pulsing animation
      this.addFloatingAnimation(runeElement, {
        amplitude: 0.02,
        frequency: 2 + index * 0.3,
        phase: index * Math.PI / 3
      });
    });
  }

  createStatusDisplay() {
    // Status background
    const statusGeometry = new THREE.PlaneGeometry(2, 0.3);
    const statusBackground = new THREE.Mesh(statusGeometry, this.hudMaterials.get('background'));
    statusBackground.name = 'StatusBackground';

    // Status text would be handled by HTML overlay or canvas texture
    this.components.statusDisplay = new THREE.Group();
    this.components.statusDisplay.name = 'StatusDisplay';
    this.components.statusDisplay.add(statusBackground);
    
    // Position status display
    this.components.statusDisplay.position.set(0, -4, 0);
    this.energyIndicators.add(this.components.statusDisplay);
  }

  async createFloatingElements() {
    if (!this.options.enableFloatingElements) return;

    // Create floating mystical symbols
    this.createFloatingSymbols();
    
    // Create ambient light motes
    this.createLightMotes();
    
    // Create sacred geometry overlays
    this.createSacredGeometry();

    console.log('🌟 Floating elements created');
  }

  createFloatingSymbols() {
    const symbols = ['◊', '▲', '●', '◈', '◊', '⬟'];
    const symbolGroup = new THREE.Group();
    symbolGroup.name = 'FloatingSymbols';
    
    symbols.forEach((symbol, index) => {
      const symbolElement = this.createSymbolMesh(symbol);
      
      // Random positioning around screen edges
      const angle = Math.random() * Math.PI * 2;
      const distance = 6 + Math.random() * 2;
      symbolElement.position.set(
        Math.cos(angle) * distance,
        Math.sin(angle) * distance,
        -1
      );
      
      symbolElement.scale.setScalar(0.3 + Math.random() * 0.2);
      symbolGroup.add(symbolElement);
      
      // Add complex floating animation
      this.addFloatingAnimation(symbolElement, {
        amplitude: 0.3 + Math.random() * 0.2,
        frequency: 0.5 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        drift: {
          x: (Math.random() - 0.5) * 0.01,
          y: (Math.random() - 0.5) * 0.01
        }
      });
    });
    
    this.floatingElements.add(symbolGroup);
  }

  createLightMotes() {
    const moteCount = this.quality.effects?.hudParticles || 30;
    const positions = new Float32Array(moteCount * 3);
    const colors = new Float32Array(moteCount * 3);
    const sizes = new Float32Array(moteCount);
    
    for (let i = 0; i < moteCount; i++) {
      const i3 = i * 3;
      
      // Scattered around screen space
      positions[i3] = (Math.random() - 0.5) * 16;
      positions[i3 + 1] = (Math.random() - 0.5) * 10;
      positions[i3 + 2] = -2 - Math.random() * 3;
      
      // Mystical colors
      const hue = Math.random() * 0.3 + 0.1; // Orange to cyan range
      const color = new THREE.Color().setHSL(hue, 0.7, 0.5);
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
      
      sizes[i] = 0.02 + Math.random() * 0.03;
    }
    
    const moteGeometry = new THREE.BufferGeometry();
    moteGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    moteGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    moteGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    
    const moteMaterial = new THREE.PointsMaterial({
      size: 0.03,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });
    
    this.lightMotes = new THREE.Points(moteGeometry, moteMaterial);
    this.lightMotes.name = 'LightMotes';
    this.floatingElements.add(this.lightMotes);
    
    // Add gentle movement animation
    this.addFloatingAnimation(this.lightMotes, {
      amplitude: 0.1,
      frequency: 0.3,
      phase: 0
    });
  }

  createSacredGeometry() {
    // Golden ratio spiral
    const spiralGroup = new THREE.Group();
    spiralGroup.name = 'SacredSpiral';
    
    const points = [];
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    
    for (let i = 0; i < 50; i++) {
      const t = i / 50;
      const angle = t * Math.PI * 4;
      const radius = t * 2;
      
      points.push(new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        0
      ));
    }
    
    const spiralGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const spiralMaterial = new THREE.LineBasicMaterial({
      color: 0xDAA520,
      transparent: true,
      opacity: 0.3
    });
    
    const spiralLine = new THREE.Line(spiralGeometry, spiralMaterial);
    spiralLine.position.set(6, 2, -2);
    spiralLine.scale.setScalar(0.3);
    spiralGroup.add(spiralLine);
    
    this.floatingElements.add(spiralGroup);
    
    // Add rotation animation
    this.addFloatingAnimation(spiralGroup, {
      amplitude: 0,
      frequency: 0,
      phase: 0,
      rotation: { z: 0.2 }
    });
  }

  async createNavigationElements() {
    // Compass rose
    this.createNavigationCompass();
    
    // Breadcrumb trail
    this.createBreadcrumbTrail();
    
    // Location indicator
    this.createLocationIndicator();

    console.log('🧭 Navigation elements created');
  }

  createNavigationCompass() {
    const compassGeometry = new THREE.RingGeometry(0.8, 0.9, 32);
    const compassMaterial = this.hudMaterials.get('ancientStone').clone();
    compassMaterial.opacity = 0.6;
    
    const compass = new THREE.Mesh(compassGeometry, compassMaterial);
    compass.name = 'NavigationCompass';
    
    // Add directional runes
    const directions = ['ᚾ', 'ᛖ', 'ᛋ', 'ᚹ']; // N, E, S, W runes
    directions.forEach((rune, index) => {
      const angle = index * Math.PI / 2;
      const runeElement = this.createRuneText(rune, 0.1);
      
      runeElement.position.set(
        Math.cos(angle) * 1.0,
        Math.sin(angle) * 1.0,
        0.01
      );
      
      compass.add(runeElement);
    });
    
    this.components.compass = compass;
    this.components.compass.position.set(5, 3, 0);
    this.navigationElements.add(this.components.compass);
    
    // Add rotation animation
    this.addFloatingAnimation(this.components.compass, {
      amplitude: 0,
      frequency: 0,
      phase: 0,
      rotation: { z: 0.1 }
    });
  }

  createBreadcrumbTrail() {
    this.components.breadcrumbs = [];
    // Breadcrumbs will be dynamically created as user navigates
  }

  createLocationIndicator() {
    const indicatorGeometry = new THREE.PlaneGeometry(1.5, 0.2);
    const indicator = new THREE.Mesh(indicatorGeometry, this.hudMaterials.get('background'));
    indicator.name = 'LocationIndicator';
    indicator.position.set(0, 3.5, 0);
    
    this.navigationElements.add(indicator);
    this.locationIndicator = indicator;
  }

  async createSettingsPanel() {
    const panel = new THREE.Group();
    panel.name = 'SettingsPanel';
    
    // Panel background
    const panelGeometry = new THREE.PlaneGeometry(3, 4);
    const panelBackground = new THREE.Mesh(panelGeometry, this.hudMaterials.get('background'));
    panelBackground.name = 'SettingsPanelBackground';
    panel.add(panelBackground);
    
    // Settings button
    const buttonGeometry = new THREE.PlaneGeometry(0.3, 0.3);
    const settingsButton = new THREE.Mesh(buttonGeometry, this.hudMaterials.get('mysticalGlow'));
    settingsButton.name = 'SettingsButton';
    settingsButton.position.set(6, 3, 0);
    
    this.components.settingsButton = settingsButton;
    this.hudGroup.add(settingsButton);
    
    // Panel initially hidden
    panel.visible = false;
    panel.position.set(4, 0, 0);
    this.settingsPanel = panel;
    this.hudGroup.add(panel);
    
    console.log('⚙️ Settings panel created');
  }

  async createHelpSystem() {
    // Help button
    const helpButtonGeometry = new THREE.PlaneGeometry(0.25, 0.25);
    const helpButton = new THREE.Mesh(helpButtonGeometry, this.hudMaterials.get('rune'));
    helpButton.name = 'HelpButton';
    helpButton.position.set(5.5, 3, 0);
    
    this.components.helpButton = helpButton;
    this.hudGroup.add(helpButton);
    
    console.log('❓ Help system created');
  }

  setupInteractionHandlers() {
    // Mouse and touch interaction
    this.boundHandleInteraction = this.handleInteraction.bind(this);
    this.renderer.domElement.addEventListener('click', this.boundHandleInteraction);
    this.renderer.domElement.addEventListener('touchend', this.boundHandleInteraction);
  }

  setupMobileOptimizations() {
    if (this.isMobile || this.touchSupport) {
      // Increase touch target sizes
      this.scaleMobileElements();
      
      // Optimize for touch interaction
      this.optimizeForTouch();
      
      console.log('📱 Mobile optimizations applied');
    }
  }

  scaleMobileElements() {
    if (this.components.settingsButton) {
      this.components.settingsButton.scale.setScalar(1.5);
    }
    if (this.components.helpButton) {
      this.components.helpButton.scale.setScalar(1.5);
    }
    if (this.components.energyOrb) {
      this.components.energyOrb.scale.setScalar(1.2);
    }
  }

  optimizeForTouch() {
    // Add larger invisible touch targets
    if (this.components.settingsButton) {
      const touchTarget = new THREE.Mesh(
        new THREE.PlaneGeometry(0.6, 0.6),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
      );
      touchTarget.name = 'SettingsTouchTarget';
      this.components.settingsButton.add(touchTarget);
    }
  }

  assembleHUD() {
    // Add all component groups to main HUD
    this.hudGroup.add(this.floatingElements);
    this.hudGroup.add(this.energyIndicators);
    this.hudGroup.add(this.navigationElements);
    
    // Position HUD in camera space (always visible)
    this.hudGroup.position.set(0, 0, -10);
    
    // Make HUD elements always face camera
    this.hudGroup.lookAt(this.camera.position);
  }

  // Update methods
  update(deltaTime, elapsedTime) {
    this.time = elapsedTime;
    
    // Update floating animations
    this.updateFloatingAnimations(deltaTime, elapsedTime);
    
    // Update energy indicators
    this.updateEnergyIndicators(deltaTime, elapsedTime);
    
    // Update particle systems
    this.updateParticles(deltaTime, elapsedTime);
    
    // Update HUD positioning
    this.updateHUDPositioning();
    
    // Update performance metrics
    this.updatePerformanceMetrics();
  }

  updateFloatingAnimations(deltaTime, elapsedTime) {
    this.floatingAnimations.forEach(animation => {
      const { element, config } = animation;
      if (!element || !element.parent) return;
      
      // Vertical floating
      const floatY = Math.sin(elapsedTime * config.frequency + config.phase) * config.amplitude;
      element.position.y += floatY * deltaTime;
      
      // Drift movement
      if (config.drift) {
        element.position.x += config.drift.x * deltaTime;
        element.position.y += config.drift.y * deltaTime;
      }
      
      // Rotation animation
      if (config.rotation) {
        if (config.rotation.x) element.rotation.x += config.rotation.x * deltaTime;
        if (config.rotation.y) element.rotation.y += config.rotation.y * deltaTime;
        if (config.rotation.z) element.rotation.z += config.rotation.z * deltaTime;
      }
    });
  }

  updateEnergyIndicators(deltaTime, elapsedTime) {
    // Update energy orb intensity
    if (this.components.energyOrb) {
      const orbCore = this.components.energyOrb.getObjectByName('EnergyOrbCore');
      if (orbCore) {
        const intensity = 0.5 + Math.sin(elapsedTime * 3) * 0.3;
        orbCore.material.opacity = intensity * this.currentEnergy;
      }
      
      // Update orb particles
      if (this.orbParticles) {
        const positions = this.orbParticles.geometry.attributes.position;
        const posArray = positions.array;
        
        for (let i = 0; i < posArray.length; i += 3) {
          const angle = elapsedTime + i * 0.1;
          const radius = 0.3 + Math.sin(elapsedTime * 2 + i * 0.1) * 0.1;
          
          posArray[i] = Math.cos(angle) * radius;
          posArray[i + 2] = Math.sin(angle) * radius;
        }
        
        positions.needsUpdate = true;
      }
    }
    
    // Update charge meter
    this.updateChargeMeter();
  }

  updateChargeMeter() {
    if (this.chargeProgressArc) {
      const progress = this.portalChargeLevel;
      const angle = progress * Math.PI * 2;
      
      // Update arc geometry to show progress
      this.chargeProgressArc.geometry.dispose();
      this.chargeProgressArc.geometry = new THREE.RingGeometry(0.42, 0.48, 64, 1, 0, angle);
      
      // Update material color based on charge level
      const chargeColor = new THREE.Color().setHSL(progress * 0.3, 0.8, 0.6);
      this.chargeProgressArc.material.color.copy(chargeColor);
    }
  }

  updateParticles(deltaTime, elapsedTime) {
    // Update light motes
    if (this.lightMotes) {
      const positions = this.lightMotes.geometry.attributes.position;
      const posArray = positions.array;
      
      for (let i = 0; i < posArray.length; i += 3) {
        // Gentle floating movement
        posArray[i + 1] += Math.sin(elapsedTime * 0.5 + i * 0.01) * 0.001;
        
        // Wrap particles that drift off screen
        if (posArray[i + 1] > 6) posArray[i + 1] = -6;
        if (posArray[i + 1] < -6) posArray[i + 1] = 6;
      }
      
      positions.needsUpdate = true;
    }
  }

  updateHUDPositioning() {
    // Keep HUD elements positioned relative to camera
    if (this.camera) {
      const cameraDirection = new THREE.Vector3();
      this.camera.getWorldDirection(cameraDirection);
      
      // Position HUD in front of camera
      const hudPosition = this.camera.position.clone();
      hudPosition.add(cameraDirection.multiplyScalar(15));
      
      this.hudGroup.position.copy(hudPosition);
      this.hudGroup.lookAt(this.camera.position);
    }
  }

  updatePerformanceMetrics() {
    let visibleElements = 0;
    
    this.hudGroup.traverse((child) => {
      if (child.visible) visibleElements++;
    });
    
    this.performanceMetrics.visibleElements = visibleElements;
    this.performanceMetrics.floatingAnimations = this.floatingAnimations.length;
    this.performanceMetrics.updateTime = performance.now();
  }

  // Interaction handling
  handleInteraction(event) {
    event.preventDefault();
    
    // Get mouse/touch position
    const rect = this.renderer.domElement.getBoundingClientRect();
    const x = (event.clientX || event.changedTouches?.[0]?.clientX) - rect.left;
    const y = (event.clientY || event.changedTouches?.[0]?.clientY) - rect.top;
    
    const mouse = new THREE.Vector2();
    mouse.x = (x / rect.width) * 2 - 1;
    mouse.y = -(y / rect.height) * 2 + 1;
    
    // Raycast against HUD elements
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);
    
    const intersects = raycaster.intersectObjects(this.hudGroup.children, true);
    
    if (intersects.length > 0) {
      const intersected = intersects[0].object;
      this.handleHUDElementClick(intersected);
    }
  }

  handleHUDElementClick(element) {
    switch (element.name) {
      case 'SettingsButton':
      case 'SettingsTouchTarget':
        this.toggleSettings();
        break;
      case 'HelpButton':
        this.toggleHelp();
        break;
      case 'EnergyOrbCore':
        this.handleEnergyOrbClick();
        break;
      default:
        console.log(`HUD element clicked: ${element.name}`);
    }
  }

  toggleSettings() {
    this.settingsVisible = !this.settingsVisible;
    
    if (this.settingsPanel) {
      this.settingsPanel.visible = this.settingsVisible;
      
      // Animate panel appearance
      if (this.settingsVisible) {
        this.animateElementIn(this.settingsPanel);
      } else {
        this.animateElementOut(this.settingsPanel);
      }
    }
    
    if (this.onSettingsToggle) {
      this.onSettingsToggle(this.settingsVisible);
    }
    
    console.log(`Settings ${this.settingsVisible ? 'opened' : 'closed'}`);
  }

  toggleHelp() {
    this.helpVisible = !this.helpVisible;
    
    if (this.onHelpToggle) {
      this.onHelpToggle(this.helpVisible);
    }
    
    console.log(`Help ${this.helpVisible ? 'opened' : 'closed'}`);
  }

  handleEnergyOrbClick() {
    // Pulse energy orb on click
    if (this.components.energyOrb) {
      const orbCore = this.components.energyOrb.getObjectByName('EnergyOrbCore');
      if (orbCore) {
        // Temporary brightness increase
        const originalOpacity = orbCore.material.opacity;
        orbCore.material.opacity = 1.0;
        
        setTimeout(() => {
          orbCore.material.opacity = originalOpacity;
        }, 200);
      }
    }
    
    console.log('Energy orb activated');
  }

  // Animation utilities
  addFloatingAnimation(element, config) {
    this.floatingAnimations.push({ element, config });
  }

  animateElementIn(element, duration = 500) {
    const startScale = 0.1;
    const endScale = 1.0;
    const startTime = performance.now();
    
    element.scale.setScalar(startScale);
    element.visible = true;
    
    const animate = () => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / duration);
      
      // Smooth scale animation
      const currentScale = startScale + (endScale - startScale) * this.easeOutCubic(progress);
      element.scale.setScalar(currentScale);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    animate();
  }

  animateElementOut(element, duration = 300) {
    const startScale = 1.0;
    const endScale = 0.1;
    const startTime = performance.now();
    
    const animate = () => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / duration);
      
      const currentScale = startScale + (endScale - startScale) * this.easeInCubic(progress);
      element.scale.setScalar(currentScale);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        element.visible = false;
      }
    };
    
    animate();
  }

  easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  easeInCubic(t) {
    return t * t * t;
  }

  // Utility methods for creating UI elements
  createRuneText(rune, size = 0.1) {
    // Create canvas for rune text
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = '#DAA520';
    ctx.font = `${size * 500}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rune, 32, 32);
    
    // Create texture and material
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.9
    });
    
    // Create mesh
    const geometry = new THREE.PlaneGeometry(size * 2, size * 2);
    return new THREE.Mesh(geometry, material);
  }

  createSymbolMesh(symbol) {
    // Create canvas for symbol
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = '#4ECDC4';
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, 32, 32);
    
    // Create texture and material
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending
    });
    
    // Create mesh
    const geometry = new THREE.PlaneGeometry(0.2, 0.2);
    return new THREE.Mesh(geometry, material);
  }

  // Public API methods
  setEnergyLevel(level) {
    this.currentEnergy = Math.max(0, Math.min(1, level));
    
    if (this.onEnergyChange) {
      this.onEnergyChange(this.currentEnergy);
    }
  }

  setChargeLevel(level) {
    this.portalChargeLevel = Math.max(0, Math.min(1, level));
  }

  setChargingState(isCharging) {
    this.isCharging = isCharging;
    
    if (this.chargeRunes) {
      // Animate runes during charging
      this.chargeRunes.children.forEach((rune, index) => {
        if (isCharging) {
          this.addFloatingAnimation(rune, {
            amplitude: 0.05,
            frequency: 3 + index * 0.5,
            phase: index * Math.PI / 4
          });
        }
      });
    }
  }

  setCurrentLocation(locationId) {
    this.currentLocation = locationId;
    
    // Update breadcrumbs
    this.updateBreadcrumbs();
    
    if (this.onLocationChange) {
      this.onLocationChange(locationId);
    }
  }

  updateBreadcrumbs() {
    // Add current location to navigation path
    if (!this.navigationPath.includes(this.currentLocation)) {
      this.navigationPath.push(this.currentLocation);
      
      // Limit breadcrumb trail length
      if (this.navigationPath.length > 5) {
        this.navigationPath.shift();
      }
    }
    
    // Visual update of breadcrumb display would go here
    console.log(`Navigation path: ${this.navigationPath.join(' → ')}`);
  }

  showHUD() {
    this.hudVisible = true;
    this.hudGroup.visible = true;
    this.animateElementIn(this.hudGroup);
  }

  hideHUD() {
    this.hudVisible = false;
    this.animateElementOut(this.hudGroup, 500);
    setTimeout(() => {
      this.hudGroup.visible = false;
    }, 500);
  }

  toggleHUD() {
    if (this.hudVisible) {
      this.hideHUD();
    } else {
      this.showHUD();
    }
  }

  // Quality management
  setQuality(newQuality) {
    if (QUALITY_SETTINGS[newQuality]) {
      this.options.quality = newQuality;
      this.quality = QUALITY_SETTINGS[newQuality];
      
      // Adjust particle counts
      const hudParticles = this.quality.effects?.hudParticles || 20;
      
      // Recreate particle systems if needed
      if (this.orbParticles) {
        const parent = this.orbParticles.parent;
        if (parent) {
          parent.remove(this.orbParticles);
          this.createOrbParticles(hudParticles);
          if (this.components.energyOrb && this.orbParticles) {
            this.components.energyOrb.add(this.orbParticles);
          }
        }
      }
      
      console.log(`🌌 Cosmic HUD quality updated: ${newQuality}`);
    }
  }

  // Event system
  addEventListener(type, callback) {
    switch (type) {
      case 'settings-toggle':
        this.onSettingsToggle = callback;
        break;
      case 'help-toggle':
        this.onHelpToggle = callback;
        break;
      case 'energy-change':
        this.onEnergyChange = callback;
        break;
      case 'location-change':
        this.onLocationChange = callback;
        break;
    }
    
    return () => this.removeEventListener(type);
  }

  removeEventListener(type) {
    switch (type) {
      case 'settings-toggle':
        this.onSettingsToggle = null;
        break;
      case 'help-toggle':
        this.onHelpToggle = null;
        break;
      case 'energy-change':
        this.onEnergyChange = null;
        break;
      case 'location-change':
        this.onLocationChange = null;
        break;
    }
  }

  // Debug and utility methods
  getHUDState() {
    return {
      visible: this.hudVisible,
      currentEnergy: this.currentEnergy,
      chargeLevel: this.portalChargeLevel,
      isCharging: this.isCharging,
      currentLocation: this.currentLocation,
      navigationPath: [...this.navigationPath],
      settingsVisible: this.settingsVisible,
      helpVisible: this.helpVisible
    };
  }

  getPerformanceMetrics() {
    return { ...this.performanceMetrics };
  }

  // Cleanup
  dispose() {
    console.log('🧹 Disposing Cosmic HUD System...');
    
    // Remove event listeners
    if (this.renderer?.domElement) {
      this.renderer.domElement.removeEventListener('click', this.boundHandleInteraction);
      this.renderer.domElement.removeEventListener('touchend', this.boundHandleInteraction);
    }
    
    // Dispose materials
    this.hudMaterials.forEach(material => material.dispose());
    this.hudMaterials.clear();
    
    // Remove HUD from scene
    if (this.scene && this.hudGroup) {
      this.scene.remove(this.hudGroup);
    }
    
    // Clear animations
    this.floatingAnimations = [];
    
    console.log('✅ Cosmic HUD System disposed');
  }
}

export default CosmicHUD;