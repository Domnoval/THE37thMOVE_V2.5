/**
 * Reality Distortion Effects - Space-Time Warping and Gravitational Lensing
 * THE37thMOVE Cosmic Portal Project
 * 
 * Advanced post-processing pipeline creating space-time distortion around portal edges,
 * heat shimmer, atmospheric refraction, light bending, gravitational lensing effects,
 * and chromatic aberration near energy sources with mobile-optimized fallbacks.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export class RealityDistortion {
  constructor(renderer, scene, camera, options = {}) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    
    this.options = {
      distortionStrength: options.distortionStrength || 0.5,
      refractiveIndex: options.refractiveIndex || 1.33,
      chromaticAberration: options.chromaticAberration || 0.02,
      gravitationalLensing: options.gravitationalLensing || 0.8,
      heatShimmer: options.heatShimmer || 0.4,
      quality: options.quality || 'high',
      portalPosition: options.portalPosition || new THREE.Vector3(0, 0, 0),
      portalRadius: options.portalRadius || 3.0,
      effectRadius: options.effectRadius || 8.0,
      ...options
    };

    this.time = 0;
    this.activationLevel = 0;
    this.targetActivation = 0;
    
    // Render targets and materials
    this.renderTarget1 = null;
    this.renderTarget2 = null;
    this.distortionMaterial = null;
    this.compositeMaterial = null;
    this.finalMaterial = null;
    
    // Screen-space quad for post-processing
    this.quad = null;
    this.quadCamera = null;
    
    this.initializePostProcessing();
  }

  initializePostProcessing() {
    const width = this.renderer.domElement.width;
    const height = this.renderer.domElement.height;
    const pixelRatio = this.renderer.getPixelRatio();
    
    // Create render targets with appropriate settings for quality
    const rtOptions = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      stencilBuffer: false
    };
    
    this.renderTarget1 = new THREE.WebGLRenderTarget(
      width * this.getQualityMultiplier(),
      height * this.getQualityMultiplier(),
      rtOptions
    );
    
    this.renderTarget2 = new THREE.WebGLRenderTarget(
      width * this.getQualityMultiplier(),
      height * this.getQualityMultiplier(),
      rtOptions
    );

    // Create screen-space quad for post-processing
    const quadGeometry = new THREE.PlaneGeometry(2, 2);
    this.quad = new THREE.Mesh(quadGeometry, null);
    
    // Orthographic camera for screen-space rendering
    this.quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    
    // Create post-processing materials
    this.createDistortionMaterial();
    this.createCompositeMaterial();
    this.createFinalMaterial();
  }

  createDistortionMaterial() {
    this.distortionMaterial = new THREE.ShaderMaterial({
      uniforms: {
        u_scene_texture: { value: null },
        u_depth_texture: { value: null },
        u_time: { value: 0 },
        u_activation: { value: 0 },
        u_resolution: { value: new THREE.Vector2() },
        u_camera_near: { value: this.camera.near },
        u_camera_far: { value: this.camera.far },
        u_portal_position: { value: this.options.portalPosition },
        u_portal_radius: { value: this.options.portalRadius },
        u_effect_radius: { value: this.options.effectRadius },
        u_distortion_strength: { value: this.options.distortionStrength },
        u_refractive_index: { value: this.options.refractiveIndex },
        u_gravity_strength: { value: this.options.gravitationalLensing },
        u_heat_shimmer: { value: this.options.heatShimmer },
        u_projection_matrix: { value: this.camera.projectionMatrix },
        u_view_matrix: { value: this.camera.matrixWorldInverse },
        u_quality: { value: this.getQualityMultiplier() }
      },
      vertexShader: this.getDistortionVertexShader(),
      fragmentShader: this.getDistortionFragmentShader(),
      depthWrite: false,
      depthTest: false
    });
  }

  createCompositeMaterial() {
    this.compositeMaterial = new THREE.ShaderMaterial({
      uniforms: {
        u_original_texture: { value: null },
        u_distorted_texture: { value: null },
        u_depth_texture: { value: null },
        u_time: { value: 0 },
        u_activation: { value: 0 },
        u_resolution: { value: new THREE.Vector2() },
        u_portal_position: { value: this.options.portalPosition },
        u_chromatic_aberration: { value: this.options.chromaticAberration },
        u_projection_matrix: { value: this.camera.projectionMatrix },
        u_view_matrix: { value: this.camera.matrixWorldInverse }
      },
      vertexShader: this.getCompositeVertexShader(),
      fragmentShader: this.getCompositeFragmentShader(),
      depthWrite: false,
      depthTest: false
    });
  }

  createFinalMaterial() {
    this.finalMaterial = new THREE.ShaderMaterial({
      uniforms: {
        u_texture: { value: null },
        u_time: { value: 0 },
        u_activation: { value: 0 },
        u_vignette_strength: { value: 0.3 },
        u_color_grading: { value: new THREE.Vector3(1.1, 1.0, 0.9) },
        u_exposure: { value: 1.0 }
      },
      vertexShader: this.getFinalVertexShader(),
      fragmentShader: this.getFinalFragmentShader(),
      depthWrite: false,
      depthTest: false
    });
  }

  // Distortion pass shaders
  getDistortionVertexShader() {
    return `
      varying vec2 v_uv;
      
      void main() {
        v_uv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
  }

  getDistortionFragmentShader() {
    return `
      precision mediump float;
      
      uniform sampler2D u_scene_texture;
      uniform sampler2D u_depth_texture;
      uniform float u_time;
      uniform float u_activation;
      uniform vec2 u_resolution;
      uniform float u_camera_near;
      uniform float u_camera_far;
      uniform vec3 u_portal_position;
      uniform float u_portal_radius;
      uniform float u_effect_radius;
      uniform float u_distortion_strength;
      uniform float u_refractive_index;
      uniform float u_gravity_strength;
      uniform float u_heat_shimmer;
      uniform mat4 u_projection_matrix;
      uniform mat4 u_view_matrix;
      uniform float u_quality;
      
      varying vec2 v_uv;
      
      // Convert depth buffer value to linear depth
      float linearizeDepth(float depth) {
        float z = depth * 2.0 - 1.0;
        return (2.0 * u_camera_near * u_camera_far) / (u_camera_far + u_camera_near - z * (u_camera_far - u_camera_near));
      }
      
      // Convert screen coordinates to world position
      vec3 getWorldPosition(vec2 uv, float depth) {
        vec4 clipSpacePosition = vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
        vec4 viewSpacePosition = inverse(u_projection_matrix) * clipSpacePosition;
        viewSpacePosition /= viewSpacePosition.w;
        vec4 worldSpacePosition = inverse(u_view_matrix) * viewSpacePosition;
        return worldSpacePosition.xyz;
      }
      
      // Noise function for heat shimmer
      float noise(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      
      // Space-time curvature calculation
      vec2 calculateSpaceTimeDistortion(vec2 uv, vec3 worldPos, vec3 portalPos, float activation) {
        vec3 toPortal = worldPos - portalPos;
        float distToPortal = length(toPortal);
        
        if (distToPortal > u_effect_radius) return vec2(0.0);
        
        // Gravitational lensing effect
        float gravityField = u_gravity_strength * activation / (distToPortal * distToPortal + 1.0);
        vec2 lensing = normalize(toPortal.xz) * gravityField * 0.01;
        
        // Event horizon distortion
        float horizonEffect = 1.0 - smoothstep(u_portal_radius * 0.8, u_portal_radius * 1.2, distToPortal);
        vec2 horizonDistortion = normalize(toPortal.xz) * horizonEffect * u_distortion_strength * activation * 0.02;
        
        // Schwarzschild metric approximation
        float rs = u_portal_radius * 0.5; // Schwarzschild radius
        if (distToPortal > rs) {
          float metric = 1.0 - rs / distToPortal;
          horizonDistortion /= sqrt(metric);
        }
        
        return lensing + horizonDistortion;
      }
      
      // Atmospheric refraction
      vec2 calculateRefraction(vec2 uv, vec3 worldPos, float activation) {
        vec3 viewDir = normalize(worldPos - cameraPosition);
        vec3 toPortal = normalize(u_portal_position - worldPos);
        
        // Refraction at portal boundary
        float angle = dot(viewDir, toPortal);
        float refraction = (1.0 / u_refractive_index - 1.0) * angle * activation * 0.005;
        
        return vec2(refraction);
      }
      
      // Heat shimmer effect
      vec2 calculateHeatShimmer(vec2 uv, float time) {
        vec2 shimmerUV = uv * 8.0;
        float shimmer1 = noise(shimmerUV + time * 2.0) * 2.0 - 1.0;
        float shimmer2 = noise(shimmerUV * 1.5 - time * 1.5) * 2.0 - 1.0;
        
        vec2 shimmer = vec2(shimmer1, shimmer2) * u_heat_shimmer * u_activation * 0.003;
        
        return shimmer;
      }
      
      // Magnetic field visualization
      vec2 calculateMagneticField(vec2 uv, vec3 worldPos, float time, float activation) {
        vec3 toPortal = worldPos - u_portal_position;
        float dist = length(toPortal);
        
        if (dist > u_effect_radius * 0.7) return vec2(0.0);
        
        // Rotating magnetic field
        float fieldAngle = time * 2.0 + dist * 0.5;
        vec2 fieldDirection = vec2(cos(fieldAngle), sin(fieldAngle));
        
        float fieldStrength = activation / (dist + 1.0) * 0.002;
        
        return fieldDirection * fieldStrength;
      }
      
      void main() {
        vec2 uv = v_uv;
        
        // Sample depth and calculate world position
        float depth = texture2D(u_depth_texture, uv).r;
        float linearDepth = linearizeDepth(depth);
        vec3 worldPos = getWorldPosition(uv, depth);
        
        // Calculate various distortion effects
        vec2 spaceTimeDistortion = calculateSpaceTimeDistortion(uv, worldPos, u_portal_position, u_activation);
        vec2 refraction = calculateRefraction(uv, worldPos, u_activation);
        vec2 heatShimmer = calculateHeatShimmer(uv, u_time);
        vec2 magneticField = calculateMagneticField(uv, worldPos, u_time, u_activation);
        
        // Combine all distortions
        vec2 totalDistortion = spaceTimeDistortion + refraction + heatShimmer + magneticField;
        
        // Quality-based distortion scaling
        totalDistortion *= u_quality;
        
        // Apply distortion to UV coordinates
        vec2 distortedUV = uv + totalDistortion;
        
        // Sample the scene with distorted coordinates
        vec3 distortedColor = texture2D(u_scene_texture, distortedUV).rgb;
        
        // Depth-based blending to avoid distorting foreground objects
        float depthMask = 1.0 - smoothstep(1.0, 10.0, linearDepth);
        vec3 originalColor = texture2D(u_scene_texture, uv).rgb;
        
        vec3 finalColor = mix(originalColor, distortedColor, depthMask);
        
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;
  }

  // Composite pass shaders
  getCompositeVertexShader() {
    return `
      varying vec2 v_uv;
      
      void main() {
        v_uv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
  }

  getCompositeFragmentShader() {
    return `
      precision mediump float;
      
      uniform sampler2D u_original_texture;
      uniform sampler2D u_distorted_texture;
      uniform sampler2D u_depth_texture;
      uniform float u_time;
      uniform float u_activation;
      uniform vec2 u_resolution;
      uniform vec3 u_portal_position;
      uniform float u_chromatic_aberration;
      uniform mat4 u_projection_matrix;
      uniform mat4 u_view_matrix;
      
      varying vec2 v_uv;
      
      // Chromatic aberration effect
      vec3 chromaticAberration(sampler2D tex, vec2 uv, vec2 direction, float strength) {
        float aberration = strength * u_activation;
        
        float r = texture2D(tex, uv + direction * aberration).r;
        float g = texture2D(tex, uv).g;
        float b = texture2D(tex, uv - direction * aberration).b;
        
        return vec3(r, g, b);
      }
      
      // Edge detection for portal boundaries
      float detectEdges(sampler2D depthTex, vec2 uv) {
        vec2 texelSize = 1.0 / u_resolution;
        
        float depth = texture2D(depthTex, uv).r;
        float depthL = texture2D(depthTex, uv - vec2(texelSize.x, 0)).r;
        float depthR = texture2D(depthTex, uv + vec2(texelSize.x, 0)).r;
        float depthU = texture2D(depthTex, uv - vec2(0, texelSize.y)).r;
        float depthD = texture2D(depthTex, uv + vec2(0, texelSize.y)).r;
        
        float edgeX = abs(depthL - depthR);
        float edgeY = abs(depthU - depthD);
        
        return sqrt(edgeX * edgeX + edgeY * edgeY);
      }
      
      void main() {
        vec2 uv = v_uv;
        
        // Sample both textures
        vec3 originalColor = texture2D(u_original_texture, uv).rgb;
        vec3 distortedColor = texture2D(u_distorted_texture, uv).rgb;
        
        // Calculate distance to portal in screen space
        vec4 portalScreenPos = u_projection_matrix * u_view_matrix * vec4(u_portal_position, 1.0);
        vec2 portalUV = (portalScreenPos.xy / portalScreenPos.w) * 0.5 + 0.5;
        float distToPortal = length(uv - portalUV);
        
        // Edge detection for enhanced distortion at boundaries
        float edges = detectEdges(u_depth_texture, uv);
        
        // Chromatic aberration near portal
        vec2 aberrationDir = normalize(uv - portalUV);
        vec3 chromaticColor = chromaticAberration(u_distorted_texture, uv, aberrationDir, u_chromatic_aberration);
        
        // Blend based on distance to portal and activation
        float distortionMask = (1.0 - smoothstep(0.0, 0.5, distToPortal)) * u_activation;
        distortionMask += edges * u_activation * 0.5;
        
        // Mix colors
        vec3 finalColor = mix(originalColor, distortedColor, distortionMask * 0.7);
        finalColor = mix(finalColor, chromaticColor, distortionMask * 0.3);
        
        // Energy glow around portal
        float portalGlow = exp(-distToPortal * distToPortal * 20.0) * u_activation * 0.3;
        finalColor += vec3(1.0, 0.6, 0.2) * portalGlow;
        
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;
  }

  // Final pass shaders
  getFinalVertexShader() {
    return `
      varying vec2 v_uv;
      
      void main() {
        v_uv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
  }

  getFinalFragmentShader() {
    return `
      precision mediump float;
      
      uniform sampler2D u_texture;
      uniform float u_time;
      uniform float u_activation;
      uniform float u_vignette_strength;
      uniform vec3 u_color_grading;
      uniform float u_exposure;
      
      varying vec2 v_uv;
      
      // Tone mapping
      vec3 tonemap(vec3 color) {
        // Reinhard tone mapping
        return color / (color + vec3(1.0));
      }
      
      // Color grading
      vec3 colorGrade(vec3 color) {
        return color * u_color_grading;
      }
      
      // Vignette effect
      float vignette(vec2 uv) {
        vec2 center = uv - 0.5;
        float dist = length(center);
        return 1.0 - smoothstep(0.3, 0.8, dist) * u_vignette_strength;
      }
      
      void main() {
        vec2 uv = v_uv;
        
        vec3 color = texture2D(u_texture, uv).rgb;
        
        // Apply exposure
        color *= u_exposure;
        
        // Color grading
        color = colorGrade(color);
        
        // Tone mapping
        color = tonemap(color);
        
        // Vignette
        color *= vignette(uv);
        
        // Gamma correction
        color = pow(color, vec3(1.0 / 2.2));
        
        gl_FragColor = vec4(color, 1.0);
      }
    `;
  }

  getQualityMultiplier() {
    switch (this.options.quality) {
      case 'low': return 0.5;
      case 'medium': return 0.75;
      case 'high': return 1.0;
      default: return 0.75;
    }
  }

  // Main render method
  render() {
    // Update time
    this.time += 0.016; // Assuming 60fps
    
    // Smooth activation transitions
    const activationSpeed = 2.0;
    this.activationLevel += (this.targetActivation - this.activationLevel) * activationSpeed * 0.016;

    // Update uniforms
    this.updateUniforms();

    // Multi-pass rendering
    
    // Pass 1: Render original scene to render target
    this.renderer.setRenderTarget(this.renderTarget1);
    this.renderer.render(this.scene, this.camera);
    
    // Pass 2: Apply distortion effects
    this.quad.material = this.distortionMaterial;
    this.distortionMaterial.uniforms.u_scene_texture.value = this.renderTarget1.texture;
    this.renderer.setRenderTarget(this.renderTarget2);
    this.renderer.render(this.quad, this.quadCamera);
    
    // Pass 3: Composite original and distorted
    this.quad.material = this.compositeMaterial;
    this.compositeMaterial.uniforms.u_original_texture.value = this.renderTarget1.texture;
    this.compositeMaterial.uniforms.u_distorted_texture.value = this.renderTarget2.texture;
    this.renderer.setRenderTarget(this.renderTarget1);
    this.renderer.render(this.quad, this.quadCamera);
    
    // Pass 4: Final post-processing
    this.quad.material = this.finalMaterial;
    this.finalMaterial.uniforms.u_texture.value = this.renderTarget1.texture;
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.quad, this.quadCamera);
  }

  updateUniforms() {
    // Update common uniforms
    const uniforms = [
      this.distortionMaterial.uniforms,
      this.compositeMaterial.uniforms,
      this.finalMaterial.uniforms
    ];

    uniforms.forEach(uniform => {
      if (uniform.u_time) uniform.u_time.value = this.time;
      if (uniform.u_activation) uniform.u_activation.value = this.activationLevel;
    });

    // Update resolution
    const size = this.renderer.getSize(new THREE.Vector2());
    this.distortionMaterial.uniforms.u_resolution.value.set(size.x, size.y);
    this.compositeMaterial.uniforms.u_resolution.value.set(size.x, size.y);

    // Update camera matrices
    this.distortionMaterial.uniforms.u_projection_matrix.value = this.camera.projectionMatrix;
    this.distortionMaterial.uniforms.u_view_matrix.value = this.camera.matrixWorldInverse;
    this.compositeMaterial.uniforms.u_projection_matrix.value = this.camera.projectionMatrix;
    this.compositeMaterial.uniforms.u_view_matrix.value = this.camera.matrixWorldInverse;
  }

  // Set portal activation level
  setActivation(level) {
    this.targetActivation = Math.max(0, Math.min(1, level));
  }

  // Adjust distortion strength
  setDistortionStrength(strength) {
    this.options.distortionStrength = Math.max(0, Math.min(2, strength));
    this.distortionMaterial.uniforms.u_distortion_strength.value = this.options.distortionStrength;
  }

  // Set portal position
  setPortalPosition(position) {
    this.options.portalPosition.copy(position);
    this.distortionMaterial.uniforms.u_portal_position.value.copy(position);
    this.compositeMaterial.uniforms.u_portal_position.value.copy(position);
  }

  // Adjust chromatic aberration
  setChromaticAberration(aberration) {
    this.options.chromaticAberration = Math.max(0, Math.min(0.1, aberration));
    this.compositeMaterial.uniforms.u_chromatic_aberration.value = this.options.chromaticAberration;
  }

  // Create reality tear effect
  createRealityTear(intensity = 2.0, duration = 3.0) {
    const originalStrength = this.options.distortionStrength;
    const originalAberration = this.options.chromaticAberration;
    
    this.setDistortionStrength(originalStrength * intensity);
    this.setChromaticAberration(originalAberration * intensity);
    
    setTimeout(() => {
      this.setDistortionStrength(originalStrength);
      this.setChromaticAberration(originalAberration);
    }, duration * 1000);
  }

  // Quality adjustment
  setQuality(quality) {
    this.options.quality = quality;
    
    // Rebuild render targets with new quality
    this.dispose();
    this.initializePostProcessing();
    
    // Update quality uniform
    this.distortionMaterial.uniforms.u_quality.value = this.getQualityMultiplier();
  }

  // Handle window resize
  setSize(width, height) {
    const qualityMult = this.getQualityMultiplier();
    this.renderTarget1.setSize(width * qualityMult, height * qualityMult);
    this.renderTarget2.setSize(width * qualityMult, height * qualityMult);
  }

  // Dispose resources
  dispose() {
    if (this.renderTarget1) this.renderTarget1.dispose();
    if (this.renderTarget2) this.renderTarget2.dispose();
    if (this.distortionMaterial) this.distortionMaterial.dispose();
    if (this.compositeMaterial) this.compositeMaterial.dispose();
    if (this.finalMaterial) this.finalMaterial.dispose();
    if (this.quad && this.quad.geometry) this.quad.geometry.dispose();
  }

  // Create reality distortion effect for portal scenes
  static createDistortionEffect(renderer, scene, camera, options = {}) {
    const distortion = new RealityDistortion(renderer, scene, camera, options);
    
    // Return object with convenient methods
    return {
      distortion,
      render: () => distortion.render(),
      setActivation: (level) => distortion.setActivation(level),
      createTear: (intensity, duration) => distortion.createRealityTear(intensity, duration),
      setPortalPosition: (position) => distortion.setPortalPosition(position),
      setQuality: (quality) => distortion.setQuality(quality),
      dispose: () => distortion.dispose()
    };
  }
}

// Export for use in portal scenes
export default RealityDistortion;