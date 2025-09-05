/**
 * Portal Atmosphere - Cosmic Mist and Floating Energy Particles
 * THE37thMOVE Cosmic Portal Project
 * 
 * Advanced GPU-accelerated particle system creating mystical atmospheric effects
 * including cosmic mist, floating energy particles, dust motes, electromagnetic
 * disturbances, and quality-based particle count management.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export class PortalAtmosphere {
  constructor(options = {}) {
    this.options = {
      particleCount: options.particleCount || 2000,
      mistDensity: options.mistDensity || 0.6,
      energyParticleCount: options.energyParticleCount || 500,
      dustCount: options.dustCount || 1000,
      disturbanceCount: options.disturbanceCount || 200,
      boundaryRadius: options.boundaryRadius || 8.0,
      boundaryHeight: options.boundaryHeight || 6.0,
      quality: options.quality || 'high',
      colors: {
        mist: new THREE.Color(0x4ecdc4), // Cyan mystical mist
        energy: new THREE.Color(0xffa500), // Orange energy particles
        dust: new THREE.Color(0x888888), // Neutral dust
        disturbance: new THREE.Color(0x66b3ff), // Blue electromagnetic
        ambient: new THREE.Color(0x2a2a3a) // Dark ambient
      },
      animation: {
        mistSpeed: 0.3,
        energySpeed: 1.2,
        dustSpeed: 0.1,
        disturbanceSpeed: 2.0,
        turbulence: 0.5
      },
      ...options
    };

    this.time = 0;
    this.activationLevel = 0;
    this.targetActivation = 0;
    this.mistSystem = null;
    this.energySystem = null;
    this.dustSystem = null;
    this.disturbanceSystem = null;
    
    this.initializeParticleSystems();
  }

  initializeParticleSystems() {
    // Create individual particle systems
    this.mistSystem = this.createMistSystem();
    this.energySystem = this.createEnergyParticleSystem();
    this.dustSystem = this.createDustSystem();
    this.disturbanceSystem = this.createDisturbanceSystem();
  }

  // Cosmic Mist System - Large scale atmospheric fog
  createMistSystem() {
    const count = Math.floor(this.options.particleCount * this.getQualityMultiplier());
    const geometry = new THREE.BufferGeometry();

    // Position, velocity, life attributes
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const alphas = new Float32Array(count);
    const phases = new Float32Array(count);
    const lifetimes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Random spherical distribution around portal
      const radius = Math.random() * this.options.boundaryRadius;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.8; // Slightly flattened sphere

      positions[i * 3] = Math.cos(theta) * Math.cos(phi) * radius;
      positions[i * 3 + 1] = Math.sin(phi) * this.options.boundaryHeight * 0.5;
      positions[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * radius;

      // Gentle floating motion
      velocities[i * 3] = (Math.random() - 0.5) * this.options.animation.mistSpeed;
      velocities[i * 3 + 1] = Math.random() * this.options.animation.mistSpeed * 0.3;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * this.options.animation.mistSpeed;

      scales[i] = 0.3 + Math.random() * 0.5;
      alphas[i] = Math.random() * this.options.mistDensity;
      phases[i] = Math.random() * Math.PI * 2;
      lifetimes[i] = 10 + Math.random() * 20; // 10-30 second lifetime
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));
    geometry.setAttribute('phase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('lifetime', new THREE.BufferAttribute(lifetimes, 1));

    // Shader material for mist
    const material = new THREE.ShaderMaterial({
      uniforms: {
        u_time: { value: 0 },
        u_activation: { value: 0 },
        u_color: { value: this.options.colors.mist },
        u_portal_position: { value: new THREE.Vector3(0, 0, 0) },
        u_turbulence: { value: this.options.animation.turbulence },
        u_mist_density: { value: this.options.mistDensity },
        u_boundary_radius: { value: this.options.boundaryRadius },
        u_quality: { value: this.getQualityMultiplier() }
      },
      vertexShader: this.getMistVertexShader(),
      fragmentShader: this.getMistFragmentShader(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: false
    });

    const system = new THREE.Points(geometry, material);
    system.userData = { type: 'mist', count };
    
    return system;
  }

  // Energy Particle System - Glowing energy orbs
  createEnergyParticleSystem() {
    const count = Math.floor(this.options.energyParticleCount * this.getQualityMultiplier());
    const geometry = new THREE.BufferGeometry();

    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const energies = new Float32Array(count);
    const phases = new Float32Array(count);
    const orbitRadii = new Float32Array(count);
    const orbitSpeeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Spiral distribution around portal
      const orbitRadius = 1.5 + Math.random() * 4.0;
      const angle = Math.random() * Math.PI * 2;
      const height = (Math.random() - 0.5) * 4.0;

      positions[i * 3] = Math.cos(angle) * orbitRadius;
      positions[i * 3 + 1] = height;
      positions[i * 3 + 2] = Math.sin(angle) * orbitRadius;

      // Orbital motion with some randomness
      const tangentVel = this.options.animation.energySpeed;
      velocities[i * 3] = -Math.sin(angle) * tangentVel;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * tangentVel * 0.3;
      velocities[i * 3 + 2] = Math.cos(angle) * tangentVel;

      scales[i] = 0.05 + Math.random() * 0.1;
      energies[i] = 0.3 + Math.random() * 0.7;
      phases[i] = Math.random() * Math.PI * 2;
      orbitRadii[i] = orbitRadius;
      orbitSpeeds[i] = 0.5 + Math.random() * 1.0;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('energy', new THREE.BufferAttribute(energies, 1));
    geometry.setAttribute('phase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('orbitRadius', new THREE.BufferAttribute(orbitRadii, 1));
    geometry.setAttribute('orbitSpeed', new THREE.BufferAttribute(orbitSpeeds, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        u_time: { value: 0 },
        u_activation: { value: 0 },
        u_color: { value: this.options.colors.energy },
        u_portal_position: { value: new THREE.Vector3(0, 0, 0) },
        u_energy_intensity: { value: 1.0 },
        u_portal_pull: { value: 0.5 }
      },
      vertexShader: this.getEnergyVertexShader(),
      fragmentShader: this.getEnergyFragmentShader(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const system = new THREE.Points(geometry, material);
    system.userData = { type: 'energy', count };
    
    return system;
  }

  // Dust Mote System - Fine particles illuminated by portal glow
  createDustSystem() {
    const count = Math.floor(this.options.dustCount * this.getQualityMultiplier());
    const geometry = new THREE.BufferGeometry();

    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const brightnesses = new Float32Array(count);
    
    for (let i = 0; i < count; i++) {
      // Random distribution in a larger area
      const radius = Math.random() * this.options.boundaryRadius * 1.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;

      positions[i * 3] = Math.cos(theta) * Math.cos(phi) * radius;
      positions[i * 3 + 1] = Math.sin(phi) * this.options.boundaryHeight;
      positions[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * radius;

      // Very slow drift motion
      velocities[i * 3] = (Math.random() - 0.5) * this.options.animation.dustSpeed;
      velocities[i * 3 + 1] = Math.random() * this.options.animation.dustSpeed * 0.5;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * this.options.animation.dustSpeed;

      scales[i] = 0.02 + Math.random() * 0.03;
      brightnesses[i] = 0.1 + Math.random() * 0.3;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('brightness', new THREE.BufferAttribute(brightnesses, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        u_time: { value: 0 },
        u_activation: { value: 0 },
        u_color: { value: this.options.colors.dust },
        u_portal_position: { value: new THREE.Vector3(0, 0, 0) },
        u_portal_glow: { value: this.options.colors.energy },
        u_illumination_radius: { value: 5.0 }
      },
      vertexShader: this.getDustVertexShader(),
      fragmentShader: this.getDustFragmentShader(),
      transparent: true,
      depthWrite: false
    });

    const system = new THREE.Points(geometry, material);
    system.userData = { type: 'dust', count };
    
    return system;
  }

  // Electromagnetic Disturbance System - Fast-moving charged particles
  createDisturbanceSystem() {
    const count = Math.floor(this.options.disturbanceCount * this.getQualityMultiplier());
    const geometry = new THREE.BufferGeometry();

    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const charges = new Float32Array(count);
    const lifetimes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Start near the portal center
      const startRadius = 0.5 + Math.random() * 1.5;
      const angle = Math.random() * Math.PI * 2;
      
      positions[i * 3] = Math.cos(angle) * startRadius;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 2.0;
      positions[i * 3 + 2] = Math.sin(angle) * startRadius;

      // High speed radial motion with some randomness
      const speed = this.options.animation.disturbanceSpeed * (0.5 + Math.random());
      const direction = new THREE.Vector3(
        positions[i * 3] + (Math.random() - 0.5),
        positions[i * 3 + 1] + (Math.random() - 0.5),
        positions[i * 3 + 2] + (Math.random() - 0.5)
      ).normalize();

      velocities[i * 3] = direction.x * speed;
      velocities[i * 3 + 1] = direction.y * speed * 0.5;
      velocities[i * 3 + 2] = direction.z * speed;

      charges[i] = Math.random() > 0.5 ? 1.0 : -1.0; // Positive or negative charge
      lifetimes[i] = 2 + Math.random() * 3; // 2-5 second lifetime
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    geometry.setAttribute('charge', new THREE.BufferAttribute(charges, 1));
    geometry.setAttribute('lifetime', new THREE.BufferAttribute(lifetimes, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        u_time: { value: 0 },
        u_activation: { value: 0 },
        u_positive_color: { value: this.options.colors.energy },
        u_negative_color: { value: this.options.colors.disturbance },
        u_portal_position: { value: new THREE.Vector3(0, 0, 0) },
        u_electromagnetic_strength: { value: 1.0 }
      },
      vertexShader: this.getDisturbanceVertexShader(),
      fragmentShader: this.getDisturbanceFragmentShader(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const system = new THREE.Points(geometry, material);
    system.userData = { type: 'disturbance', count };
    
    return system;
  }

  // Shader code for mist system
  getMistVertexShader() {
    return `
      attribute vec3 velocity;
      attribute float scale;
      attribute float alpha;
      attribute float phase;
      attribute float lifetime;
      
      uniform float u_time;
      uniform float u_activation;
      uniform vec3 u_portal_position;
      uniform float u_turbulence;
      uniform float u_boundary_radius;
      
      varying float v_alpha;
      varying vec2 v_uv;
      
      // Noise function
      float noise(vec3 p) {
        return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
      }
      
      void main() {
        vec3 pos = position;
        
        // Apply velocity and turbulence
        pos += velocity * u_time;
        
        // Add turbulent motion
        vec3 turbulence = vec3(
          sin(u_time * 0.7 + phase) * u_turbulence,
          cos(u_time * 0.5 + phase * 1.3) * u_turbulence * 0.5,
          sin(u_time * 0.9 + phase * 0.7) * u_turbulence
        );
        pos += turbulence;
        
        // Portal attraction effect
        vec3 to_portal = u_portal_position - pos;
        float dist_to_portal = length(to_portal);
        vec3 portal_pull = normalize(to_portal) * (u_activation * 0.1) / (dist_to_portal + 1.0);
        pos += portal_pull;
        
        // Boundary wrapping
        if (length(pos - u_portal_position) > u_boundary_radius) {
          pos = u_portal_position + normalize(pos - u_portal_position) * u_boundary_radius * 0.8;
        }
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        
        // Scale with distance and activation
        float final_scale = scale * (1.0 + u_activation * 0.5);
        gl_PointSize = final_scale * (300.0 / -mvPosition.z);
        
        v_alpha = alpha * (0.3 + u_activation * 0.7);
        v_uv = vec2(0.5);
        
        gl_Position = projectionMatrix * mvPosition;
      }
    `;
  }

  getMistFragmentShader() {
    return `
      uniform vec3 u_color;
      uniform float u_mist_density;
      
      varying float v_alpha;
      varying vec2 v_uv;
      
      void main() {
        vec2 center = gl_PointCoord - 0.5;
        float dist = length(center);
        
        // Soft circular falloff
        float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
        alpha *= alpha; // Softer falloff
        
        alpha *= v_alpha * u_mist_density;
        
        // Slight color variation
        vec3 color = u_color * (0.8 + 0.4 * (1.0 - dist));
        
        gl_FragColor = vec4(color, alpha);
      }
    `;
  }

  // Energy particle shaders
  getEnergyVertexShader() {
    return `
      attribute vec3 velocity;
      attribute float scale;
      attribute float energy;
      attribute float phase;
      attribute float orbitRadius;
      attribute float orbitSpeed;
      
      uniform float u_time;
      uniform float u_activation;
      uniform vec3 u_portal_position;
      uniform float u_portal_pull;
      
      varying float v_energy;
      varying float v_phase;
      
      void main() {
        vec3 pos = position;
        
        // Orbital motion
        float orbit_time = u_time * orbitSpeed + phase;
        vec3 orbit_center = u_portal_position + vec3(0, pos.y, 0);
        pos.x = orbit_center.x + cos(orbit_time) * orbitRadius;
        pos.z = orbit_center.z + sin(orbit_time) * orbitRadius;
        
        // Vertical bobbing
        pos.y += sin(u_time * 2.0 + phase) * 0.3;
        
        // Portal attraction for activated state
        vec3 to_portal = u_portal_position - pos;
        float pull_strength = u_activation * u_portal_pull;
        pos += normalize(to_portal) * pull_strength * 0.1;
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        
        float final_scale = scale * (1.0 + energy * u_activation);
        gl_PointSize = final_scale * (100.0 / -mvPosition.z);
        
        v_energy = energy * (0.5 + u_activation * 0.5);
        v_phase = phase + u_time;
        
        gl_Position = projectionMatrix * mvPosition;
      }
    `;
  }

  getEnergyFragmentShader() {
    return `
      uniform vec3 u_color;
      uniform float u_energy_intensity;
      
      varying float v_energy;
      varying float v_phase;
      
      void main() {
        vec2 center = gl_PointCoord - 0.5;
        float dist = length(center);
        
        // Energy core with pulsing
        float pulse = sin(v_phase * 4.0) * 0.3 + 0.7;
        float core = exp(-dist * dist * 8.0) * pulse;
        
        // Outer glow
        float glow = exp(-dist * dist * 2.0) * 0.5;
        
        float alpha = (core + glow) * v_energy * u_energy_intensity;
        
        // Color intensity variation
        vec3 color = u_color * (1.0 + core * 0.5);
        
        gl_FragColor = vec4(color, alpha);
      }
    `;
  }

  // Dust particle shaders
  getDustVertexShader() {
    return `
      attribute vec3 velocity;
      attribute float scale;
      attribute float brightness;
      
      uniform float u_time;
      uniform vec3 u_portal_position;
      uniform float u_illumination_radius;
      
      varying float v_brightness;
      varying float v_illumination;
      
      void main() {
        vec3 pos = position + velocity * u_time;
        
        // Distance-based illumination from portal
        float dist_to_portal = length(pos - u_portal_position);
        float illumination = 1.0 / (1.0 + dist_to_portal / u_illumination_radius);
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = scale * (50.0 / -mvPosition.z);
        
        v_brightness = brightness;
        v_illumination = illumination;
        
        gl_Position = projectionMatrix * mvPosition;
      }
    `;
  }

  getDustFragmentShader() {
    return `
      uniform vec3 u_color;
      uniform vec3 u_portal_glow;
      
      varying float v_brightness;
      varying float v_illumination;
      
      void main() {
        vec2 center = gl_PointCoord - 0.5;
        float dist = length(center);
        
        float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
        alpha *= v_brightness;
        
        // Color influenced by portal glow
        vec3 color = mix(u_color, u_portal_glow, v_illumination * 0.5);
        
        gl_FragColor = vec4(color, alpha);
      }
    `;
  }

  // Electromagnetic disturbance shaders
  getDisturbanceVertexShader() {
    return `
      attribute vec3 velocity;
      attribute float charge;
      attribute float lifetime;
      
      uniform float u_time;
      uniform vec3 u_portal_position;
      
      varying float v_charge;
      varying float v_life;
      
      void main() {
        // Calculate particle age
        float age = mod(u_time, lifetime);
        vec3 pos = position + velocity * age;
        
        // Electromagnetic deflection near portal
        vec3 to_portal = pos - u_portal_position;
        float dist = length(to_portal);
        if (dist < 3.0) {
          vec3 deflection = cross(normalize(to_portal), vec3(0, 1, 0)) * charge * 0.5;
          pos += deflection;
        }
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        
        float life_factor = 1.0 - (age / lifetime);
        gl_PointSize = 20.0 * life_factor / -mvPosition.z;
        
        v_charge = charge;
        v_life = life_factor;
        
        gl_Position = projectionMatrix * mvPosition;
      }
    `;
  }

  getDisturbanceFragmentShader() {
    return `
      uniform vec3 u_positive_color;
      uniform vec3 u_negative_color;
      
      varying float v_charge;
      varying float v_life;
      
      void main() {
        vec2 center = gl_PointCoord - 0.5;
        float dist = length(center);
        
        float alpha = exp(-dist * dist * 4.0) * v_life;
        
        vec3 color = v_charge > 0.0 ? u_positive_color : u_negative_color;
        
        gl_FragColor = vec4(color, alpha);
      }
    `;
  }

  // Quality-based particle count multiplier
  getQualityMultiplier() {
    switch (this.options.quality) {
      case 'low': return 0.3;
      case 'medium': return 0.6;
      case 'high': return 1.0;
      default: return 0.6;
    }
  }

  // Update all particle systems
  update(deltaTime) {
    this.time += deltaTime;
    
    // Smooth activation transitions
    const activationSpeed = 2.0;
    this.activationLevel += (this.targetActivation - this.activationLevel) * activationSpeed * deltaTime;

    // Update each system
    if (this.mistSystem) {
      this.mistSystem.material.uniforms.u_time.value = this.time;
      this.mistSystem.material.uniforms.u_activation.value = this.activationLevel;
    }

    if (this.energySystem) {
      this.energySystem.material.uniforms.u_time.value = this.time;
      this.energySystem.material.uniforms.u_activation.value = this.activationLevel;
    }

    if (this.dustSystem) {
      this.dustSystem.material.uniforms.u_time.value = this.time;
    }

    if (this.disturbanceSystem) {
      this.disturbanceSystem.material.uniforms.u_time.value = this.time;
      this.disturbanceSystem.material.uniforms.u_activation.value = this.activationLevel;
    }
  }

  // Set portal activation level
  setActivation(level) {
    this.targetActivation = Math.max(0, Math.min(1, level));
  }

  // Create electromagnetic storm effect
  createStorm(intensity = 2.0, duration = 5.0) {
    if (this.disturbanceSystem) {
      const material = this.disturbanceSystem.material;
      const originalStrength = material.uniforms.u_electromagnetic_strength.value;
      
      material.uniforms.u_electromagnetic_strength.value = originalStrength * intensity;
      
      setTimeout(() => {
        material.uniforms.u_electromagnetic_strength.value = originalStrength;
      }, duration * 1000);
    }
  }

  // Adjust mist density
  setMistDensity(density) {
    this.options.mistDensity = Math.max(0, Math.min(1, density));
    if (this.mistSystem) {
      this.mistSystem.material.uniforms.u_mist_density.value = this.options.mistDensity;
    }
  }

  // Set portal position for particle attraction
  setPortalPosition(position) {
    const systems = [this.mistSystem, this.energySystem, this.dustSystem, this.disturbanceSystem];
    
    systems.forEach(system => {
      if (system && system.material.uniforms.u_portal_position) {
        system.material.uniforms.u_portal_position.value.copy(position);
      }
    });
  }

  // Quality adjustment
  setQuality(quality) {
    this.options.quality = quality;
    // Rebuild particle systems with new quality settings
    this.dispose();
    this.initializeParticleSystems();
  }

  // Get all particle systems for adding to scene
  getParticleSystems() {
    return [
      this.mistSystem,
      this.energySystem,
      this.dustSystem,
      this.disturbanceSystem
    ].filter(system => system !== null);
  }

  // Dispose all systems
  dispose() {
    const systems = [this.mistSystem, this.energySystem, this.dustSystem, this.disturbanceSystem];
    
    systems.forEach(system => {
      if (system) {
        system.geometry.dispose();
        system.material.dispose();
      }
    });
    
    this.mistSystem = null;
    this.energySystem = null;
    this.dustSystem = null;
    this.disturbanceSystem = null;
  }

  // Create atmosphere group for easy scene management
  static createAtmosphereGroup(options = {}) {
    const atmosphere = new PortalAtmosphere(options);
    const group = new THREE.Group();
    
    atmosphere.getParticleSystems().forEach(system => {
      group.add(system);
    });
    
    // Store atmosphere reference for updates
    group.portalAtmosphere = atmosphere;
    group.update = (deltaTime) => atmosphere.update(deltaTime);
    group.setActivation = (level) => atmosphere.setActivation(level);
    group.createStorm = (intensity, duration) => atmosphere.createStorm(intensity, duration);
    
    return group;
  }
}

// Export for use in portal scenes
export default PortalAtmosphere;