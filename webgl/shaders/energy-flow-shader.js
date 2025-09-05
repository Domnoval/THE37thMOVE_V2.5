/**
 * Energy Flow Shader - Mystical Energy Channels Along Portal Iris
 * THE37thMOVE Cosmic Portal Project
 * 
 * Advanced GLSL shader creating flowing energy channels along stone iris surface
 * with particle streams following Fibonacci spiral patterns, pulsing intensity,
 * and electromagnetic field visualization. GPU-accelerated instanced rendering.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export class EnergyFlowShader {
  constructor(options = {}) {
    this.options = {
      intensity: options.intensity || 1.0,
      speed: options.speed || 1.0,
      width: options.width || 0.05,
      segments: options.segments || 128,
      particleDensity: options.particleDensity || 50,
      quality: options.quality || 'high',
      colors: {
        primary: new THREE.Color(0xffa500), // Orange/gold energy
        secondary: new THREE.Color(0xff8c42), // Bright orange
        mystical: new THREE.Color(0x4ecdc4), // Cyan mystical veins
        hot: new THREE.Color(0xffff99), // Hot energy core
        cool: new THREE.Color(0x66b3ff) // Cool energy edges
      },
      patterns: {
        fibonacci: true,
        runes: true,
        spirals: true,
        veins: true
      },
      ...options
    };

    this.uniforms = this.createUniforms();
    this.material = this.createMaterial();
    this.time = 0;
    this.pulsePhase = 0;
    this.activationLevel = 0;
    this.targetActivation = 0;
    this.runeStates = new Float32Array(12); // 12 Norse runes
  }

  createUniforms() {
    return {
      // Time and animation
      u_time: { value: 0 },
      u_activation: { value: 0 },
      u_pulse_phase: { value: 0 },
      u_delta_time: { value: 0 },
      
      // Flow properties
      u_intensity: { value: this.options.intensity },
      u_speed: { value: this.options.speed },
      u_width: { value: this.options.width },
      u_particle_density: { value: this.options.particleDensity },
      
      // Colors and gradients
      u_primary_color: { value: this.options.colors.primary },
      u_secondary_color: { value: this.options.colors.secondary },
      u_mystical_color: { value: this.options.colors.mystical },
      u_hot_color: { value: this.options.colors.hot },
      u_cool_color: { value: this.options.colors.cool },
      
      // Pattern controls
      u_fibonacci_active: { value: this.options.patterns.fibonacci ? 1.0 : 0.0 },
      u_runes_active: { value: this.options.patterns.runes ? 1.0 : 0.0 },
      u_spirals_active: { value: this.options.patterns.spirals ? 1.0 : 0.0 },
      u_veins_active: { value: this.options.patterns.veins ? 1.0 : 0.0 },
      
      // Quality settings
      u_quality: { value: this.getQualityValue() },
      u_complexity: { value: this.getComplexityLevel() },
      
      // Rune activation states
      u_rune_states: { value: this.runeStates },
      
      // Textures
      u_flow_noise: { value: null },
      u_rune_atlas: { value: null },
      
      // Resolution and scaling
      u_resolution: { value: new THREE.Vector2(1024, 1024) },
      u_pixel_ratio: { value: window.devicePixelRatio || 1 }
    };
  }

  createMaterial() {
    const vertexShader = `
      precision highp float;
      
      attribute vec3 position;
      attribute vec2 uv;
      attribute vec3 normal;
      attribute vec3 tangent;
      attribute vec3 bitangent;
      
      uniform mat4 modelViewMatrix;
      uniform mat4 projectionMatrix;
      uniform mat3 normalMatrix;
      uniform float u_time;
      uniform float u_activation;
      
      varying vec2 v_uv;
      varying vec3 v_position;
      varying vec3 v_world_position;
      varying vec3 v_normal;
      varying vec3 v_tangent;
      varying vec3 v_bitangent;
      varying float v_flow_coord;
      
      // Calculate flow coordinate along surface
      float calculateFlowCoord(vec2 uv) {
        vec2 center = vec2(0.5);
        float angle = atan(uv.y - center.y, uv.x - center.x);
        float radius = length(uv - center);
        
        // Golden ratio spiral coordinate
        float phi = 1.618033988749;
        float spiral_coord = angle + log(radius + 0.001) * phi;
        
        return spiral_coord;
      }
      
      void main() {
        v_uv = uv;
        v_normal = normalize(normalMatrix * normal);
        v_tangent = normalize(normalMatrix * tangent);
        v_bitangent = normalize(normalMatrix * bitangent);
        
        vec4 world_position = modelViewMatrix * vec4(position, 1.0);
        v_position = world_position.xyz;
        v_world_position = position;
        v_flow_coord = calculateFlowCoord(uv);
        
        gl_Position = projectionMatrix * world_position;
      }
    `;

    const fragmentShader = `
      precision highp float;
      
      uniform float u_time;
      uniform float u_activation;
      uniform float u_pulse_phase;
      uniform float u_intensity;
      uniform float u_speed;
      uniform float u_width;
      uniform float u_particle_density;
      uniform float u_quality;
      uniform float u_complexity;
      
      uniform vec3 u_primary_color;
      uniform vec3 u_secondary_color;
      uniform vec3 u_mystical_color;
      uniform vec3 u_hot_color;
      uniform vec3 u_cool_color;
      
      uniform float u_fibonacci_active;
      uniform float u_runes_active;
      uniform float u_spirals_active;
      uniform float u_veins_active;
      
      uniform float u_rune_states[12];
      uniform vec2 u_resolution;
      uniform sampler2D u_flow_noise;
      uniform sampler2D u_rune_atlas;
      
      varying vec2 v_uv;
      varying vec3 v_position;
      varying vec3 v_world_position;
      varying vec3 v_normal;
      varying vec3 v_tangent;
      varying vec3 v_bitangent;
      varying float v_flow_coord;
      
      // Golden ratio and Fibonacci constants
      #define PHI 1.618033988749
      #define PI 3.14159265359
      #define TAU 6.28318530718
      
      // Hash function for pseudo-random values
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      
      // Smooth noise function
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      
      // Fibonacci spiral pattern
      float fibonacciSpiral(vec2 uv, float time) {
        if (u_fibonacci_active < 0.5) return 0.0;
        
        vec2 center = vec2(0.5);
        vec2 delta = uv - center;
        float radius = length(delta);
        float angle = atan(delta.y, delta.x);
        
        // Fibonacci spiral equation: r = a * e^(b*θ)
        float b = 1.0 / PHI;
        float spiral_radius = 0.1 * exp(b * (angle + time * u_speed));
        
        float distance_to_spiral = abs(radius - spiral_radius);
        float spiral_intensity = exp(-distance_to_spiral * distance_to_spiral / (u_width * u_width));
        
        // Multiple spiral arms
        float arms = 0.0;
        for (int i = 0; i < 8; i++) {
          if (float(i) > u_complexity * 8.0) break;
          
          float arm_angle = angle + float(i) * TAU / 8.0;
          float arm_radius = 0.1 * exp(b * (arm_angle + time * u_speed));
          float arm_dist = abs(radius - arm_radius);
          arms += exp(-arm_dist * arm_dist / (u_width * u_width * 4.0));
        }
        
        return spiral_intensity + arms * 0.3;
      }
      
      // Flowing energy veins
      float energyVeins(vec2 uv, float time) {
        if (u_veins_active < 0.5) return 0.0;
        
        float veins = 0.0;
        vec2 center = vec2(0.5);
        
        int vein_count = int(mix(6.0, 16.0, u_complexity));
        
        for (int i = 0; i < 16; i++) {
          if (i >= vein_count) break;
          
          float angle = float(i) * TAU / float(vein_count);
          float vein_time = time * u_speed * (0.8 + float(i) * 0.1);
          
          // Vein path with organic curvature
          vec2 vein_dir = vec2(cos(angle), sin(angle));
          vec2 vein_perp = vec2(-vein_dir.y, vein_dir.x);
          
          vec2 delta = uv - center;
          float along_vein = dot(delta, vein_dir);
          float across_vein = dot(delta, vein_perp);
          
          // Organic curve using noise
          float curve_offset = noise(vec2(along_vein * 4.0, float(i))) * 0.1;
          across_vein += curve_offset;
          
          // Flowing pattern
          float flow_pattern = sin(along_vein * 10.0 - vein_time * 3.0) * 0.5 + 0.5;
          float distance_intensity = exp(-abs(across_vein) / u_width);
          
          veins += distance_intensity * flow_pattern;
        }
        
        return veins;
      }
      
      // Particle stream simulation
      float particleStreams(vec2 uv, float time) {
        float particles = 0.0;
        vec2 center = vec2(0.5);
        
        int particle_count = int(u_particle_density * u_quality);
        
        for (int i = 0; i < 100; i++) {
          if (i >= particle_count) break;
          
          // Particle follows spiral path
          float particle_time = time * u_speed + float(i) * 0.1;
          float spiral_angle = particle_time * 2.0;
          float spiral_radius = 0.1 + mod(particle_time * 0.5, 0.4);
          
          vec2 particle_pos = center + vec2(
            cos(spiral_angle) * spiral_radius,
            sin(spiral_angle) * spiral_radius
          );
          
          float particle_dist = length(uv - particle_pos);
          float particle_size = 0.01 + sin(particle_time * 5.0) * 0.005;
          
          particles += exp(-particle_dist * particle_dist / (particle_size * particle_size));
        }
        
        return particles;
      }
      
      // Norse rune activation patterns
      float runePatterns(vec2 uv, float time) {
        if (u_runes_active < 0.5) return 0.0;
        
        float rune_glow = 0.0;
        vec2 center = vec2(0.5);
        float radius = length(uv - center);
        
        // Position runes around the iris
        for (int i = 0; i < 12; i++) {
          float rune_activation = u_rune_states[i];
          if (rune_activation < 0.01) continue;
          
          float rune_angle = float(i) * TAU / 12.0;
          vec2 rune_pos = center + vec2(cos(rune_angle), sin(rune_angle)) * 0.4;
          
          float rune_dist = length(uv - rune_pos);
          float rune_intensity = exp(-rune_dist * rune_dist / 0.01);
          
          // Pulsing effect
          float pulse = sin(time * 4.0 + float(i)) * 0.5 + 0.5;
          rune_glow += rune_intensity * rune_activation * pulse;
        }
        
        return rune_glow;
      }
      
      // Energy temperature calculation
      vec3 calculateEnergyColor(float intensity, float flow_speed, float temperature) {
        vec3 color = u_primary_color;
        
        // Temperature-based color mixing
        if (temperature > 0.8) {
          color = mix(u_hot_color, u_secondary_color, (temperature - 0.8) * 5.0);
        } else if (temperature > 0.5) {
          color = mix(u_primary_color, u_hot_color, (temperature - 0.5) * 3.33);
        } else if (temperature > 0.2) {
          color = mix(u_mystical_color, u_primary_color, (temperature - 0.2) * 3.33);
        } else {
          color = mix(u_cool_color, u_mystical_color, temperature * 5.0);
        }
        
        // Speed-based brightness
        float speed_brightness = 1.0 + flow_speed * 0.5;
        
        return color * intensity * speed_brightness;
      }
      
      // Electromagnetic field visualization
      float electromagneticField(vec2 uv, float time) {
        vec2 center = vec2(0.5);
        float dist = length(uv - center);
        
        // Oscillating field lines
        float field_strength = 0.0;
        
        int field_lines = int(mix(8.0, 20.0, u_complexity));
        
        for (int i = 0; i < 20; i++) {
          if (i >= field_lines) break;
          
          float line_angle = float(i) * PI / float(field_lines);
          float field_phase = time * 2.0 + float(i) * 0.5;
          
          vec2 field_dir = vec2(cos(line_angle), sin(line_angle));
          float field_distance = abs(dot(uv - center, field_dir));
          
          float field_wave = sin(dist * 15.0 + field_phase) * 0.5 + 0.5;
          field_strength += exp(-field_distance / 0.02) * field_wave * 0.3;
        }
        
        return field_strength;
      }
      
      void main() {
        vec2 uv = v_uv;
        float time = u_time;
        
        // Calculate base patterns
        float fibonacci = fibonacciSpiral(uv, time);
        float veins = energyVeins(uv, time);
        float particles = particleStreams(uv, time);
        float runes = runePatterns(uv, time);
        float em_field = electromagneticField(uv, time);
        
        // Combine patterns
        float total_intensity = 0.0;
        total_intensity += fibonacci * 0.4;
        total_intensity += veins * 0.3;
        total_intensity += particles * 0.2;
        total_intensity += runes * 0.6;
        total_intensity += em_field * 0.1;
        
        // Apply activation modulation
        total_intensity *= u_activation * u_intensity;
        
        // Pulsing effect
        float pulse = sin(u_pulse_phase * 4.0) * 0.3 + 0.7;
        total_intensity *= pulse;
        
        // Calculate flow speed for color temperature
        vec2 center = vec2(0.5);
        float dist = length(uv - center);
        float flow_speed = (fibonacci + veins) * 2.0;
        float temperature = mix(0.2, 1.0, dist);
        
        // Final color calculation
        vec3 energy_color = calculateEnergyColor(total_intensity, flow_speed, temperature);
        
        // Add mystical edge glow
        float edge_glow = (1.0 - dist) * 0.2;
        energy_color += u_mystical_color * edge_glow * u_activation;
        
        // Fresnel effect for 3D appearance
        float fresnel = 1.0 - abs(dot(v_normal, normalize(v_position)));
        fresnel = pow(fresnel, 2.0);
        energy_color += u_primary_color * fresnel * total_intensity * 0.3;
        
        float alpha = total_intensity;
        alpha = clamp(alpha, 0.0, 1.0);
        
        gl_FragColor = vec4(energy_color, alpha);
      }
    `;

    return new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }

  getQualityValue() {
    switch (this.options.quality) {
      case 'low': return 0.3;
      case 'medium': return 0.6;
      case 'high': return 1.0;
      default: return 0.6;
    }
  }

  getComplexityLevel() {
    switch (this.options.quality) {
      case 'low': return 0.3;
      case 'medium': return 0.6;
      case 'high': return 1.0;
      default: return 0.6;
    }
  }

  // Update animation and flow patterns
  update(deltaTime) {
    this.time += deltaTime;
    this.pulsePhase += deltaTime * 2.0;
    
    this.uniforms.u_time.value = this.time;
    this.uniforms.u_pulse_phase.value = this.pulsePhase;
    this.uniforms.u_delta_time.value = deltaTime;

    // Smooth activation transitions
    const activationSpeed = 3.0;
    this.activationLevel += (this.targetActivation - this.activationLevel) * activationSpeed * deltaTime;
    this.uniforms.u_activation.value = this.activationLevel;

    // Update rune states with gentle animation
    for (let i = 0; i < this.runeStates.length; i++) {
      const target = this.targetActivation * (0.5 + 0.5 * Math.sin(this.time + i));
      this.runeStates[i] += (target - this.runeStates[i]) * deltaTime * 2.0;
    }
    this.uniforms.u_rune_states.value = this.runeStates;
  }

  // Set overall activation level
  setActivation(level) {
    this.targetActivation = Math.max(0, Math.min(1, level));
  }

  // Activate specific rune
  activateRune(index, intensity = 1.0) {
    if (index >= 0 && index < this.runeStates.length) {
      this.runeStates[index] = Math.max(0, Math.min(1, intensity));
    }
  }

  // Create energy surge effect
  surge(intensity = 2.0, duration = 2.0) {
    const originalIntensity = this.uniforms.u_intensity.value;
    this.uniforms.u_intensity.value = originalIntensity * intensity;
    
    setTimeout(() => {
      this.uniforms.u_intensity.value = originalIntensity;
    }, duration * 1000);
  }

  // Adjust flow speed
  setFlowSpeed(speed) {
    this.uniforms.u_speed.value = Math.max(0.1, speed);
  }

  // Set particle density
  setParticleDensity(density) {
    this.uniforms.u_particle_density.value = Math.max(10, Math.min(200, density));
  }

  // Enable/disable pattern types
  setPattern(patternName, enabled) {
    const uniformName = `u_${patternName}_active`;
    if (this.uniforms[uniformName]) {
      this.uniforms[uniformName].value = enabled ? 1.0 : 0.0;
    }
  }

  // Quality adjustment
  setQuality(quality) {
    this.options.quality = quality;
    this.uniforms.u_quality.value = this.getQualityValue();
    this.uniforms.u_complexity.value = this.getComplexityLevel();
  }

  // Color temperature adjustment
  setColorTemperature(temp) {
    // temp: 0 (cool) to 1 (hot)
    const coolColor = this.options.colors.cool;
    const hotColor = this.options.colors.hot;
    
    this.uniforms.u_primary_color.value.lerpColors(coolColor, hotColor, temp);
  }

  // Set noise texture for enhanced patterns
  setFlowNoiseTexture(texture) {
    this.uniforms.u_flow_noise.value = texture;
  }

  // Set rune atlas texture
  setRuneAtlasTexture(texture) {
    this.uniforms.u_rune_atlas.value = texture;
  }

  // Update resolution for responsive rendering
  setResolution(width, height) {
    this.uniforms.u_resolution.value.set(width, height);
  }

  // Dispose resources
  dispose() {
    if (this.material) {
      this.material.dispose();
    }
  }

  // Create instanced geometry for performance
  static createInstancedGeometry(count = 1000) {
    const geometry = new THREE.InstancedBufferGeometry();
    
    // Base quad geometry
    const positions = new Float32Array([
      -0.5, -0.5, 0,
       0.5, -0.5, 0,
       0.5,  0.5, 0,
      -0.5,  0.5, 0
    ]);
    
    const uvs = new Float32Array([
      0, 0,
      1, 0,
      1, 1,
      0, 1
    ]);
    
    const indices = new Uint16Array([0, 1, 2, 0, 2, 3]);
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    
    // Instance attributes
    const offsets = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const rotations = new Float32Array(count);
    
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 0.5 + Math.random() * 1.5;
      
      offsets[i * 3] = Math.cos(angle) * radius;
      offsets[i * 3 + 1] = Math.sin(angle) * radius;
      offsets[i * 3 + 2] = 0;
      
      scales[i] = 0.02 + Math.random() * 0.03;
      rotations[i] = Math.random() * Math.PI * 2;
    }
    
    geometry.setAttribute('offset', new THREE.InstancedBufferAttribute(offsets, 3));
    geometry.setAttribute('scale', new THREE.InstancedBufferAttribute(scales, 1));
    geometry.setAttribute('rotation', new THREE.InstancedBufferAttribute(rotations, 1));
    
    return geometry;
  }

  // Create complete energy flow mesh
  static createMesh(options = {}) {
    const shader = new EnergyFlowShader(options);
    const geometry = options.instanced ? 
      EnergyFlowShader.createInstancedGeometry(options.instanceCount) :
      new THREE.PlaneGeometry(4, 4, 128, 128);
    
    const mesh = new THREE.Mesh(geometry, shader.material);
    
    // Store shader reference for updates
    mesh.energyShader = shader;
    mesh.update = (deltaTime) => shader.update(deltaTime);
    mesh.setActivation = (level) => shader.setActivation(level);
    mesh.activateRune = (index, intensity) => shader.activateRune(index, intensity);
    mesh.surge = (intensity, duration) => shader.surge(intensity, duration);
    
    return mesh;
  }
}

// Export for use in portal scenes
export default EnergyFlowShader;