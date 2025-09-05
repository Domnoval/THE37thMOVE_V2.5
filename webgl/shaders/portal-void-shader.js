/**
 * Portal Void Shader - Reality-Bending Cosmic Portal Center
 * THE37thMOVE Cosmic Portal Project
 * 
 * Advanced GLSL shader creating swirling void effects with reality distortion,
 * event horizon patterns, and cosmic background refraction.
 * Features quality-adaptive complexity scaling for optimal performance.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export class PortalVoidShader {
  constructor(options = {}) {
    this.options = {
      radius: options.radius || 2.0,
      depth: options.depth || 1.0,
      swirling: options.swirling || 1.0,
      energy: options.energy || 1.0,
      distortion: options.distortion || 0.5,
      quality: options.quality || 'high',
      colors: {
        void: new THREE.Color(0x0a0a1a),
        energy: new THREE.Color(0xffa500),
        mystical: new THREE.Color(0x4ecdc4),
        deep: new THREE.Color(0x1a0a1a)
      },
      ...options
    };

    this.uniforms = this.createUniforms();
    this.material = this.createMaterial();
    this.time = 0;
    this.activationLevel = 0;
    this.targetActivation = 0;
  }

  createUniforms() {
    return {
      // Time and animation
      u_time: { value: 0 },
      u_activation: { value: 0 },
      u_delta_time: { value: 0 },
      
      // Portal properties
      u_radius: { value: this.options.radius },
      u_depth: { value: this.options.depth },
      u_swirling: { value: this.options.swirling },
      u_energy: { value: this.options.energy },
      u_distortion: { value: this.options.distortion },
      
      // Colors
      u_void_color: { value: this.options.colors.void },
      u_energy_color: { value: this.options.colors.energy },
      u_mystical_color: { value: this.options.colors.mystical },
      u_deep_color: { value: this.options.colors.deep },
      
      // Quality settings
      u_quality: { value: this.getQualityValue() },
      u_complexity: { value: this.getComplexityLevel() },
      
      // Environment maps
      u_environment_map: { value: null },
      u_noise_texture: { value: null },
      
      // Resolution for pixel-perfect effects
      u_resolution: { value: new THREE.Vector2(1024, 1024) }
    };
  }

  createMaterial() {
    const vertexShader = `
      precision mediump float;
      
      attribute vec3 position;
      attribute vec2 uv;
      attribute vec3 normal;
      
      uniform mat4 modelViewMatrix;
      uniform mat4 projectionMatrix;
      uniform mat3 normalMatrix;
      uniform float u_time;
      uniform float u_activation;
      
      varying vec2 v_uv;
      varying vec3 v_position;
      varying vec3 v_world_position;
      varying vec3 v_normal;
      varying float v_depth;
      
      // Vertex displacement for portal breathing effect
      vec3 portalDisplacement(vec3 pos, vec2 uv) {
        float breathe = sin(u_time * 0.5) * 0.02 * u_activation;
        float radial = length(uv - 0.5) * 2.0;
        return pos + normal * breathe * (1.0 - radial);
      }
      
      void main() {
        v_uv = uv;
        v_normal = normalize(normalMatrix * normal);
        
        vec3 displaced_position = portalDisplacement(position, uv);
        vec4 world_position = modelViewMatrix * vec4(displaced_position, 1.0);
        
        v_position = world_position.xyz;
        v_world_position = (modelViewMatrix * vec4(position, 1.0)).xyz;
        v_depth = -world_position.z;
        
        gl_Position = projectionMatrix * world_position;
      }
    `;

    const fragmentShader = `
      precision mediump float;
      
      uniform float u_time;
      uniform float u_activation;
      uniform float u_radius;
      uniform float u_depth;
      uniform float u_swirling;
      uniform float u_energy;
      uniform float u_distortion;
      uniform float u_quality;
      uniform float u_complexity;
      
      uniform vec3 u_void_color;
      uniform vec3 u_energy_color;
      uniform vec3 u_mystical_color;
      uniform vec3 u_deep_color;
      
      uniform vec2 u_resolution;
      uniform samplerCube u_environment_map;
      uniform sampler2D u_noise_texture;
      
      varying vec2 v_uv;
      varying vec3 v_position;
      varying vec3 v_world_position;
      varying vec3 v_normal;
      varying float v_depth;
      
      // Noise functions for procedural patterns
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      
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
      
      float fbm(vec2 p) {
        float value = 0.0;
        float amplitude = 0.5;
        float frequency = 1.0;
        
        int octaves = int(mix(2.0, 6.0, u_complexity));
        
        for (int i = 0; i < 6; i++) {
          if (i >= octaves) break;
          value += amplitude * noise(p * frequency);
          amplitude *= 0.5;
          frequency *= 2.0;
        }
        
        return value;
      }
      
      // Swirling pattern for void center
      vec2 swirl(vec2 uv, float strength, float time) {
        vec2 center = vec2(0.5);
        vec2 delta = uv - center;
        float dist = length(delta);
        float angle = atan(delta.y, delta.x);
        
        // Logarithmic spiral based on golden ratio
        float spiral = time * 0.3 + dist * 8.0 * strength;
        angle += spiral * (1.0 - smoothstep(0.0, 0.4, dist));
        
        return center + vec2(cos(angle), sin(angle)) * dist;
      }
      
      // Reality distortion field
      vec2 distortReality(vec2 uv, float activation) {
        vec2 center = vec2(0.5);
        float dist = length(uv - center);
        
        // Event horizon distortion
        float horizon = 0.3 * (1.0 + activation * 0.2);
        if (dist < horizon) {
          float distortStrength = (horizon - dist) / horizon;
          distortStrength = pow(distortStrength, 2.0) * u_distortion * activation;
          
          vec2 direction = normalize(uv - center);
          return uv + direction * distortStrength * 0.1;
        }
        
        return uv;
      }
      
      // Energy particle simulation
      float energyParticles(vec2 uv, float time) {
        float particles = 0.0;
        
        int particleCount = int(mix(8.0, 24.0, u_complexity));
        
        for (int i = 0; i < 24; i++) {
          if (i >= particleCount) break;
          
          float t = time + float(i) * 0.5;
          vec2 offset = vec2(sin(t), cos(t * 1.3)) * 0.3;
          offset += vec2(sin(t * 2.7), cos(t * 1.9)) * 0.1;
          
          vec2 particlePos = vec2(0.5) + offset;
          float particleDist = length(uv - particlePos);
          
          float particleSize = 0.02 + sin(t * 3.0) * 0.01;
          particles += exp(-particleDist * particleDist / (particleSize * particleSize));
        }
        
        return particles;
      }
      
      // Depth-based particle absorption
      vec3 absorptionEffect(vec3 color, vec2 uv, float depth) {
        vec2 center = vec2(0.5);
        float dist = length(uv - center);
        
        float absorption = smoothstep(0.0, 0.4, dist);
        absorption *= smoothstep(2.0, 0.5, depth);
        
        return mix(u_deep_color, color, absorption);
      }
      
      // Cosmic background refraction
      vec3 refractBackground(vec2 uv, vec3 normal, float activation) {
        vec3 refracted = vec3(0.0);
        
        if (u_environment_map != samplerCube(0)) {
          // Chromatic aberration for mystical effect
          float aberration = activation * 0.02;
          
          vec3 refractR = refract(normalize(v_world_position), normal, 1.0 - aberration);
          vec3 refractG = refract(normalize(v_world_position), normal, 1.0);
          vec3 refractB = refract(normalize(v_world_position), normal, 1.0 + aberration);
          
          refracted.r = textureCube(u_environment_map, refractR).r;
          refracted.g = textureCube(u_environment_map, refractG).g;
          refracted.b = textureCube(u_environment_map, refractB).b;
        }
        
        return refracted;
      }
      
      void main() {
        vec2 uv = v_uv;
        vec2 center = vec2(0.5);
        float dist = length(uv - center);
        
        // Apply reality distortion
        uv = distortReality(uv, u_activation);
        
        // Create swirling pattern
        vec2 swirled_uv = swirl(uv, u_swirling * u_activation, u_time);
        
        // Base void pattern using fractional Brownian motion
        float void_pattern = fbm(swirled_uv * 4.0 + u_time * 0.1);
        void_pattern += fbm(swirled_uv * 8.0 - u_time * 0.05) * 0.5;
        void_pattern += fbm(swirled_uv * 16.0 + u_time * 0.03) * 0.25;
        
        // Radial gradient for depth
        float radial_gradient = 1.0 - smoothstep(0.1, 0.8, dist);
        radial_gradient = pow(radial_gradient, 2.0);
        
        // Energy flow patterns
        float flow_time = u_time * 2.0;
        float flow_pattern = sin(dist * 20.0 - flow_time) * 0.5 + 0.5;
        flow_pattern *= exp(-dist * 3.0);
        
        // Energy particles
        float particles = energyParticles(uv, u_time);
        
        // Color mixing
        vec3 base_void = u_void_color;
        vec3 energy_glow = u_energy_color * flow_pattern * u_energy;
        vec3 mystical_veins = u_mystical_color * void_pattern * 0.3;
        vec3 particle_glow = u_energy_color * particles * 0.5;
        
        vec3 final_color = base_void;
        final_color = mix(final_color, mystical_veins, u_activation * 0.7);
        final_color += energy_glow * u_activation;
        final_color += particle_glow * u_activation;
        
        // Apply radial gradient
        final_color *= radial_gradient;
        
        // Depth-based absorption
        final_color = absorptionEffect(final_color, uv, v_depth);
        
        // Background refraction
        vec3 refracted_bg = refractBackground(uv, v_normal, u_activation);
        final_color = mix(final_color, refracted_bg, 0.3 * (1.0 - u_activation));
        
        // Event horizon glow
        float horizon_glow = exp(-dist * dist / 0.1) * u_activation;
        final_color += u_energy_color * horizon_glow * 0.5;
        
        // Fresnel effect for portal edge
        float fresnel = 1.0 - abs(dot(v_normal, normalize(v_world_position)));
        fresnel = pow(fresnel, 2.0);
        final_color += u_mystical_color * fresnel * u_activation * 0.3;
        
        gl_FragColor = vec4(final_color, 1.0);
      }
    `;

    return new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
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

  // Update animation
  update(deltaTime) {
    this.time += deltaTime;
    this.uniforms.u_time.value = this.time;
    this.uniforms.u_delta_time.value = deltaTime;

    // Smooth activation transitions
    const activationSpeed = 2.0;
    this.activationLevel += (this.targetActivation - this.activationLevel) * activationSpeed * deltaTime;
    this.uniforms.u_activation.value = this.activationLevel;
  }

  // Set portal activation level (0-1)
  setActivation(level) {
    this.targetActivation = Math.max(0, Math.min(1, level));
  }

  // Pulse effect for special events
  pulse(intensity = 1.0, duration = 1.0) {
    const originalActivation = this.targetActivation;
    this.setActivation(Math.min(1, originalActivation + intensity));
    
    setTimeout(() => {
      this.setActivation(originalActivation);
    }, duration * 1000);
  }

  // Quality adjustment
  setQuality(quality) {
    this.options.quality = quality;
    this.uniforms.u_quality.value = this.getQualityValue();
    this.uniforms.u_complexity.value = this.getComplexityLevel();
  }

  // Environment map setter
  setEnvironmentMap(envMap) {
    this.uniforms.u_environment_map.value = envMap;
  }

  // Noise texture setter for enhanced patterns
  setNoiseTexture(noiseTexture) {
    this.uniforms.u_noise_texture.value = noiseTexture;
  }

  // Update resolution for pixel-perfect effects
  setResolution(width, height) {
    this.uniforms.u_resolution.value.set(width, height);
  }

  // Dispose resources
  dispose() {
    if (this.material) {
      this.material.dispose();
    }
  }

  // Create portal void geometry
  static createGeometry(radius = 2, segments = 64) {
    return new THREE.CircleGeometry(radius, segments);
  }

  // Create complete portal void mesh
  static createMesh(options = {}) {
    const shader = new PortalVoidShader(options);
    const geometry = PortalVoidShader.createGeometry(options.radius, options.segments);
    const mesh = new THREE.Mesh(geometry, shader.material);
    
    // Store shader reference for updates
    mesh.voidShader = shader;
    mesh.update = (deltaTime) => shader.update(deltaTime);
    mesh.setActivation = (level) => shader.setActivation(level);
    mesh.pulse = (intensity, duration) => shader.pulse(intensity, duration);
    
    return mesh;
  }
}

// Export for use in portal scenes
export default PortalVoidShader;