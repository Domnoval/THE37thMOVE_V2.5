/**
 * Energy Rings - Glowing Concentric Energy Rings for Portal
 * THE37thMOVE Cosmic Portal Project
 * 
 * Creates 3-5 concentric rings floating around the stone iris with
 * orange/gold energy glow, slow rotation, particle trails, and pulsing intensity.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { QUALITY_SETTINGS } from '../config/quality-settings.js';

export class EnergyRings {
  constructor(options = {}) {
    this.options = {
      portalRadius: options.portalRadius || 4,
      ringCount: options.ringCount || 5,
      baseRadius: options.baseRadius || 5,
      ringSpacing: options.ringSpacing || 0.8,
      thickness: options.thickness || 0.1,
      segments: options.segments || 64,
      quality: options.quality || 'high',
      colors: options.colors || [0xffa500, 0xff8c42, 0xff6b35, 0xff4500, 0xffb347],
      rotationSpeed: options.rotationSpeed || 0.005,
      wobbleAmount: options.wobbleAmount || 0.02,
      pulseSpeed: options.pulseSpeed || 1.5,
      enableParticles: options.enableParticles !== false,
      ...options
    };

    this.quality = QUALITY_SETTINGS[this.options.quality];
    this.group = new THREE.Group();
    this.group.name = 'EnergyRings';

    // Animation properties
    this.time = 0;
    this.pulsePhase = 0;
    this.rotationPhase = 0;

    // Ring data
    this.rings = [];
    this.particleSystems = [];

    // Geometry and material caches
    this.geometries = new Map();
    this.materials = new Map();

    // Quality-based adjustments
    this.adjustQualitySettings();

    this.init();
  }

  adjustQualitySettings() {
    const qualityConfig = this.quality.geometry || {};
    
    // Adjust ring count based on quality
    if (qualityConfig.portalRings) {
      this.options.ringCount = Math.min(this.options.ringCount, qualityConfig.portalRings);
    }

    // Adjust segments based on quality
    if (qualityConfig.ringSegments) {
      this.options.segments = Math.min(this.options.segments, qualityConfig.ringSegments);
    }

    // Adjust particle count
    if (qualityConfig.particleCount) {
      this.particleCountPerRing = Math.floor(qualityConfig.particleCount / this.options.ringCount);
    } else {
      this.particleCountPerRing = 50;
    }

    console.log(`💫 Energy Rings quality: ${this.options.quality}, Rings: ${this.options.ringCount}, Segments: ${this.options.segments}`);
  }

  init() {
    this.createGeometries();
    this.createMaterials();
    this.createRings();
    
    if (this.options.enableParticles && this.quality.effects?.particleEffects !== 'minimal') {
      this.createParticleSystems();
    }
    
    console.log(`💫 Energy Rings created (${this.options.ringCount} rings, Quality: ${this.options.quality})`);
  }

  createGeometries() {
    // Base ring geometry - thin torus for energy ring effect
    const ringGeometry = new THREE.TorusGeometry(
      1, // radius (will be scaled per ring)
      this.options.thickness,
      8, // radialSegments
      this.options.segments // tubularSegments
    );

    // Add custom attributes for energy flow animation
    this.addEnergyFlowAttributes(ringGeometry);
    
    this.geometries.set('ring', ringGeometry);

    // Create particle geometry if needed
    if (this.options.enableParticles) {
      const particleGeometry = new THREE.SphereGeometry(0.02, 6, 6);
      this.geometries.set('particle', particleGeometry);
    }
  }

  addEnergyFlowAttributes(geometry) {
    const positions = geometry.attributes.position;
    const vertexCount = positions.count;
    
    // Energy flow direction and intensity
    const energyFlow = new Float32Array(vertexCount);
    const flowDirection = new Float32Array(vertexCount * 3);
    
    for (let i = 0; i < vertexCount; i++) {
      // Create flowing energy pattern
      const angle = (i / vertexCount) * Math.PI * 2;
      energyFlow[i] = Math.sin(angle * 8) * 0.5 + 0.5; // Pulsing pattern
      
      // Flow direction (tangent to ring)
      flowDirection[i * 3] = -Math.sin(angle); // X
      flowDirection[i * 3 + 1] = Math.cos(angle); // Y  
      flowDirection[i * 3 + 2] = Math.sin(angle * 4) * 0.1; // Z (subtle vertical flow)
    }
    
    geometry.setAttribute('energyFlow', new THREE.BufferAttribute(energyFlow, 1));
    geometry.setAttribute('flowDirection', new THREE.BufferAttribute(flowDirection, 3));
  }

  createMaterials() {
    // Create materials for each ring with different colors
    this.options.colors.forEach((color, index) => {
      const material = new THREE.MeshStandardMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 0.6,
        transparent: true,
        opacity: 0.8,
        roughness: 0.1,
        metalness: 0.2,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        name: `EnergyRing${index}`
      });

      // Store base emissive intensity for animation
      material.userData.baseEmissiveIntensity = 0.6;
      material.userData.baseOpacity = 0.8;
      material.userData.colorIndex = index;
      
      this.materials.set(`ring${index}`, material);
    });

    // Particle material if enabled
    if (this.options.enableParticles) {
      const particleMaterial = new THREE.MeshBasicMaterial({
        color: 0xffa500,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
      });
      
      this.materials.set('particle', particleMaterial);
    }
  }

  createRings() {
    const baseGeometry = this.geometries.get('ring');

    for (let i = 0; i < this.options.ringCount; i++) {
      const ringData = this.createSingleRing(i, baseGeometry);
      this.rings.push(ringData);
      this.group.add(ringData.mesh);
    }
  }

  createSingleRing(index, geometry) {
    const material = this.materials.get(`ring${index % this.options.colors.length}`);
    const mesh = new THREE.Mesh(geometry, material);
    
    // Ring properties
    const radius = this.options.baseRadius + (index * this.options.ringSpacing);
    const rotationSpeed = this.options.rotationSpeed * (1 + index * 0.1); // Vary speed slightly
    const wobblePhase = (index / this.options.ringCount) * Math.PI * 2; // Phase offset
    const pulsePhase = (index / this.options.ringCount) * Math.PI; // Pulse phase offset
    
    // Scale and position ring
    mesh.scale.setScalar(radius);
    mesh.name = `EnergyRing${index}`;
    
    // Enable shadows if quality supports it
    if (this.quality.shadows) {
      mesh.castShadow = false; // Energy rings don't cast shadows
      mesh.receiveShadow = false;
    }

    return {
      mesh,
      index,
      radius,
      baseRadius: radius,
      rotationSpeed,
      wobblePhase,
      pulsePhase,
      wobbleAmount: this.options.wobbleAmount * (1 + index * 0.1),
      material,
      rotation: 0
    };
  }

  createParticleSystems() {
    if (!this.options.enableParticles) return;

    const particleGeometry = this.geometries.get('particle');
    const particleMaterial = this.materials.get('particle');

    this.rings.forEach((ring, ringIndex) => {
      const particleSystem = this.createRingParticleSystem(ring, particleGeometry, particleMaterial);
      this.particleSystems.push(particleSystem);
      this.group.add(particleSystem.group);
    });
  }

  createRingParticleSystem(ring, geometry, material) {
    const particleGroup = new THREE.Group();
    particleGroup.name = `Particles_Ring${ring.index}`;
    
    const particles = [];
    const particleCount = Math.max(10, this.particleCountPerRing);
    
    for (let i = 0; i < particleCount; i++) {
      const particle = new THREE.Mesh(geometry, material.clone());
      const angle = (i / particleCount) * Math.PI * 2;
      
      // Position particles around ring
      const x = Math.cos(angle) * ring.radius;
      const y = Math.sin(angle) * ring.radius;
      const z = (Math.random() - 0.5) * 0.2; // Slight Z variation
      
      particle.position.set(x, y, z);
      particle.scale.setScalar(0.5 + Math.random() * 0.5);
      
      // Particle animation data
      const particleData = {
        mesh: particle,
        baseAngle: angle,
        speed: 0.01 + Math.random() * 0.01,
        phase: Math.random() * Math.PI * 2,
        amplitude: 0.05 + Math.random() * 0.1,
        lifetime: 0.5 + Math.random() * 0.5,
        age: Math.random() * 1.0
      };
      
      particles.push(particleData);
      particleGroup.add(particle);
    }
    
    return {
      group: particleGroup,
      particles,
      ring
    };
  }

  // Animation methods
  update(deltaTime, elapsedTime) {
    this.time = elapsedTime;
    
    this.updateRingAnimations(deltaTime);
    
    if (this.particleSystems.length > 0) {
      this.updateParticleAnimations(deltaTime);
    }
  }

  updateRingAnimations(deltaTime) {
    this.rings.forEach(ring => {
      // Update rotation
      ring.rotation += ring.rotationSpeed;
      
      // Apply rotation with axis variation for organic feel
      ring.mesh.rotation.z = ring.rotation;
      ring.mesh.rotation.x = Math.sin(this.time * 0.3 + ring.wobblePhase) * 0.05;
      ring.mesh.rotation.y = Math.cos(this.time * 0.4 + ring.wobblePhase) * 0.03;
      
      // Update scale for breathing/wobble effect
      const wobble = Math.sin(this.time * 2 + ring.wobblePhase) * ring.wobbleAmount;
      const scale = ring.baseRadius * (1 + wobble);
      ring.mesh.scale.setScalar(scale);
      
      // Update pulsing intensity
      const pulseIntensity = Math.sin(this.time * this.options.pulseSpeed + ring.pulsePhase) * 0.3 + 0.7;
      ring.material.emissiveIntensity = ring.material.userData.baseEmissiveIntensity * pulseIntensity;
      ring.material.opacity = ring.material.userData.baseOpacity * pulseIntensity;
      
      // Subtle color shifting
      const colorShift = Math.sin(this.time * 0.5 + ring.index) * 0.1;
      const baseColor = this.options.colors[ring.material.userData.colorIndex];
      const color = new THREE.Color(baseColor);
      color.multiplyScalar(1 + colorShift);
      ring.material.emissive.copy(color);
    });
  }

  updateParticleAnimations(deltaTime) {
    this.particleSystems.forEach(system => {
      const ringRadius = system.ring.mesh.scale.x;
      
      system.particles.forEach(particle => {
        // Update particle age
        particle.age += deltaTime;
        
        // Reset particle if too old
        if (particle.age > particle.lifetime) {
          particle.age = 0;
          particle.phase = Math.random() * Math.PI * 2;
        }
        
        // Update particle position (following ring)
        const angle = particle.baseAngle + this.time * particle.speed;
        const radius = ringRadius + Math.sin(this.time * 3 + particle.phase) * particle.amplitude;
        
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        const z = Math.sin(this.time * 2 + particle.phase) * 0.1;
        
        particle.mesh.position.set(x, y, z);
        
        // Update particle opacity based on age and ring pulse
        const ageAlpha = 1 - (particle.age / particle.lifetime);
        const pulseAlpha = Math.sin(this.time * this.options.pulseSpeed + system.ring.pulsePhase) * 0.3 + 0.7;
        particle.mesh.material.opacity = ageAlpha * pulseAlpha * 0.6;
        
        // Slight rotation for organic feel
        particle.mesh.rotation.z += deltaTime * 2;
      });
    });
  }

  // Portal state management
  setActivationState(state) {
    // state can be 'dormant', 'charging', 'active'
    const stateConfig = {
      dormant: {
        rotationMultiplier: 0.3,
        pulseMultiplier: 0.5,
        intensityMultiplier: 0.4,
        opacityMultiplier: 0.6
      },
      charging: {
        rotationMultiplier: 0.8,
        pulseMultiplier: 1.5,
        intensityMultiplier: 0.8,
        opacityMultiplier: 0.9
      },
      active: {
        rotationMultiplier: 1.2,
        pulseMultiplier: 2.0,
        intensityMultiplier: 1.0,
        opacityMultiplier: 1.0
      }
    }[state] || { rotationMultiplier: 1, pulseMultiplier: 1, intensityMultiplier: 1, opacityMultiplier: 1 };

    // Update all rings
    this.rings.forEach(ring => {
      ring.rotationSpeed = this.options.rotationSpeed * (1 + ring.index * 0.1) * stateConfig.rotationMultiplier;
      ring.material.userData.baseEmissiveIntensity = 0.6 * stateConfig.intensityMultiplier;
      ring.material.userData.baseOpacity = 0.8 * stateConfig.opacityMultiplier;
    });

    // Update pulse speed
    this.options.pulseSpeed = 1.5 * stateConfig.pulseMultiplier;

    console.log(`💫 Energy Rings activation state: ${state}`);
  }

  // Quality management
  setQuality(newQuality) {
    if (QUALITY_SETTINGS[newQuality]) {
      this.options.quality = newQuality;
      this.quality = QUALITY_SETTINGS[newQuality];
      
      this.adjustQualitySettings();
      this.updateQualityBasedFeatures();
      
      console.log(`💫 Energy Rings quality updated: ${newQuality}`);
    }
  }

  updateQualityBasedFeatures() {
    // Update particle systems based on quality
    if (this.quality.effects?.particleEffects === 'minimal') {
      this.particleSystems.forEach(system => {
        system.group.visible = false;
      });
    } else {
      this.particleSystems.forEach(system => {
        system.group.visible = true;
      });
    }

    // Update material complexity
    this.rings.forEach(ring => {
      if (this.quality.effects?.particleEffects === 'minimal') {
        ring.material.blending = THREE.NormalBlending;
      } else {
        ring.material.blending = THREE.AdditiveBlending;
      }
    });
  }

  // Interaction detection
  getIntersectionDistance(point) {
    let minDistance = Infinity;
    
    this.rings.forEach(ring => {
      const ringCenter = ring.mesh.position.clone();
      const distance = point.distanceTo(ringCenter);
      const ringRadius = ring.mesh.scale.x;
      const distanceToRing = Math.abs(distance - ringRadius);
      
      if (distanceToRing < minDistance) {
        minDistance = distanceToRing;
      }
    });
    
    return minDistance;
  }

  // Utility methods
  getBoundingBox() {
    const box = new THREE.Box3();
    box.setFromObject(this.group);
    return box;
  }

  getWorldPosition() {
    const position = new THREE.Vector3();
    this.group.getWorldPosition(position);
    return position;
  }

  getRingCount() {
    return this.rings.length;
  }

  getRingRadius(index) {
    if (index >= 0 && index < this.rings.length) {
      return this.rings[index].radius;
    }
    return 0;
  }

  // Cleanup
  dispose() {
    console.log('🧹 Disposing Energy Rings...');
    
    // Dispose geometries
    this.geometries.forEach(geometry => geometry.dispose());
    this.geometries.clear();
    
    // Dispose materials
    this.materials.forEach(material => {
      material.dispose();
    });
    this.materials.clear();
    
    // Remove from parent
    if (this.group.parent) {
      this.group.parent.remove(this.group);
    }
    
    this.rings.length = 0;
    this.particleSystems.length = 0;
  }

  // Getters
  get mesh() {
    return this.group;
  }

  get isAnimating() {
    return true; // Always animating
  }

  get maxRadius() {
    if (this.rings.length > 0) {
      const lastRing = this.rings[this.rings.length - 1];
      return lastRing.radius + this.options.thickness;
    }
    return this.options.baseRadius;
  }
}

export default EnergyRings;