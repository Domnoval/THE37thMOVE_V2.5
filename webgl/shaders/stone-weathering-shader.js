/**
 * Stone Weathering Shader - Ancient Surface Effects with Mystical Energy
 * THE37thMOVE Cosmic Portal Project
 * 
 * Advanced GLSL shader creating procedural weathering, age effects, moss growth,
 * surface erosion, and mystical energy seepage from stone cracks.
 * Features normal mapping, ambient occlusion, and subsurface scattering.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export class StoneWeatheringShader {
  constructor(options = {}) {
    this.options = {
      age: options.age || 0.8,
      weathering: options.weathering || 0.6,
      mossGrowth: options.mossGrowth || 0.4,
      cracksIntensity: options.cracksIntensity || 0.5,
      energySeepage: options.energySeepage || 0.7,
      roughness: options.roughness || 0.9,
      metallic: options.metallic || 0.1,
      quality: options.quality || 'high',
      colors: {
        stoneBase: new THREE.Color(0x8a7968), // Weathered stone base
        stoneDark: new THREE.Color(0x5a524a), // Darker stone areas  
        moss: new THREE.Color(0x3a5f3a), // Moss green
        lichen: new THREE.Color(0x7a8a4a), // Lichen yellow-green
        energyGlow: new THREE.Color(0x4ecdc4), // Cyan energy seepage
        crackGlow: new THREE.Color(0xffa500), // Orange crack glow
        ambient: new THREE.Color(0x404040) // Ambient color
      },
      scaling: {
        detailScale: 1.0,
        crackScale: 2.0,
        mossScale: 0.5,
        noiseScale: 4.0
      },
      ...options
    };

    this.uniforms = this.createUniforms();
    this.material = this.createMaterial();
    this.time = 0;
    this.energyLevel = 0;
    this.targetEnergyLevel = 0;
  }

  createUniforms() {
    return {
      // Time and animation
      u_time: { value: 0 },
      u_energy_level: { value: 0 },
      u_delta_time: { value: 0 },
      
      // Surface properties
      u_age: { value: this.options.age },
      u_weathering: { value: this.options.weathering },
      u_moss_growth: { value: this.options.mossGrowth },
      u_cracks_intensity: { value: this.options.cracksIntensity },
      u_energy_seepage: { value: this.options.energySeepage },
      u_roughness: { value: this.options.roughness },
      u_metallic: { value: this.options.metallic },
      
      // Colors
      u_stone_base_color: { value: this.options.colors.stoneBase },
      u_stone_dark_color: { value: this.options.colors.stoneDark },
      u_moss_color: { value: this.options.colors.moss },
      u_lichen_color: { value: this.options.colors.lichen },
      u_energy_glow_color: { value: this.options.colors.energyGlow },
      u_crack_glow_color: { value: this.options.colors.crackGlow },
      u_ambient_color: { value: this.options.colors.ambient },
      
      // Scaling parameters
      u_detail_scale: { value: this.options.scaling.detailScale },
      u_crack_scale: { value: this.options.scaling.crackScale },
      u_moss_scale: { value: this.options.scaling.mossScale },
      u_noise_scale: { value: this.options.scaling.noiseScale },
      
      // Quality settings
      u_quality: { value: this.getQualityValue() },
      u_complexity: { value: this.getComplexityLevel() },
      
      // Lighting
      u_light_direction: { value: new THREE.Vector3(1, 1, 1).normalize() },
      u_light_color: { value: new THREE.Color(0xffffff) },
      u_light_intensity: { value: 1.0 },
      
      // Textures
      u_stone_normal: { value: null },
      u_stone_roughness: { value: null },
      u_noise_texture: { value: null },
      u_crack_texture: { value: null },
      
      // Resolution and pixel ratio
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
      
      uniform mat4 modelViewMatrix;
      uniform mat4 projectionMatrix;
      uniform mat4 normalMatrix;
      uniform vec3 u_light_direction;
      uniform float u_time;
      
      varying vec2 v_uv;
      varying vec3 v_position;
      varying vec3 v_world_position;
      varying vec3 v_normal;
      varying vec3 v_tangent;
      varying vec3 v_bitangent;
      varying vec3 v_light_direction;
      varying float v_altitude;
      
      // Calculate altitude for moss growth
      float calculateAltitude(vec3 pos) {
        return pos.y + sin(pos.x * 2.0 + u_time * 0.1) * 0.1;
      }
      
      void main() {
        v_uv = uv;
        v_normal = normalize((normalMatrix * vec4(normal, 0.0)).xyz);
        v_tangent = normalize((normalMatrix * vec4(tangent, 0.0)).xyz);
        v_bitangent = cross(v_normal, v_tangent);
        
        vec4 world_position = modelViewMatrix * vec4(position, 1.0);
        v_position = world_position.xyz;
        v_world_position = position;
        v_light_direction = normalize(u_light_direction);
        v_altitude = calculateAltitude(position);
        
        gl_Position = projectionMatrix * world_position;
      }
    `;

    const fragmentShader = `
      precision highp float;
      
      uniform float u_time;
      uniform float u_energy_level;
      uniform float u_age;
      uniform float u_weathering;
      uniform float u_moss_growth;
      uniform float u_cracks_intensity;
      uniform float u_energy_seepage;
      uniform float u_roughness;
      uniform float u_metallic;
      uniform float u_quality;
      uniform float u_complexity;
      
      uniform vec3 u_stone_base_color;
      uniform vec3 u_stone_dark_color;
      uniform vec3 u_moss_color;
      uniform vec3 u_lichen_color;
      uniform vec3 u_energy_glow_color;
      uniform vec3 u_crack_glow_color;
      uniform vec3 u_ambient_color;
      
      uniform float u_detail_scale;
      uniform float u_crack_scale;
      uniform float u_moss_scale;
      uniform float u_noise_scale;
      
      uniform vec3 u_light_direction;
      uniform vec3 u_light_color;
      uniform float u_light_intensity;
      
      uniform sampler2D u_stone_normal;
      uniform sampler2D u_stone_roughness;
      uniform sampler2D u_noise_texture;
      uniform sampler2D u_crack_texture;
      
      varying vec2 v_uv;
      varying vec3 v_position;
      varying vec3 v_world_position;
      varying vec3 v_normal;
      varying vec3 v_tangent;
      varying vec3 v_bitangent;
      varying vec3 v_light_direction;
      varying float v_altitude;
      
      #define PI 3.14159265359
      
      // Hash function for pseudo-random values
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      
      float hash3D(vec3 p) {
        return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
      }
      
      // Improved noise function
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        
        float a = hash(i + vec2(0.0, 0.0));
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }
      
      // 3D noise for volume effects
      float noise3D(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 u = f * f * (3.0 - 2.0 * f);
        
        return mix(
          mix(
            mix(hash3D(i + vec3(0,0,0)), hash3D(i + vec3(1,0,0)), u.x),
            mix(hash3D(i + vec3(0,1,0)), hash3D(i + vec3(1,1,0)), u.x),
            u.y
          ),
          mix(
            mix(hash3D(i + vec3(0,0,1)), hash3D(i + vec3(1,0,1)), u.x),
            mix(hash3D(i + vec3(0,1,1)), hash3D(i + vec3(1,1,1)), u.x),
            u.y
          ),
          u.z
        );
      }
      
      // Fractional Brownian Motion
      float fbm(vec2 p) {
        float value = 0.0;
        float amplitude = 0.5;
        float frequency = 1.0;
        
        int octaves = int(mix(3.0, 8.0, u_complexity));
        
        for (int i = 0; i < 8; i++) {
          if (i >= octaves) break;
          value += amplitude * noise(p * frequency);
          amplitude *= 0.5;
          frequency *= 2.0;
        }
        
        return value;
      }
      
      // Generate crack patterns
      float crackPattern(vec2 uv) {
        vec2 scaled_uv = uv * u_crack_scale;
        
        float cracks = 0.0;
        
        // Primary crack network
        float primary_cracks = fbm(scaled_uv * 2.0);
        primary_cracks = smoothstep(0.6, 0.8, primary_cracks);
        
        // Secondary fine cracks
        float fine_cracks = fbm(scaled_uv * 6.0);
        fine_cracks = smoothstep(0.7, 0.9, fine_cracks);
        
        // Stress cracks around features
        vec2 center = vec2(0.5);
        float dist_to_center = length(uv - center);
        float stress_cracks = noise(uv * 8.0) * smoothstep(0.3, 0.7, dist_to_center);
        
        cracks = primary_cracks * 0.8 + fine_cracks * 0.4 + stress_cracks * 0.3;
        
        return clamp(cracks, 0.0, 1.0) * u_cracks_intensity;
      }
      
      // Weathering and erosion patterns
      float weatheringPattern(vec2 uv) {
        vec2 scaled_uv = uv * u_detail_scale;
        
        // Large scale erosion
        float large_erosion = fbm(scaled_uv * 0.5);
        
        // Medium scale surface roughening
        float surface_roughening = fbm(scaled_uv * 2.0);
        
        // Fine detail erosion
        float fine_erosion = fbm(scaled_uv * 8.0);
        
        float weathering = large_erosion * 0.6 + surface_roughening * 0.3 + fine_erosion * 0.1;
        
        // Apply weathering intensity
        weathering *= u_weathering;
        
        // More weathering in exposed areas (top surfaces)
        float exposure = max(0.0, v_normal.y);
        weathering *= (1.0 + exposure * 0.5);
        
        return weathering;
      }
      
      // Moss and lichen growth simulation
      vec3 biologicalGrowth(vec2 uv, float weathering) {
        vec3 growth = vec3(0.0);
        
        // Moss prefers humid, shaded areas
        float humidity = 1.0 - max(0.0, v_normal.y); // Less moss on top surfaces
        humidity += noise(uv * u_moss_scale * 4.0) * 0.3;
        
        // Moss growth based on cracks and weathering
        float moss_intensity = weathering * humidity * u_moss_growth;
        moss_intensity *= smoothstep(0.3, 0.7, noise(uv * u_moss_scale * 2.0));
        
        // Different types of biological growth
        float moss = moss_intensity * smoothstep(0.4, 0.8, noise(uv * u_moss_scale * 3.0));
        float lichen = moss_intensity * 0.6 * smoothstep(0.5, 0.9, noise(uv * u_moss_scale * 5.0));
        
        growth = moss * u_moss_color + lichen * u_lichen_color;
        
        return growth;
      }
      
      // Mystical energy seepage from cracks
      vec3 energySeepage(vec2 uv, float cracks, float time) {
        if (u_energy_seepage < 0.01) return vec3(0.0);
        
        vec3 energy = vec3(0.0);
        
        // Energy flows along crack lines
        float energy_flow = cracks * u_energy_level;
        
        // Pulsing energy effect
        float pulse = sin(time * 3.0 + noise(uv * 4.0) * 6.28) * 0.5 + 0.5;
        energy_flow *= pulse;
        
        // Energy color variation
        vec3 base_energy = u_energy_glow_color;
        vec3 crack_energy = u_crack_glow_color;
        
        float energy_mix = noise(uv * 8.0 + time * 0.5);
        vec3 final_energy_color = mix(base_energy, crack_energy, energy_mix);
        
        energy = final_energy_color * energy_flow * u_energy_seepage;
        
        // Subsurface scattering effect
        float subsurface = exp(-length(uv - vec2(0.5)) * 2.0);
        energy += base_energy * subsurface * u_energy_level * 0.2;
        
        return energy;
      }
      
      // Calculate normal from height map
      vec3 calculateNormal(vec2 uv, float height_scale) {
        vec2 texel = 1.0 / (u_resolution * u_pixel_ratio);
        
        float height_l = fbm((uv - vec2(texel.x, 0.0)) * u_noise_scale);
        float height_r = fbm((uv + vec2(texel.x, 0.0)) * u_noise_scale);
        float height_d = fbm((uv - vec2(0.0, texel.y)) * u_noise_scale);
        float height_u = fbm((uv + vec2(0.0, texel.y)) * u_noise_scale);
        
        vec3 normal;
        normal.x = (height_l - height_r) * height_scale;
        normal.y = (height_d - height_u) * height_scale;
        normal.z = 1.0;
        
        return normalize(normal);
      }
      
      // Ambient occlusion calculation
      float ambientOcclusion(vec2 uv, vec3 normal) {
        float ao = 1.0;
        float scale = 1.0;
        
        int samples = int(mix(4.0, 16.0, u_quality));
        
        for (int i = 0; i < 16; i++) {
          if (i >= samples) break;
          
          vec2 offset = vec2(
            cos(float(i) * PI * 2.0 / float(samples)),
            sin(float(i) * PI * 2.0 / float(samples))
          ) * scale * 0.01;
          
          float sample_height = fbm((uv + offset) * u_noise_scale);
          float current_height = fbm(uv * u_noise_scale);
          
          ao -= max(0.0, (sample_height - current_height)) * (1.0 - scale);
          scale *= 0.8;
        }
        
        return clamp(ao, 0.0, 1.0);
      }
      
      // Physical-based lighting calculation
      vec3 calculateLighting(vec3 albedo, vec3 normal, float roughness, float metallic, vec3 light_dir, vec3 view_dir) {
        vec3 half_dir = normalize(light_dir + view_dir);
        float ndotl = max(0.0, dot(normal, light_dir));
        float ndotv = max(0.0, dot(normal, view_dir));
        float ndoth = max(0.0, dot(normal, half_dir));
        float vdoth = max(0.0, dot(view_dir, half_dir));
        
        // Fresnel term (Schlick approximation)
        vec3 f0 = mix(vec3(0.04), albedo, metallic);
        vec3 f = f0 + (1.0 - f0) * pow(1.0 - vdoth, 5.0);
        
        // Distribution term (GGX)
        float alpha = roughness * roughness;
        float alpha2 = alpha * alpha;
        float denom = ndoth * ndoth * (alpha2 - 1.0) + 1.0;
        float d = alpha2 / (PI * denom * denom);
        
        // Geometry term (Smith)
        float k = (roughness + 1.0) * (roughness + 1.0) / 8.0;
        float gl = ndotl / (ndotl * (1.0 - k) + k);
        float gv = ndotv / (ndotv * (1.0 - k) + k);
        float g = gl * gv;
        
        // BRDF
        vec3 numerator = d * g * f;
        float denominator = 4.0 * ndotv * ndotl + 0.001;
        vec3 specular = numerator / denominator;
        
        vec3 kd = (1.0 - f) * (1.0 - metallic);
        vec3 diffuse = kd * albedo / PI;
        
        return (diffuse + specular) * u_light_color * u_light_intensity * ndotl;
      }
      
      void main() {
        vec2 uv = v_uv;
        
        // Calculate surface patterns
        float cracks = crackPattern(uv);
        float weathering = weatheringPattern(uv);
        
        // Base stone color mixing
        vec3 stone_color = mix(u_stone_base_color, u_stone_dark_color, weathering * 0.5);
        
        // Apply age darkening
        stone_color = mix(stone_color, stone_color * 0.6, u_age * 0.4);
        
        // Add biological growth
        vec3 biological = biologicalGrowth(uv, weathering);
        stone_color = mix(stone_color, biological, min(1.0, length(biological)));
        
        // Calculate surface normal
        vec3 detail_normal = calculateNormal(uv, 0.1);
        vec3 world_normal = normalize(
          detail_normal.x * v_tangent +
          detail_normal.y * v_bitangent +
          detail_normal.z * v_normal
        );
        
        // Ambient occlusion
        float ao = ambientOcclusion(uv, world_normal);
        
        // Surface roughness variation
        float surface_roughness = u_roughness;
        surface_roughness += weathering * 0.3;
        surface_roughness -= cracks * 0.1; // Cracks are smoother inside
        surface_roughness = clamp(surface_roughness, 0.1, 1.0);
        
        // Calculate lighting
        vec3 view_dir = normalize(-v_position);
        vec3 lighting = calculateLighting(
          stone_color,
          world_normal,
          surface_roughness,
          u_metallic,
          v_light_direction,
          view_dir
        );
        
        // Apply ambient occlusion
        lighting *= ao;
        
        // Add ambient lighting
        lighting += u_ambient_color * stone_color * 0.3;
        
        // Add mystical energy seepage
        vec3 energy = energySeepage(uv, cracks, u_time);
        lighting += energy;
        
        // Crack glow enhancement
        if (cracks > 0.1) {
          vec3 crack_glow = u_crack_glow_color * cracks * u_energy_level * 0.5;
          lighting += crack_glow;
        }
        
        // Subsurface scattering for organic materials
        if (length(biological) > 0.1) {
          float subsurface = max(0.0, dot(world_normal, -v_light_direction));
          vec3 sss = biological * subsurface * 0.3;
          lighting += sss;
        }
        
        // Fresnel rim lighting
        float fresnel = 1.0 - max(0.0, dot(world_normal, view_dir));
        fresnel = pow(fresnel, 3.0);
        lighting += u_energy_glow_color * fresnel * u_energy_level * 0.2;
        
        gl_FragColor = vec4(lighting, 1.0);
      }
    `;

    return new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader,
      fragmentShader,
      lights: true,
      transparent: false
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

  // Update animation and energy effects
  update(deltaTime) {
    this.time += deltaTime;
    this.uniforms.u_time.value = this.time;
    this.uniforms.u_delta_time.value = deltaTime;

    // Smooth energy level transitions
    const energySpeed = 2.0;
    this.energyLevel += (this.targetEnergyLevel - this.energyLevel) * energySpeed * deltaTime;
    this.uniforms.u_energy_level.value = this.energyLevel;
  }

  // Set energy level for mystical effects
  setEnergyLevel(level) {
    this.targetEnergyLevel = Math.max(0, Math.min(1, level));
  }

  // Adjust weathering intensity
  setWeathering(intensity) {
    this.uniforms.u_weathering.value = Math.max(0, Math.min(1, intensity));
  }

  // Adjust age of the stone
  setAge(age) {
    this.uniforms.u_age.value = Math.max(0, Math.min(1, age));
  }

  // Control moss growth
  setMossGrowth(growth) {
    this.uniforms.u_moss_growth.value = Math.max(0, Math.min(1, growth));
  }

  // Control crack intensity
  setCracksIntensity(intensity) {
    this.uniforms.u_cracks_intensity.value = Math.max(0, Math.min(1, intensity));
  }

  // Energy seepage control
  setEnergySeepage(seepage) {
    this.uniforms.u_energy_seepage.value = Math.max(0, Math.min(1, seepage));
  }

  // Surface properties
  setRoughness(roughness) {
    this.uniforms.u_roughness.value = Math.max(0.1, Math.min(1, roughness));
  }

  setMetallic(metallic) {
    this.uniforms.u_metallic.value = Math.max(0, Math.min(1, metallic));
  }

  // Lighting control
  setLightDirection(direction) {
    this.uniforms.u_light_direction.value.copy(direction.normalize());
  }

  setLightColor(color) {
    this.uniforms.u_light_color.value.copy(color);
  }

  setLightIntensity(intensity) {
    this.uniforms.u_light_intensity.value = Math.max(0, intensity);
  }

  // Texture setters
  setStoneNormalTexture(texture) {
    this.uniforms.u_stone_normal.value = texture;
  }

  setStoneRoughnessTexture(texture) {
    this.uniforms.u_stone_roughness.value = texture;
  }

  setNoiseTexture(texture) {
    this.uniforms.u_noise_texture.value = texture;
  }

  setCrackTexture(texture) {
    this.uniforms.u_crack_texture.value = texture;
  }

  // Quality adjustment
  setQuality(quality) {
    this.options.quality = quality;
    this.uniforms.u_quality.value = this.getQualityValue();
    this.uniforms.u_complexity.value = this.getComplexityLevel();
  }

  // Resolution update
  setResolution(width, height) {
    this.uniforms.u_resolution.value.set(width, height);
  }

  // Create energy pulse effect
  energyPulse(intensity = 2.0, duration = 2.0) {
    const originalEnergy = this.targetEnergyLevel;
    this.setEnergyLevel(Math.min(1, originalEnergy + intensity));
    
    setTimeout(() => {
      this.setEnergyLevel(originalEnergy);
    }, duration * 1000);
  }

  // Dispose resources
  dispose() {
    if (this.material) {
      this.material.dispose();
    }
  }

  // Create weathered stone mesh
  static createMesh(geometry, options = {}) {
    const shader = new StoneWeatheringShader(options);
    const mesh = new THREE.Mesh(geometry, shader.material);
    
    // Store shader reference for updates
    mesh.weatheringShader = shader;
    mesh.update = (deltaTime) => shader.update(deltaTime);
    mesh.setEnergyLevel = (level) => shader.setEnergyLevel(level);
    mesh.energyPulse = (intensity, duration) => shader.energyPulse(intensity, duration);
    
    return mesh;
  }
}

// Export for use in portal scenes
export default StoneWeatheringShader;