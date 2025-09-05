/**
 * Compass System - Ancient-Futuristic Mystical Navigation
 * THE37thMOVE Cosmic Portal Project
 * 
 * Provides a mystical compass interface with Norse rune directions,
 * sacred geometry layout, and quantum-style reality folding transitions.
 * Every move collapses a cosmos - each navigation choice transforms reality.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { QUALITY_SETTINGS } from '../config/quality-settings.js';

export class CompassSystem {
  constructor(foundation, options = {}) {
    this.foundation = foundation;
    this.options = {
      compassRadius: options.compassRadius || 2.5,
      runeCount: options.runeCount || 6,
      enableHapticFeedback: options.enableHapticFeedback !== false,
      enableQuantumEffects: options.enableQuantumEffects !== false,
      enableSacredGeometry: options.enableSacredGeometry !== false,
      glowIntensity: options.glowIntensity || 1.0,
      quality: options.quality || foundation?.qualityLevel || 'high',
      ...options
    };

    if (!foundation) {
      throw new Error('Compass System requires a WebGL Foundation instance');
    }

    this.quality = QUALITY_SETTINGS[this.options.quality];
    this.scene = foundation.scene;
    this.camera = foundation.camera;
    this.renderer = foundation.renderer;

    // Compass components
    this.compassGroup = new THREE.Group();
    this.compassGroup.name = 'MysticalCompass';
    
    // Navigation destinations with Norse runes and cosmic themes
    this.destinations = [
      {
        id: 'portal',
        name: 'Portal Gate',
        rune: 'ᚷ', // Gebo - gift, balance
        position: { angle: 0, radius: this.options.compassRadius },
        color: 0xFF6B35, // Cosmic orange
        glowColor: 0xFFA500,
        description: 'The Central Portal - Gateway to All Realms'
      },
      {
        id: 'gallery',
        name: 'Art Sanctum',
        rune: 'ᚨ', // Ansuz - divine breath, communication
        position: { angle: Math.PI / 3, radius: this.options.compassRadius },
        color: 0x4ECDC4, // Mystic cyan
        glowColor: 0x66FFE6,
        description: 'Gallery of Cosmic Visions and Sacred Art'
      },
      {
        id: 'workshop',
        name: 'Creation Forge',
        rune: 'ᚦ', // Thurisaz - giant, force, transformation
        position: { angle: 2 * Math.PI / 3, radius: this.options.compassRadius },
        color: 0x6A5ACD, // Mystical purple
        glowColor: 0x9370DB,
        description: 'Workshop of Digital Alchemy and Code Magic'
      },
      {
        id: 'about',
        name: 'Origin Story',
        rune: 'ᚱ', // Raidho - journey, quest
        position: { angle: Math.PI, radius: this.options.compassRadius },
        color: 0xFF69B4, // Cosmic pink
        glowColor: 0xFF91C7,
        description: 'The Tale of THE37thMOVE - Origins and Purpose'
      },
      {
        id: 'store',
        name: 'Artifact Vault',
        rune: 'ᚠ', // Fehu - wealth, prosperity
        position: { angle: 4 * Math.PI / 3, radius: this.options.compassRadius },
        color: 0xFFD700, // Golden cosmic
        glowColor: 0xFFE55C,
        description: 'Sacred Artifacts and Mystical Offerings'
      },
      {
        id: 'archive',
        name: 'Memory Codex',
        rune: 'ᛁ', // Isa - ice, preservation, memory
        position: { angle: 5 * Math.PI / 3, radius: this.options.compassRadius },
        color: 0x87CEEB, // Ethereal blue
        glowColor: 0xB0E0E6,
        description: 'Archive of Ancient Wisdom and Future Knowledge'
      }
    ];

    // Interaction state
    this.activeDestination = null;
    this.hoveredDestination = null;
    this.isCharging = false;
    this.chargingProgress = 0;
    this.rotationOffset = 0;

    // Sacred geometry elements
    this.goldenRatio = (1 + Math.sqrt(5)) / 2;
    this.fibonacciSpiral = null;
    this.sacredCircles = [];

    // Animation and effects
    this.time = 0;
    this.quantumFluctuations = [];
    this.energyParticles = null;

    // Interaction detection
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.compassBounds = { radius: this.options.compassRadius * 1.2 };

    // Event callbacks
    this.onDestinationSelected = null;
    this.onDestinationHovered = null;
    this.onCompassActivated = null;
    this.onQuantumCollapse = null;

    // Material cache
    this.materials = new Map();

    this.init();
  }

  async init() {
    try {
      console.log('🧭 Initializing Mystical Compass System...');
      
      await this.createCompassMaterials();
      await this.createCompassGeometry();
      if (this.options.enableSacredGeometry) {
        await this.createSacredGeometry();
      }
      await this.createDestinationRunes();
      if (this.options.enableQuantumEffects) {
        await this.createQuantumEffects();
      }
      
      this.setupInteractionHandlers();
      this.setupAnimationSystem();
      
      // Add compass to scene
      this.scene.add(this.compassGroup);
      
      // Position compass for optimal viewing
      this.positionCompass();
      
      // Register with foundation's frame callback
      this.foundation.addFrameCallback((deltaTime, elapsedTime) => {
        this.update(deltaTime, elapsedTime);
      });

      console.log('🧭 Mystical Compass System initialized successfully');
      
    } catch (error) {
      console.error('❌ Compass System initialization failed:', error);
      throw error;
    }
  }

  async createCompassMaterials() {
    // Base compass plate material - ancient metal with weathering
    const baseCompassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x2C3E50,
      metalness: 0.8,
      roughness: 0.3,
      clearcoat: 0.1,
      clearcoatRoughness: 0.8,
      normalScale: new THREE.Vector2(1.0, 1.0)
    });

    // Rune glow materials for each destination
    this.destinations.forEach(dest => {
      const runeMaterial = new THREE.MeshStandardMaterial({
        color: dest.color,
        emissive: dest.color,
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide
      });
      
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: dest.glowColor,
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });

      this.materials.set(`rune_${dest.id}`, runeMaterial);
      this.materials.set(`glow_${dest.id}`, glowMaterial);
    });

    // Sacred geometry material
    const sacredGeometryMaterial = new THREE.LineBasicMaterial({
      color: 0xDAA520,
      transparent: true,
      opacity: 0.4,
      linewidth: 2
    });

    this.materials.set('base_compass', baseCompassMaterial);
    this.materials.set('sacred_geometry', sacredGeometryMaterial);

    console.log('🎨 Compass materials created');
  }

  async createCompassGeometry() {
    // Create main compass plate - octagonal for eight directions
    const compassGeometry = new THREE.CylinderGeometry(
      this.options.compassRadius,
      this.options.compassRadius * 0.95,
      0.1,
      8 // Octagonal shape
    );

    // Add intricate surface details
    this.addCompassDetails(compassGeometry);

    const compassMesh = new THREE.Mesh(compassGeometry, this.materials.get('base_compass'));
    compassMesh.name = 'CompassBase';
    compassMesh.castShadow = true;
    compassMesh.receiveShadow = true;
    
    this.compassGroup.add(compassMesh);
    this.compassBase = compassMesh;

    // Create center crystal - focal point for energy
    const crystalGeometry = new THREE.OctahedronGeometry(0.15);
    const crystalMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xFFFFFF,
      transmission: 1,
      opacity: 0.1,
      transparent: true,
      roughness: 0,
      ior: 1.5,
      thickness: 0.01,
      envMapIntensity: 1,
      clearcoat: 1,
      clearcoatRoughness: 0
    });

    const centerCrystal = new THREE.Mesh(crystalGeometry, crystalMaterial);
    centerCrystal.name = 'CenterCrystal';
    centerCrystal.position.set(0, 0.1, 0);
    centerCrystal.castShadow = true;
    
    this.compassGroup.add(centerCrystal);
    this.centerCrystal = centerCrystal;

    console.log('🏗️ Compass geometry created');
  }

  addCompassDetails(geometry) {
    // Add procedural surface details for ancient appearance
    const positions = geometry.attributes.position;
    const vertices = positions.array;
    
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i];
      const y = vertices[i + 1];
      const z = vertices[i + 2];
      const distance = Math.sqrt(x * x + z * z);
      
      // Create concentric rings
      const rings = Math.sin(distance * 4) * 0.005;
      vertices[i + 1] = y + rings;
      
      // Add radial patterns
      const angle = Math.atan2(z, x);
      const radialPattern = Math.sin(angle * 8) * 0.003;
      vertices[i + 1] += radialPattern;
    }
    
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  async createSacredGeometry() {
    // Create Fibonacci spiral
    this.createFibonacciSpiral();
    
    // Create sacred circles (Flower of Life inspired)
    this.createSacredCircles();
    
    console.log('📐 Sacred geometry created');
  }

  createFibonacciSpiral() {
    const points = [];
    const spiralTurns = 3;
    const pointCount = 89; // Fibonacci number
    
    for (let i = 0; i < pointCount; i++) {
      const t = i / pointCount;
      const angle = t * spiralTurns * Math.PI * 2;
      const radius = t * this.options.compassRadius * 0.8;
      
      points.push(new THREE.Vector3(
        Math.cos(angle) * radius,
        0.02,
        Math.sin(angle) * radius
      ));
    }
    
    const spiralGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const spiralLine = new THREE.Line(spiralGeometry, this.materials.get('sacred_geometry'));
    spiralLine.name = 'FibonacciSpiral';
    
    this.compassGroup.add(spiralLine);
    this.fibonacciSpiral = spiralLine;
  }

  createSacredCircles() {
    const circleCount = 6;
    const baseRadius = this.options.compassRadius / 3;
    
    for (let i = 0; i < circleCount; i++) {
      const angle = (i / circleCount) * Math.PI * 2;
      const circleGeometry = new THREE.RingGeometry(
        baseRadius * 0.9,
        baseRadius * 1.1,
        32
      );
      
      const circle = new THREE.Mesh(circleGeometry, this.materials.get('sacred_geometry'));
      circle.name = `SacredCircle_${i}`;
      circle.position.set(
        Math.cos(angle) * baseRadius,
        0.01,
        Math.sin(angle) * baseRadius
      );
      circle.rotation.x = -Math.PI / 2;
      
      this.compassGroup.add(circle);
      this.sacredCircles.push(circle);
    }
  }

  async createDestinationRunes() {
    const fontLoader = new THREE.FontLoader();
    
    // For each destination, create a rune symbol
    this.destinations.forEach(async (dest, index) => {
      await this.createRuneSymbol(dest, index);
    });
    
    console.log('🔮 Destination runes created');
  }

  async createRuneSymbol(destination, index) {
    // Create rune using TextGeometry (fallback to plane if font unavailable)
    const runeGeometry = new THREE.PlaneGeometry(0.3, 0.3);
    
    // Create rune canvas texture
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    
    // Draw rune symbol
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 80px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(destination.rune, 64, 64);
    
    const runeTexture = new THREE.CanvasTexture(canvas);
    runeTexture.needsUpdate = true;
    
    const runeMaterial = this.materials.get(`rune_${destination.id}`).clone();
    runeMaterial.map = runeTexture;
    runeMaterial.transparent = true;
    
    const runeMesh = new THREE.Mesh(runeGeometry, runeMaterial);
    runeMesh.name = `Rune_${destination.id}`;
    runeMesh.userData = { destination };
    
    // Position rune around compass
    const angle = destination.position.angle;
    const radius = destination.position.radius;
    runeMesh.position.set(
      Math.cos(angle) * radius,
      0.15,
      Math.sin(angle) * radius
    );
    runeMesh.rotation.x = -Math.PI / 2;
    
    // Create glow effect
    const glowGeometry = new THREE.PlaneGeometry(0.6, 0.6);
    const glowMesh = new THREE.Mesh(glowGeometry, this.materials.get(`glow_${destination.id}`));
    glowMesh.name = `RuneGlow_${destination.id}`;
    glowMesh.position.copy(runeMesh.position);
    glowMesh.position.y = 0.12;
    glowMesh.rotation.x = -Math.PI / 2;
    
    this.compassGroup.add(runeMesh);
    this.compassGroup.add(glowMesh);
    
    // Store references
    destination.runeMesh = runeMesh;
    destination.glowMesh = glowMesh;
  }

  async createQuantumEffects() {
    // Create quantum fluctuation particles
    this.createQuantumParticles();
    
    // Create reality distortion field around compass
    this.createRealityField();
    
    console.log('⚛️ Quantum effects created');
  }

  createQuantumParticles() {
    const particleCount = this.quality.geometry?.particleCount || 200;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      // Random positions in spherical volume around compass
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = Math.random() * this.options.compassRadius * 2;
      
      positions[i3] = Math.sin(phi) * Math.cos(theta) * radius;
      positions[i3 + 1] = (Math.random() - 0.5) * 0.5;
      positions[i3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;
      
      // Quantum-style colors (shifting between possibilities)
      const hue = Math.random();
      colors[i3] = hue; // Will be interpreted as HSV
      colors[i3 + 1] = 0.8; // Saturation
      colors[i3 + 2] = 0.9; // Value
      
      sizes[i] = Math.random() * 0.1 + 0.05;
    }
    
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });
    
    this.energyParticles = new THREE.Points(particleGeometry, particleMaterial);
    this.energyParticles.name = 'QuantumParticles';
    this.compassGroup.add(this.energyParticles);
  }

  createRealityField() {
    // Create subtle distortion field visualization
    const fieldGeometry = new THREE.RingGeometry(
      this.options.compassRadius * 1.5,
      this.options.compassRadius * 2.5,
      64
    );
    
    const fieldMaterial = new THREE.MeshBasicMaterial({
      color: 0x9370DB,
      transparent: true,
      opacity: 0.05,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    
    const realityField = new THREE.Mesh(fieldGeometry, fieldMaterial);
    realityField.name = 'RealityField';
    realityField.position.set(0, 0.02, 0);
    realityField.rotation.x = -Math.PI / 2;
    
    this.compassGroup.add(realityField);
    this.realityField = realityField;
  }

  setupInteractionHandlers() {
    // Mouse and touch event handlers
    this.boundHandleMouseMove = this.handleMouseMove.bind(this);
    this.boundHandleMouseDown = this.handleMouseDown.bind(this);
    this.boundHandleMouseUp = this.handleMouseUp.bind(this);
    
    const canvas = this.foundation.renderer.domElement;
    canvas.addEventListener('mousemove', this.boundHandleMouseMove);
    canvas.addEventListener('mousedown', this.boundHandleMouseDown);
    canvas.addEventListener('mouseup', this.boundHandleMouseUp);
    
    // Touch support
    canvas.addEventListener('touchstart', this.boundHandleMouseDown);
    canvas.addEventListener('touchmove', this.boundHandleMouseMove);
    canvas.addEventListener('touchend', this.boundHandleMouseUp);
    
    console.log('🖱️ Compass interaction handlers initialized');
  }

  setupAnimationSystem() {
    // Store animation functions
    this.animations = {
      compass: this.animateCompass.bind(this),
      runes: this.animateRunes.bind(this),
      quantum: this.animateQuantumEffects.bind(this),
      charging: this.animateCharging.bind(this)
    };
    
    console.log('⚡ Compass animation system initialized');
  }

  positionCompass() {
    // Position compass in optimal viewing position
    this.compassGroup.position.set(0, -1, 2);
    this.compassGroup.rotation.x = -Math.PI / 8; // Slight tilt for better viewing
  }

  // Main update loop
  update(deltaTime, elapsedTime) {
    this.time = elapsedTime;
    
    // Update all animation systems
    Object.values(this.animations).forEach(animation => {
      try {
        animation(deltaTime, elapsedTime);
      } catch (error) {
        console.error('Compass animation error:', error);
      }
    });
    
    // Update interaction detection
    this.updateInteractionDetection();
    
    // Update charging progress
    if (this.isCharging) {
      this.updateChargingProgress(deltaTime);
    }
  }

  animateCompass(deltaTime, elapsedTime) {
    if (!this.compassBase) return;
    
    // Gentle rotation of compass base
    this.rotationOffset += deltaTime * 0.1;
    this.compassBase.rotation.y = this.rotationOffset;
    
    // Subtle breathing effect
    const breathe = Math.sin(elapsedTime * 0.8) * 0.02 + 1.0;
    this.compassBase.scale.setScalar(breathe);
    
    // Center crystal rotation and glow
    if (this.centerCrystal) {
      this.centerCrystal.rotation.y = elapsedTime * 2;
      this.centerCrystal.rotation.x = Math.sin(elapsedTime) * 0.2;
      
      // Pulsing glow
      const pulse = Math.sin(elapsedTime * 3) * 0.3 + 0.7;
      this.centerCrystal.material.emissiveIntensity = pulse;
    }
  }

  animateRunes(deltaTime, elapsedTime) {
    this.destinations.forEach((dest, index) => {
      if (!dest.runeMesh || !dest.glowMesh) return;
      
      // Floating animation with individual phases
      const phase = (index / this.destinations.length) * Math.PI * 2;
      const float = Math.sin(elapsedTime * 1.5 + phase) * 0.05;
      dest.runeMesh.position.y = 0.15 + float;
      dest.glowMesh.position.y = 0.12 + float;
      
      // Rune rotation for mystical effect
      dest.runeMesh.rotation.z = Math.sin(elapsedTime * 0.7 + phase) * 0.1;
      
      // Enhanced glow for hovered/active destinations
      let glowIntensity = 0.2;
      if (dest.id === this.hoveredDestination?.id) {
        glowIntensity = 0.6 + Math.sin(elapsedTime * 5) * 0.2;
      } else if (dest.id === this.activeDestination?.id) {
        glowIntensity = 0.8;
      }
      
      dest.glowMesh.material.opacity = glowIntensity;
      
      // Enhanced rune material glow
      dest.runeMesh.material.emissiveIntensity = glowIntensity * 0.5;
    });
  }

  animateQuantumEffects(deltaTime, elapsedTime) {
    if (!this.energyParticles) return;
    
    const positions = this.energyParticles.geometry.attributes.position;
    const colors = this.energyParticles.geometry.attributes.color;
    const posArray = positions.array;
    const colorArray = colors.array;
    
    for (let i = 0; i < posArray.length; i += 3) {
      // Quantum fluctuation - particles phase in and out of existence
      const particleTime = elapsedTime + i * 0.01;
      const fluctuation = Math.sin(particleTime * 2) * 0.5 + 0.5;
      
      // Move particles in quantum probability clouds
      const baseRadius = Math.sqrt(posArray[i] * posArray[i] + posArray[i + 2] * posArray[i + 2]);
      const angle = Math.atan2(posArray[i + 2], posArray[i]) + deltaTime * 0.2;
      
      posArray[i] = Math.cos(angle) * baseRadius;
      posArray[i + 2] = Math.sin(angle) * baseRadius;
      posArray[i + 1] += Math.sin(particleTime * 3) * 0.001;
      
      // Color shifting for quantum uncertainty
      const hue = (Math.sin(particleTime * 0.5) + 1) * 0.5;
      colorArray[i] = hue;
    }
    
    positions.needsUpdate = true;
    colors.needsUpdate = true;
    
    // Reality field distortion
    if (this.realityField) {
      const distortion = Math.sin(elapsedTime * 1.2) * 0.1 + 1.0;
      this.realityField.scale.setScalar(distortion);
      this.realityField.material.opacity = 0.05 + Math.sin(elapsedTime * 2) * 0.02;
    }
  }

  animateCharging(deltaTime, elapsedTime) {
    if (!this.isCharging) return;
    
    // Visual charging effects
    const chargingIntensity = this.chargingProgress;
    
    // Enhanced compass glow
    if (this.compassBase && this.compassBase.material.emissive) {
      this.compassBase.material.emissive.setScalar(chargingIntensity * 0.2);
    }
    
    // Particle acceleration during charging
    if (this.energyParticles) {
      this.energyParticles.material.opacity = 0.6 + chargingIntensity * 0.4;
    }
    
    // Sacred geometry activation
    this.sacredCircles.forEach((circle, index) => {
      const phase = (index / this.sacredCircles.length) * Math.PI * 2;
      const activation = Math.sin(elapsedTime * 5 + phase) * chargingIntensity;
      circle.material.opacity = 0.4 + activation * 0.3;
    });
  }

  updateInteractionDetection() {
    if (!this.foundation.camera) return;
    
    // Update raycaster
    this.raycaster.setFromCamera(this.mouse, this.foundation.camera);
    
    // Check intersections with rune meshes
    const runeObjects = this.destinations
      .map(dest => dest.runeMesh)
      .filter(mesh => mesh);
      
    const intersects = this.raycaster.intersectObjects(runeObjects);
    
    const previousHovered = this.hoveredDestination;
    this.hoveredDestination = null;
    
    if (intersects.length > 0) {
      const intersectedObject = intersects[0].object;
      this.hoveredDestination = intersectedObject.userData.destination;
      
      // Trigger hover event
      if (this.hoveredDestination !== previousHovered && this.onDestinationHovered) {
        this.onDestinationHovered(this.hoveredDestination);
      }
      
      // Haptic feedback simulation
      if (this.options.enableHapticFeedback && this.hoveredDestination !== previousHovered) {
        this.triggerHapticFeedback('hover');
      }
    }
  }

  updateChargingProgress(deltaTime) {
    const chargingSpeed = 2.0; // Complete charge in 0.5 seconds
    this.chargingProgress = Math.min(1.0, this.chargingProgress + deltaTime * chargingSpeed);
    
    if (this.chargingProgress >= 1.0) {
      this.completeChargingSequence();
    }
  }

  // Interaction handlers
  handleMouseMove(event) {
    const rect = this.foundation.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  handleMouseDown(event) {
    if (this.hoveredDestination && !this.isCharging) {
      this.startChargingSequence(this.hoveredDestination);
    }
  }

  handleMouseUp(event) {
    if (this.isCharging) {
      this.cancelChargingSequence();
    }
  }

  // Charging and activation
  startChargingSequence(destination) {
    console.log(`🔮 Starting charging sequence for: ${destination.name}`);
    
    this.isCharging = true;
    this.chargingProgress = 0;
    this.activeDestination = destination;
    
    // Visual feedback
    this.triggerHapticFeedback('charge_start');
    
    // Dispatch event
    if (this.onCompassActivated) {
      this.onCompassActivated('charging', destination);
    }
    
    // Foundation event
    this.foundation.dispatchEvent('compass-charging-start', {
      destination: destination,
      compass: this
    });
  }

  completeChargingSequence() {
    if (!this.activeDestination) return;
    
    console.log(`✨ Compass charged! Activating destination: ${this.activeDestination.name}`);
    
    // Trigger quantum collapse effect
    this.triggerQuantumCollapse();
    
    // Complete haptic feedback
    this.triggerHapticFeedback('charge_complete');
    
    // Dispatch selection event
    if (this.onDestinationSelected) {
      this.onDestinationSelected(this.activeDestination);
    }
    
    // Foundation event
    this.foundation.dispatchEvent('compass-destination-selected', {
      destination: this.activeDestination,
      compass: this
    });
    
    // Reset charging state
    this.isCharging = false;
    this.chargingProgress = 0;
  }

  cancelChargingSequence() {
    if (!this.isCharging) return;
    
    console.log('❌ Charging sequence cancelled');
    
    this.isCharging = false;
    this.chargingProgress = 0;
    this.activeDestination = null;
    
    this.triggerHapticFeedback('charge_cancel');
  }

  triggerQuantumCollapse() {
    console.log('⚛️ Triggering quantum collapse - Every Move Collapses a Cosmos');
    
    // Create collapse wave effect
    this.createCollapseWave();
    
    // Dispatch collapse event
    if (this.onQuantumCollapse) {
      this.onQuantumCollapse(this.activeDestination);
    }
    
    // Foundation event
    this.foundation.dispatchEvent('quantum-collapse', {
      destination: this.activeDestination,
      compass: this
    });
  }

  createCollapseWave() {
    // Create expanding energy wave from compass center
    const waveGeometry = new THREE.RingGeometry(0, 0.1, 32);
    const waveMaterial = new THREE.MeshBasicMaterial({
      color: this.activeDestination.glowColor,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    
    const collapseWave = new THREE.Mesh(waveGeometry, waveMaterial);
    collapseWave.name = 'CollapseWave';
    collapseWave.position.copy(this.compassGroup.position);
    collapseWave.position.y += 0.2;
    collapseWave.rotation.x = -Math.PI / 2;
    
    this.scene.add(collapseWave);
    
    // Animate wave expansion and fade
    const startTime = performance.now();
    const animate = () => {
      const elapsed = (performance.now() - startTime) / 1000;
      const progress = Math.min(1, elapsed / 2); // 2-second animation
      
      // Expand wave
      const maxRadius = this.options.compassRadius * 5;
      waveGeometry.parameters.outerRadius = progress * maxRadius;
      waveGeometry.dispose();
      const newGeometry = new THREE.RingGeometry(0, progress * maxRadius, 32);
      collapseWave.geometry = newGeometry;
      
      // Fade out
      waveMaterial.opacity = 0.8 * (1 - progress);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        // Clean up
        this.scene.remove(collapseWave);
        newGeometry.dispose();
        waveMaterial.dispose();
      }
    };
    
    animate();
  }

  triggerHapticFeedback(type) {
    if (!this.options.enableHapticFeedback) return;
    
    // Simulate haptic feedback with visual pulses
    const pulseColor = type === 'hover' ? 0xFFFFFF : 
                      type === 'charge_complete' ? 0x00FF00 : 0xFF6B35;
    
    // Create brief flash effect on center crystal
    if (this.centerCrystal) {
      const originalEmissive = this.centerCrystal.material.emissive.getHex();
      this.centerCrystal.material.emissive.setHex(pulseColor);
      
      setTimeout(() => {
        this.centerCrystal.material.emissive.setHex(originalEmissive);
      }, 100);
    }
    
    // Actual haptic feedback for supported devices
    if (navigator.vibrate) {
      const pattern = {
        'hover': [10],
        'charge_start': [50, 30, 50],
        'charge_complete': [100, 50, 100, 50, 100],
        'charge_cancel': [30]
      }[type] || [10];
      
      navigator.vibrate(pattern);
    }
  }

  // Utility methods
  getCompassCenter() {
    const center = new THREE.Vector3();
    this.compassGroup.getWorldPosition(center);
    return center;
  }

  getDestinationByID(id) {
    return this.destinations.find(dest => dest.id === id);
  }

  setActiveDestination(destinationId) {
    const destination = this.getDestinationByID(destinationId);
    if (destination) {
      this.activeDestination = destination;
      console.log(`🎯 Active destination set: ${destination.name}`);
    }
  }

  showCompass() {
    this.compassGroup.visible = true;
    console.log('👁️ Compass visible');
  }

  hideCompass() {
    this.compassGroup.visible = false;
    console.log('🫥 Compass hidden');
  }

  // Quality management
  setQuality(newQuality) {
    if (QUALITY_SETTINGS[newQuality]) {
      this.options.quality = newQuality;
      this.quality = QUALITY_SETTINGS[newQuality];
      
      // Update quantum effects based on quality
      if (this.energyParticles) {
        const particleCount = this.quality.geometry?.particleCount || 200;
        // Recreate particles with new count if significantly different
      }
      
      console.log(`🧭 Compass quality updated: ${newQuality}`);
    }
  }

  // Event system
  addEventListener(type, callback) {
    switch (type) {
      case 'destination-selected':
        this.onDestinationSelected = callback;
        break;
      case 'destination-hovered':
        this.onDestinationHovered = callback;
        break;
      case 'compass-activated':
        this.onCompassActivated = callback;
        break;
      case 'quantum-collapse':
        this.onQuantumCollapse = callback;
        break;
    }
    
    return () => this.removeEventListener(type);
  }

  removeEventListener(type) {
    switch (type) {
      case 'destination-selected':
        this.onDestinationSelected = null;
        break;
      case 'destination-hovered':
        this.onDestinationHovered = null;
        break;
      case 'compass-activated':
        this.onCompassActivated = null;
        break;
      case 'quantum-collapse':
        this.onQuantumCollapse = null;
        break;
    }
  }

  // Debug and utilities
  getDebugInfo() {
    return {
      activeDestination: this.activeDestination?.id || 'none',
      hoveredDestination: this.hoveredDestination?.id || 'none',
      isCharging: this.isCharging,
      chargingProgress: this.chargingProgress,
      destinations: this.destinations.map(d => ({
        id: d.id,
        name: d.name,
        rune: d.rune
      })),
      quality: this.options.quality,
      compassPosition: this.compassGroup.position.toArray()
    };
  }

  // Cleanup
  dispose() {
    console.log('🧹 Disposing Compass System...');
    
    // Remove event listeners
    const canvas = this.foundation?.renderer?.domElement;
    if (canvas) {
      canvas.removeEventListener('mousemove', this.boundHandleMouseMove);
      canvas.removeEventListener('mousedown', this.boundHandleMouseDown);
      canvas.removeEventListener('mouseup', this.boundHandleMouseUp);
      canvas.removeEventListener('touchstart', this.boundHandleMouseDown);
      canvas.removeEventListener('touchmove', this.boundHandleMouseMove);
      canvas.removeEventListener('touchend', this.boundHandleMouseUp);
    }
    
    // Dispose materials
    this.materials.forEach(material => material.dispose());
    this.materials.clear();
    
    // Remove from scene
    if (this.scene && this.compassGroup) {
      this.scene.remove(this.compassGroup);
    }
    
    // Clear references
    this.destinations.forEach(dest => {
      dest.runeMesh = null;
      dest.glowMesh = null;
    });
    
    console.log('✅ Compass System disposed');
  }

  // Getters
  get isVisible() {
    return this.compassGroup.visible;
  }

  get isActive() {
    return !!this.activeDestination;
  }
}

export default CompassSystem;