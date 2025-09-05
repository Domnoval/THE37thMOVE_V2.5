/**
 * Scene Transitions - Reality Folding and Cosmic Navigation
 * THE37thMOVE Cosmic Portal Project
 * 
 * Implements "Every Move Collapses a Cosmos" philosophy through reality folding
 * transitions, wave collapse effects, space-time folding animations, and 
 * quantum tunnel effects for seamless navigation between cosmic environments.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { QUALITY_SETTINGS } from '../config/quality-settings.js';

export class SceneTransitions {
  constructor(foundation, options = {}) {
    this.foundation = foundation;
    this.options = {
      enableWaveCollapse: options.enableWaveCollapse !== false,
      enableSpaceTimeFolding: options.enableSpaceTimeFolding !== false,
      enableQuantumTunnels: options.enableQuantumTunnels !== false,
      enableRealtimeReflections: options.enableRealtimeReflections !== false,
      transitionDuration: options.transitionDuration || 3.0,
      waveCollapseIntensity: options.waveCollapseIntensity || 1.0,
      foldingComplexity: options.foldingComplexity || 0.8,
      tunnelParticleCount: options.tunnelParticleCount || 500,
      quality: options.quality || foundation?.qualityLevel || 'high',
      ...options
    };

    if (!foundation) {
      throw new Error('Scene Transitions requires a WebGL Foundation instance');
    }

    this.quality = QUALITY_SETTINGS[this.options.quality];
    this.scene = foundation.scene;
    this.camera = foundation.camera;
    this.renderer = foundation.renderer;

    // Transition state management
    this.currentTransition = null;
    this.isTransitioning = false;
    this.transitionProgress = 0;
    this.transitionStartTime = 0;
    this.sourceEnvironment = null;
    this.targetEnvironment = null;

    // Reality folding system
    this.realityFold = {
      active: false,
      foldPlanes: [],
      distortionField: null,
      shaderUniforms: new Map()
    };

    // Wave collapse system
    this.waveCollapse = {
      active: false,
      collapseWaves: [],
      quantumField: null,
      probabilityMesh: null
    };

    // Quantum tunnel system
    this.quantumTunnel = {
      active: false,
      tunnelGeometry: null,
      tunnelMesh: null,
      particleSystem: null,
      wormholeEffect: null
    };

    // Camera transition system
    this.cameraTransition = {
      active: false,
      sourcePath: null,
      targetPath: null,
      interpolationCurve: null,
      lookAtTarget: new THREE.Vector3()
    };

    // Environmental morphing
    this.environmentMorph = {
      active: false,
      morphTargets: [],
      blendWeights: [],
      temporalEffects: []
    };

    // Transition effects group
    this.transitionGroup = new THREE.Group();
    this.transitionGroup.name = 'TransitionEffects';

    // Shader materials cache
    this.shaderMaterials = new Map();

    // Performance tracking
    this.performanceMetrics = {
      activeEffects: 0,
      shaderCount: 0,
      particleCount: 0,
      averageTransitionTime: 0
    };

    // Event callbacks
    this.onTransitionStart = null;
    this.onTransitionProgress = null;
    this.onTransitionComplete = null;
    this.onWaveCollapse = null;
    this.onRealityFold = null;

    this.init();
  }

  async init() {
    try {
      console.log('🌀 Initializing Scene Transitions System...');
      
      await this.createShaderMaterials();
      await this.setupRealityFoldingSystem();
      if (this.options.enableWaveCollapse) {
        await this.setupWaveCollapseSystem();
      }
      if (this.options.enableQuantumTunnels) {
        await this.setupQuantumTunnelSystem();
      }
      this.setupCameraTransitionSystem();
      this.setupEnvironmentMorphingSystem();
      
      // Add transition group to scene
      this.scene.add(this.transitionGroup);
      
      // Register with foundation's frame callback
      this.foundation.addFrameCallback((deltaTime, elapsedTime) => {
        this.update(deltaTime, elapsedTime);
      });

      console.log('🌀 Scene Transitions System initialized successfully');
      
    } catch (error) {
      console.error('❌ Scene Transitions initialization failed:', error);
      throw error;
    }
  }

  async createShaderMaterials() {
    // Reality folding shader
    const realityFoldVertexShader = `
      uniform float time;
      uniform float foldIntensity;
      uniform vec3 foldCenter;
      uniform vec3 foldDirection;
      varying vec3 vPosition;
      varying vec3 vNormal;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vPosition = position;
        vNormal = normal;
        
        vec3 pos = position;
        float distance = length(pos - foldCenter);
        float foldEffect = sin(distance * 2.0 + time * 3.0) * foldIntensity;
        
        // Reality fold distortion
        pos += foldDirection * foldEffect * exp(-distance * 0.3);
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const realityFoldFragmentShader = `
      uniform float time;
      uniform float foldIntensity;
      uniform vec3 cosmicColor1;
      uniform vec3 cosmicColor2;
      uniform float opacity;
      varying vec3 vPosition;
      varying vec3 vNormal;
      varying vec2 vUv;

      void main() {
        vec3 color = mix(cosmicColor1, cosmicColor2, 
                        sin(length(vPosition) * 3.0 + time * 2.0) * 0.5 + 0.5);
        
        float alpha = opacity * (1.0 - length(vPosition - vec3(0.0, 0.0, 0.0)) * 0.1);
        gl_FragColor = vec4(color, alpha);
      }
    `;

    this.shaderMaterials.set('realityFold', new THREE.ShaderMaterial({
      vertexShader: realityFoldVertexShader,
      fragmentShader: realityFoldFragmentShader,
      uniforms: {
        time: { value: 0 },
        foldIntensity: { value: 1.0 },
        foldCenter: { value: new THREE.Vector3() },
        foldDirection: { value: new THREE.Vector3(0, 1, 0) },
        cosmicColor1: { value: new THREE.Color(0x4ECDC4) },
        cosmicColor2: { value: new THREE.Color(0xFF6B35) },
        opacity: { value: 0.8 }
      },
      transparent: true,
      blending: THREE.AdditiveBlending
    }));

    // Wave collapse shader
    const waveCollapseVertexShader = `
      uniform float time;
      uniform float collapseProgress;
      uniform vec3 collapseCenter;
      varying vec3 vPosition;
      varying float vDistance;

      void main() {
        vPosition = position;
        vDistance = length(position - collapseCenter);
        
        vec3 pos = position;
        float wave = sin(vDistance * 5.0 - time * 10.0) * (1.0 - collapseProgress);
        pos += normal * wave * 0.3;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const waveCollapseFragmentShader = `
      uniform float time;
      uniform float collapseProgress;
      uniform vec3 quantumColor;
      varying vec3 vPosition;
      varying float vDistance;

      void main() {
        float intensity = sin(vDistance * 3.0 - time * 8.0) * 0.5 + 0.5;
        vec3 color = quantumColor * intensity;
        float alpha = (1.0 - collapseProgress) * 0.7;
        
        gl_FragColor = vec4(color, alpha);
      }
    `;

    this.shaderMaterials.set('waveCollapse', new THREE.ShaderMaterial({
      vertexShader: waveCollapseVertexShader,
      fragmentShader: waveCollapseFragmentShader,
      uniforms: {
        time: { value: 0 },
        collapseProgress: { value: 0 },
        collapseCenter: { value: new THREE.Vector3() },
        quantumColor: { value: new THREE.Color(0x9370DB) }
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    }));

    // Quantum tunnel shader
    const quantumTunnelVertexShader = `
      uniform float time;
      uniform float tunnelProgress;
      uniform vec3 tunnelDirection;
      varying vec3 vPosition;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vPosition = position;
        
        vec3 pos = position;
        float tunnelEffect = sin(length(pos.xy) * 4.0 + pos.z * 2.0 + time * 5.0);
        pos += tunnelDirection * tunnelEffect * tunnelProgress * 0.2;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const quantumTunnelFragmentShader = `
      uniform float time;
      uniform float tunnelProgress;
      uniform vec3 tunnelColor1;
      uniform vec3 tunnelColor2;
      varying vec3 vPosition;
      varying vec2 vUv;

      void main() {
        float radial = length(vUv - vec2(0.5));
        float tunnel = sin(radial * 10.0 + time * 6.0) * 0.5 + 0.5;
        
        vec3 color = mix(tunnelColor1, tunnelColor2, tunnel);
        float alpha = (1.0 - radial) * tunnelProgress * 0.8;
        
        gl_FragColor = vec4(color, alpha);
      }
    `;

    this.shaderMaterials.set('quantumTunnel', new THREE.ShaderMaterial({
      vertexShader: quantumTunnelVertexShader,
      fragmentShader: quantumTunnelFragmentShader,
      uniforms: {
        time: { value: 0 },
        tunnelProgress: { value: 0 },
        tunnelDirection: { value: new THREE.Vector3(0, 0, 1) },
        tunnelColor1: { value: new THREE.Color(0x6A5ACD) },
        tunnelColor2: { value: new THREE.Color(0xFF69B4) }
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    }));

    console.log('🎨 Transition shader materials created');
  }

  async setupRealityFoldingSystem() {
    // Create reality fold planes
    const foldCount = Math.floor(this.options.foldingComplexity * 6);
    
    for (let i = 0; i < foldCount; i++) {
      const planeGeometry = new THREE.PlaneGeometry(20, 20, 32, 32);
      const foldMaterial = this.shaderMaterials.get('realityFold').clone();
      
      // Unique fold parameters for each plane
      foldMaterial.uniforms.foldCenter.value.set(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      );
      
      foldMaterial.uniforms.foldDirection.value.set(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5
      ).normalize();

      const foldPlane = new THREE.Mesh(planeGeometry, foldMaterial);
      foldPlane.name = `RealityFoldPlane_${i}`;
      foldPlane.visible = false;
      
      // Random positioning around scene
      const angle = (i / foldCount) * Math.PI * 2;
      foldPlane.position.set(
        Math.cos(angle) * 15,
        (Math.random() - 0.5) * 10,
        Math.sin(angle) * 15
      );
      
      foldPlane.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );

      this.transitionGroup.add(foldPlane);
      this.realityFold.foldPlanes.push(foldPlane);
    }

    // Create distortion field
    const fieldGeometry = new THREE.SphereGeometry(30, 64, 32);
    const fieldMaterial = this.shaderMaterials.get('realityFold').clone();
    fieldMaterial.uniforms.opacity.value = 0.1;
    
    this.realityFold.distortionField = new THREE.Mesh(fieldGeometry, fieldMaterial);
    this.realityFold.distortionField.name = 'RealityDistortionField';
    this.realityFold.distortionField.visible = false;
    this.transitionGroup.add(this.realityFold.distortionField);

    console.log('🌀 Reality folding system setup complete');
  }

  async setupWaveCollapseSystem() {
    // Create collapse wave geometries
    const waveCount = 5;
    
    for (let i = 0; i < waveCount; i++) {
      const waveGeometry = new THREE.SphereGeometry(1, 32, 16);
      const waveMaterial = this.shaderMaterials.get('waveCollapse').clone();
      
      const collapseWave = new THREE.Mesh(waveGeometry, waveMaterial);
      collapseWave.name = `CollapseWave_${i}`;
      collapseWave.visible = false;
      
      this.transitionGroup.add(collapseWave);
      this.waveCollapse.collapseWaves.push(collapseWave);
    }

    // Create quantum probability field
    const quantumGeometry = new THREE.IcosahedronGeometry(8, 4);
    const quantumMaterial = this.shaderMaterials.get('waveCollapse').clone();
    quantumMaterial.uniforms.quantumColor.value.setHex(0x87CEEB);
    
    this.waveCollapse.quantumField = new THREE.Mesh(quantumGeometry, quantumMaterial);
    this.waveCollapse.quantumField.name = 'QuantumField';
    this.waveCollapse.quantumField.visible = false;
    this.transitionGroup.add(this.waveCollapse.quantumField);

    // Create probability mesh
    const probabilityGeometry = new THREE.OctahedronGeometry(12, 3);
    const probabilityMaterial = new THREE.MeshBasicMaterial({
      color: 0x4169E1,
      transparent: true,
      opacity: 0.2,
      wireframe: true
    });
    
    this.waveCollapse.probabilityMesh = new THREE.Mesh(probabilityGeometry, probabilityMaterial);
    this.waveCollapse.probabilityMesh.name = 'ProbabilityMesh';
    this.waveCollapse.probabilityMesh.visible = false;
    this.transitionGroup.add(this.waveCollapse.probabilityMesh);

    console.log('🌊 Wave collapse system setup complete');
  }

  async setupQuantumTunnelSystem() {
    // Create tunnel geometry
    const tunnelGeometry = new THREE.CylinderGeometry(2, 8, 50, 32, 8, true);
    const tunnelMaterial = this.shaderMaterials.get('quantumTunnel');
    
    this.quantumTunnel.tunnelGeometry = tunnelGeometry;
    this.quantumTunnel.tunnelMesh = new THREE.Mesh(tunnelGeometry, tunnelMaterial);
    this.quantumTunnel.tunnelMesh.name = 'QuantumTunnel';
    this.quantumTunnel.tunnelMesh.visible = false;
    this.quantumTunnel.tunnelMesh.rotation.x = Math.PI / 2; // Orient along Z-axis
    this.transitionGroup.add(this.quantumTunnel.tunnelMesh);

    // Create tunnel particles
    this.createTunnelParticles();

    // Create wormhole effect
    this.createWormholeEffect();

    console.log('🕳️ Quantum tunnel system setup complete');
  }

  createTunnelParticles() {
    const particleCount = Math.floor(this.options.tunnelParticleCount * this.quality.geometry?.particleQuality || 1);
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      // Spiral pattern through tunnel
      const t = i / particleCount;
      const angle = t * Math.PI * 10;
      const radius = 2 + Math.sin(t * Math.PI * 4) * 1;
      const z = (t - 0.5) * 50;
      
      positions[i3] = Math.cos(angle) * radius;
      positions[i3 + 1] = Math.sin(angle) * radius;
      positions[i3 + 2] = z;
      
      // Particle colors - shifting quantum colors
      const hue = (t + Math.sin(t * Math.PI * 6) * 0.2) % 1;
      const color = new THREE.Color().setHSL(hue, 0.8, 0.6);
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
      
      sizes[i] = 0.1 + Math.random() * 0.2;
      
      // Velocities for animation
      velocities[i3] = (Math.random() - 0.5) * 0.1;
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.1;
      velocities[i3 + 2] = 2 + Math.random() * 3;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    particleGeometry.userData.velocities = velocities;

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });

    this.quantumTunnel.particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    this.quantumTunnel.particleSystem.name = 'TunnelParticles';
    this.quantumTunnel.particleSystem.visible = false;
    this.transitionGroup.add(this.quantumTunnel.particleSystem);
  }

  createWormholeEffect() {
    // Create wormhole throat geometry
    const throatGeometry = new THREE.TorusGeometry(3, 0.5, 16, 32);
    const throatMaterial = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.9
    });

    this.quantumTunnel.wormholeEffect = new THREE.Mesh(throatGeometry, throatMaterial);
    this.quantumTunnel.wormholeEffect.name = 'WormholeThroat';
    this.quantumTunnel.wormholeEffect.visible = false;
    this.transitionGroup.add(this.quantumTunnel.wormholeEffect);
  }

  setupCameraTransitionSystem() {
    // Initialize camera transition components
    this.cameraTransition = {
      active: false,
      sourcePath: null,
      targetPath: null,
      interpolationCurve: null,
      lookAtTarget: new THREE.Vector3(),
      duration: this.options.transitionDuration,
      easing: this.cosmicEasing
    };

    console.log('📷 Camera transition system setup complete');
  }

  setupEnvironmentMorphingSystem() {
    // Initialize environment morphing system
    this.environmentMorph = {
      active: false,
      morphTargets: [],
      blendWeights: [],
      temporalEffects: [],
      morphDuration: this.options.transitionDuration * 0.8
    };

    console.log('🌍 Environment morphing system setup complete');
  }

  // Main update loop
  update(deltaTime, elapsedTime) {
    // Update shader uniforms
    this.updateShaderUniforms(elapsedTime);
    
    // Update active transitions
    if (this.isTransitioning) {
      this.updateTransition(deltaTime, elapsedTime);
    }
    
    // Update reality folding
    if (this.realityFold.active) {
      this.updateRealityFolding(deltaTime, elapsedTime);
    }
    
    // Update wave collapse
    if (this.waveCollapse.active) {
      this.updateWaveCollapse(deltaTime, elapsedTime);
    }
    
    // Update quantum tunnel
    if (this.quantumTunnel.active) {
      this.updateQuantumTunnel(deltaTime, elapsedTime);
    }
    
    // Update camera transition
    if (this.cameraTransition.active) {
      this.updateCameraTransition(deltaTime, elapsedTime);
    }
    
    // Update environment morphing
    if (this.environmentMorph.active) {
      this.updateEnvironmentMorphing(deltaTime, elapsedTime);
    }
    
    // Update performance metrics
    this.updatePerformanceMetrics();
  }

  updateShaderUniforms(elapsedTime) {
    this.shaderMaterials.forEach((material) => {
      if (material.uniforms.time) {
        material.uniforms.time.value = elapsedTime;
      }
    });
  }

  updateTransition(deltaTime, elapsedTime) {
    if (!this.currentTransition) return;

    const elapsed = elapsedTime - this.transitionStartTime;
    this.transitionProgress = Math.min(1, elapsed / this.options.transitionDuration);

    // Apply cosmic easing
    const easedProgress = this.cosmicEasing(this.transitionProgress);

    // Update transition effects based on type
    switch (this.currentTransition.type) {
      case 'wave-collapse':
        this.updateWaveCollapseProgress(easedProgress);
        break;
      case 'reality-fold':
        this.updateRealityFoldProgress(easedProgress);
        break;
      case 'quantum-tunnel':
        this.updateQuantumTunnelProgress(easedProgress);
        break;
      case 'hybrid':
        this.updateHybridTransitionProgress(easedProgress);
        break;
    }

    // Trigger progress callback
    if (this.onTransitionProgress) {
      this.onTransitionProgress(easedProgress, this.currentTransition);
    }

    // Complete transition
    if (this.transitionProgress >= 1) {
      this.completeTransition();
    }
  }

  updateRealityFolding(deltaTime, elapsedTime) {
    // Animate fold planes
    this.realityFold.foldPlanes.forEach((plane, index) => {
      if (!plane.visible) return;

      const material = plane.material;
      if (material.uniforms) {
        material.uniforms.foldIntensity.value = 
          Math.sin(elapsedTime * 2 + index) * 0.5 + 0.5;
      }

      // Rotate planes for dynamic folding
      plane.rotation.x += deltaTime * 0.5;
      plane.rotation.y += deltaTime * 0.3;
      plane.rotation.z += deltaTime * 0.2;
    });

    // Animate distortion field
    if (this.realityFold.distortionField && this.realityFold.distortionField.visible) {
      this.realityFold.distortionField.rotation.y += deltaTime * 0.1;
      
      const fieldMaterial = this.realityFold.distortionField.material;
      if (fieldMaterial.uniforms) {
        fieldMaterial.uniforms.foldIntensity.value = 
          Math.sin(elapsedTime * 1.5) * 0.3 + 0.7;
      }
    }
  }

  updateWaveCollapse(deltaTime, elapsedTime) {
    // Animate collapse waves
    this.waveCollapse.collapseWaves.forEach((wave, index) => {
      if (!wave.visible) return;

      const material = wave.material;
      if (material.uniforms) {
        const progress = (elapsedTime * 0.5 + index * 0.2) % 1;
        material.uniforms.collapseProgress.value = progress;
        
        // Expand wave as it collapses
        const scale = 1 + progress * 10;
        wave.scale.setScalar(scale);
        
        // Fade out as collapse completes
        material.uniforms.opacity.value = (1 - progress) * 0.7;
      }
    });

    // Animate quantum field
    if (this.waveCollapse.quantumField && this.waveCollapse.quantumField.visible) {
      this.waveCollapse.quantumField.rotation.x += deltaTime * 0.3;
      this.waveCollapse.quantumField.rotation.y += deltaTime * 0.2;
      this.waveCollapse.quantumField.rotation.z += deltaTime * 0.1;
    }

    // Animate probability mesh
    if (this.waveCollapse.probabilityMesh && this.waveCollapse.probabilityMesh.visible) {
      const breathe = Math.sin(elapsedTime * 2) * 0.2 + 1;
      this.waveCollapse.probabilityMesh.scale.setScalar(breathe);
      this.waveCollapse.probabilityMesh.material.opacity = 
        Math.sin(elapsedTime * 3) * 0.1 + 0.2;
    }
  }

  updateQuantumTunnel(deltaTime, elapsedTime) {
    // Animate tunnel
    if (this.quantumTunnel.tunnelMesh && this.quantumTunnel.tunnelMesh.visible) {
      const material = this.quantumTunnel.tunnelMesh.material;
      if (material.uniforms) {
        material.uniforms.tunnelProgress.value = 
          Math.sin(elapsedTime * 1.5) * 0.5 + 0.5;
      }
    }

    // Animate tunnel particles
    if (this.quantumTunnel.particleSystem && this.quantumTunnel.particleSystem.visible) {
      const positions = this.quantumTunnel.particleSystem.geometry.attributes.position;
      const velocities = this.quantumTunnel.particleSystem.geometry.userData.velocities;
      const posArray = positions.array;
      
      for (let i = 0; i < posArray.length; i += 3) {
        // Move particles through tunnel
        posArray[i] += velocities[i] * deltaTime;
        posArray[i + 1] += velocities[i + 1] * deltaTime;
        posArray[i + 2] += velocities[i + 2] * deltaTime;
        
        // Wrap particles that exit tunnel
        if (posArray[i + 2] > 25) {
          posArray[i + 2] = -25;
          posArray[i] = (Math.random() - 0.5) * 4;
          posArray[i + 1] = (Math.random() - 0.5) * 4;
        }
      }
      
      positions.needsUpdate = true;
    }

    // Animate wormhole effect
    if (this.quantumTunnel.wormholeEffect && this.quantumTunnel.wormholeEffect.visible) {
      this.quantumTunnel.wormholeEffect.rotation.x += deltaTime * 2;
      this.quantumTunnel.wormholeEffect.rotation.y += deltaTime * 1.5;
    }
  }

  updateCameraTransition(deltaTime, elapsedTime) {
    if (!this.cameraTransition.active || !this.cameraTransition.interpolationCurve) return;

    const elapsed = elapsedTime - this.transitionStartTime;
    const progress = Math.min(1, elapsed / this.cameraTransition.duration);
    const easedProgress = this.cameraTransition.easing(progress);

    // Update camera position along curve
    const position = this.cameraTransition.interpolationCurve.getPoint(easedProgress);
    this.camera.position.copy(position);

    // Update camera look-at target
    this.camera.lookAt(this.cameraTransition.lookAtTarget);

    if (progress >= 1) {
      this.cameraTransition.active = false;
    }
  }

  updateEnvironmentMorphing(deltaTime, elapsedTime) {
    if (!this.environmentMorph.active) return;

    const elapsed = elapsedTime - this.transitionStartTime;
    const progress = Math.min(1, elapsed / this.environmentMorph.morphDuration);

    // Update morph target weights
    this.environmentMorph.blendWeights.forEach((weight, index) => {
      // Smooth transition between environments
      const targetWeight = index === 1 ? progress : (1 - progress);
      this.environmentMorph.blendWeights[index] = 
        THREE.MathUtils.lerp(weight, targetWeight, deltaTime * 2);
    });

    if (progress >= 1) {
      this.environmentMorph.active = false;
    }
  }

  updatePerformanceMetrics() {
    let activeEffects = 0;
    
    if (this.realityFold.active) activeEffects++;
    if (this.waveCollapse.active) activeEffects++;
    if (this.quantumTunnel.active) activeEffects++;
    if (this.cameraTransition.active) activeEffects++;
    if (this.environmentMorph.active) activeEffects++;
    
    this.performanceMetrics.activeEffects = activeEffects;
    this.performanceMetrics.shaderCount = this.shaderMaterials.size;
    this.performanceMetrics.particleCount = this.quantumTunnel.active ? 
      this.options.tunnelParticleCount : 0;
  }

  // Transition methods
  startTransition(sourceEnv, targetEnv, transitionType = 'hybrid') {
    if (this.isTransitioning) {
      console.warn('Transition already in progress, cancelling previous transition');
      this.cancelTransition();
    }

    console.log(`🌀 Starting ${transitionType} transition: ${sourceEnv} → ${targetEnv}`);

    this.currentTransition = {
      type: transitionType,
      source: sourceEnv,
      target: targetEnv,
      startTime: performance.now() * 0.001
    };

    this.isTransitioning = true;
    this.transitionProgress = 0;
    this.transitionStartTime = performance.now() * 0.001;
    this.sourceEnvironment = sourceEnv;
    this.targetEnvironment = targetEnv;

    // Initialize transition effects based on type
    switch (transitionType) {
      case 'wave-collapse':
        this.initializeWaveCollapseTransition();
        break;
      case 'reality-fold':
        this.initializeRealityFoldTransition();
        break;
      case 'quantum-tunnel':
        this.initializeQuantumTunnelTransition();
        break;
      case 'hybrid':
        this.initializeHybridTransition();
        break;
    }

    // Setup camera transition
    this.setupCameraTransition(sourceEnv, targetEnv);

    // Setup environment morphing
    this.setupEnvironmentMorphing(sourceEnv, targetEnv);

    // Trigger callback
    if (this.onTransitionStart) {
      this.onTransitionStart(this.currentTransition);
    }

    // Foundation event
    this.foundation.dispatchEvent('scene-transition-start', {
      transition: this.currentTransition,
      source: sourceEnv,
      target: targetEnv
    });
  }

  initializeWaveCollapseTransition() {
    console.log('🌊 Initializing wave collapse transition...');
    
    this.waveCollapse.active = true;
    
    // Show collapse waves
    this.waveCollapse.collapseWaves.forEach((wave, index) => {
      wave.visible = true;
      wave.position.set(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20
      );
      wave.scale.setScalar(0.1);
    });

    // Show quantum field
    if (this.waveCollapse.quantumField) {
      this.waveCollapse.quantumField.visible = true;
      this.waveCollapse.quantumField.scale.setScalar(0.1);
    }

    // Show probability mesh
    if (this.waveCollapse.probabilityMesh) {
      this.waveCollapse.probabilityMesh.visible = true;
    }

    // Trigger callback
    if (this.onWaveCollapse) {
      this.onWaveCollapse('start');
    }
  }

  initializeRealityFoldTransition() {
    console.log('🌀 Initializing reality fold transition...');
    
    this.realityFold.active = true;
    
    // Show fold planes
    this.realityFold.foldPlanes.forEach(plane => {
      plane.visible = true;
      plane.material.uniforms.opacity.value = 0;
    });

    // Show distortion field
    if (this.realityFold.distortionField) {
      this.realityFold.distortionField.visible = true;
      this.realityFold.distortionField.material.uniforms.opacity.value = 0;
    }

    // Trigger callback
    if (this.onRealityFold) {
      this.onRealityFold('start');
    }
  }

  initializeQuantumTunnelTransition() {
    console.log('🕳️ Initializing quantum tunnel transition...');
    
    this.quantumTunnel.active = true;
    
    // Show tunnel
    if (this.quantumTunnel.tunnelMesh) {
      this.quantumTunnel.tunnelMesh.visible = true;
      this.quantumTunnel.tunnelMesh.material.uniforms.tunnelProgress.value = 0;
    }

    // Show particles
    if (this.quantumTunnel.particleSystem) {
      this.quantumTunnel.particleSystem.visible = true;
    }

    // Show wormhole effect
    if (this.quantumTunnel.wormholeEffect) {
      this.quantumTunnel.wormholeEffect.visible = true;
    }
  }

  initializeHybridTransition() {
    console.log('🌌 Initializing hybrid cosmic transition...');
    
    // Combine multiple effects for maximum cosmic impact
    this.initializeWaveCollapseTransition();
    
    // Delayed reality fold
    setTimeout(() => {
      this.initializeRealityFoldTransition();
    }, this.options.transitionDuration * 200);
    
    // Delayed quantum tunnel
    setTimeout(() => {
      this.initializeQuantumTunnelTransition();
    }, this.options.transitionDuration * 400);
  }

  setupCameraTransition(sourceEnv, targetEnv) {
    // Create mystical camera path between environments
    const sourceCameraPos = this.getEnvironmentCameraPosition(sourceEnv);
    const targetCameraPos = this.getEnvironmentCameraPosition(targetEnv);
    
    // Create cosmic trajectory with sacred geometry
    const midPoint1 = new THREE.Vector3()
      .lerpVectors(sourceCameraPos, targetCameraPos, 0.33)
      .add(new THREE.Vector3(0, 10, 5)); // Arc upward
    
    const midPoint2 = new THREE.Vector3()
      .lerpVectors(sourceCameraPos, targetCameraPos, 0.67)
      .add(new THREE.Vector3(0, 8, -3)); // Slight dip

    // Create smooth curve
    this.cameraTransition.interpolationCurve = new THREE.CatmullRomCurve3([
      sourceCameraPos,
      midPoint1,
      midPoint2,
      targetCameraPos
    ]);

    this.cameraTransition.active = true;
    this.cameraTransition.lookAtTarget = this.getEnvironmentLookAtTarget(targetEnv);
  }

  setupEnvironmentMorphing(sourceEnv, targetEnv) {
    this.environmentMorph.active = true;
    this.environmentMorph.morphTargets = [sourceEnv, targetEnv];
    this.environmentMorph.blendWeights = [1.0, 0.0]; // Start fully at source
  }

  // Update transition progress methods
  updateWaveCollapseProgress(progress) {
    // Update wave collapse materials
    this.waveCollapse.collapseWaves.forEach(wave => {
      if (wave.material.uniforms) {
        wave.material.uniforms.collapseProgress.value = progress;
      }
    });

    // Scale quantum field
    if (this.waveCollapse.quantumField) {
      const scale = progress * 2 + 0.1;
      this.waveCollapse.quantumField.scale.setScalar(scale);
    }
  }

  updateRealityFoldProgress(progress) {
    // Fade in fold planes
    this.realityFold.foldPlanes.forEach(plane => {
      plane.material.uniforms.opacity.value = progress * 0.8;
      plane.material.uniforms.foldIntensity.value = progress * 2;
    });

    // Fade in distortion field
    if (this.realityFold.distortionField) {
      this.realityFold.distortionField.material.uniforms.opacity.value = progress * 0.3;
    }
  }

  updateQuantumTunnelProgress(progress) {
    // Update tunnel material
    if (this.quantumTunnel.tunnelMesh) {
      this.quantumTunnel.tunnelMesh.material.uniforms.tunnelProgress.value = progress;
    }

    // Update particle intensity
    if (this.quantumTunnel.particleSystem) {
      this.quantumTunnel.particleSystem.material.opacity = progress * 0.8;
    }
  }

  updateHybridTransitionProgress(progress) {
    // Update all active transition types
    if (this.waveCollapse.active) {
      this.updateWaveCollapseProgress(progress);
    }
    if (this.realityFold.active) {
      this.updateRealityFoldProgress(progress * 0.8); // Slightly delayed
    }
    if (this.quantumTunnel.active) {
      this.updateQuantumTunnelProgress(progress * 0.6); // More delayed
    }
  }

  completeTransition() {
    console.log(`✨ Transition completed: ${this.sourceEnvironment} → ${this.targetEnvironment}`);
    
    // Clean up transition effects
    this.cleanupTransitionEffects();
    
    // Reset transition state
    this.isTransitioning = false;
    this.transitionProgress = 0;
    
    // Trigger completion callback
    if (this.onTransitionComplete) {
      this.onTransitionComplete(this.currentTransition);
    }
    
    // Foundation event
    this.foundation.dispatchEvent('scene-transition-complete', {
      transition: this.currentTransition,
      source: this.sourceEnvironment,
      target: this.targetEnvironment
    });
    
    this.currentTransition = null;
    this.sourceEnvironment = null;
    this.targetEnvironment = null;
  }

  cancelTransition() {
    if (!this.isTransitioning) return;
    
    console.log('❌ Cancelling active transition');
    
    this.cleanupTransitionEffects();
    this.isTransitioning = false;
    this.currentTransition = null;
  }

  cleanupTransitionEffects() {
    // Hide and reset wave collapse effects
    this.waveCollapse.active = false;
    this.waveCollapse.collapseWaves.forEach(wave => {
      wave.visible = false;
    });
    if (this.waveCollapse.quantumField) {
      this.waveCollapse.quantumField.visible = false;
    }
    if (this.waveCollapse.probabilityMesh) {
      this.waveCollapse.probabilityMesh.visible = false;
    }

    // Hide and reset reality fold effects
    this.realityFold.active = false;
    this.realityFold.foldPlanes.forEach(plane => {
      plane.visible = false;
    });
    if (this.realityFold.distortionField) {
      this.realityFold.distortionField.visible = false;
    }

    // Hide and reset quantum tunnel effects
    this.quantumTunnel.active = false;
    if (this.quantumTunnel.tunnelMesh) {
      this.quantumTunnel.tunnelMesh.visible = false;
    }
    if (this.quantumTunnel.particleSystem) {
      this.quantumTunnel.particleSystem.visible = false;
    }
    if (this.quantumTunnel.wormholeEffect) {
      this.quantumTunnel.wormholeEffect.visible = false;
    }

    // Reset camera and environment systems
    this.cameraTransition.active = false;
    this.environmentMorph.active = false;
  }

  // Utility methods
  getEnvironmentCameraPosition(environmentId) {
    // Return appropriate camera positions for each environment
    const positions = {
      'portal': new THREE.Vector3(0, 0, 5),
      'gallery': new THREE.Vector3(10, 5, 10),
      'workshop': new THREE.Vector3(-10, 3, 8),
      'about': new THREE.Vector3(5, 8, -10),
      'store': new THREE.Vector3(-8, 4, -8),
      'archive': new THREE.Vector3(12, 6, 0)
    };
    
    return positions[environmentId] || new THREE.Vector3(0, 0, 5);
  }

  getEnvironmentLookAtTarget(environmentId) {
    // Return appropriate look-at targets for each environment
    const targets = {
      'portal': new THREE.Vector3(0, 0, 0),
      'gallery': new THREE.Vector3(0, 2, 0),
      'workshop': new THREE.Vector3(0, 1, 0),
      'about': new THREE.Vector3(0, 0, 0),
      'store': new THREE.Vector3(0, 0, 0),
      'archive': new THREE.Vector3(0, 3, 0)
    };
    
    return targets[environmentId] || new THREE.Vector3(0, 0, 0);
  }

  // Cosmic easing function for mystical transitions
  cosmicEasing(t) {
    // Custom easing that mimics wave collapse and reality folding
    if (t < 0.1) {
      // Initial quantum uncertainty
      return t * t * 50;
    } else if (t < 0.7) {
      // Wave collapse acceleration
      const x = (t - 0.1) / 0.6;
      return 0.05 + x * x * (3 - 2 * x) * 0.6;
    } else {
      // Reality stabilization
      const x = (t - 0.7) / 0.3;
      return 0.65 + x * (2 - x) * 0.35;
    }
  }

  // Quality management
  setQuality(newQuality) {
    if (QUALITY_SETTINGS[newQuality]) {
      this.options.quality = newQuality;
      this.quality = QUALITY_SETTINGS[newQuality];
      
      // Adjust particle counts based on quality
      const qualityMultiplier = this.quality.effects?.particleQuality || 1;
      this.options.tunnelParticleCount = Math.floor(500 * qualityMultiplier);
      
      // Recreate tunnel particles if needed
      if (this.quantumTunnel.particleSystem) {
        this.transitionGroup.remove(this.quantumTunnel.particleSystem);
        this.createTunnelParticles();
      }
      
      console.log(`🌀 Scene Transitions quality updated: ${newQuality}`);
    }
  }

  // Event system
  addEventListener(type, callback) {
    switch (type) {
      case 'transition-start':
        this.onTransitionStart = callback;
        break;
      case 'transition-progress':
        this.onTransitionProgress = callback;
        break;
      case 'transition-complete':
        this.onTransitionComplete = callback;
        break;
      case 'wave-collapse':
        this.onWaveCollapse = callback;
        break;
      case 'reality-fold':
        this.onRealityFold = callback;
        break;
    }
    
    return () => this.removeEventListener(type);
  }

  removeEventListener(type) {
    switch (type) {
      case 'transition-start':
        this.onTransitionStart = null;
        break;
      case 'transition-progress':
        this.onTransitionProgress = null;
        break;
      case 'transition-complete':
        this.onTransitionComplete = null;
        break;
      case 'wave-collapse':
        this.onWaveCollapse = null;
        break;
      case 'reality-fold':
        this.onRealityFold = null;
        break;
    }
  }

  // Debug and utility methods
  getTransitionState() {
    return {
      isTransitioning: this.isTransitioning,
      progress: this.transitionProgress,
      currentTransition: this.currentTransition,
      activeEffects: {
        waveCollapse: this.waveCollapse.active,
        realityFold: this.realityFold.active,
        quantumTunnel: this.quantumTunnel.active,
        cameraTransition: this.cameraTransition.active,
        environmentMorph: this.environmentMorph.active
      }
    };
  }

  getPerformanceMetrics() {
    return { ...this.performanceMetrics };
  }

  // Test methods for development
  testTransition(type = 'hybrid') {
    this.startTransition('portal', 'gallery', type);
  }

  // Cleanup
  dispose() {
    console.log('🧹 Disposing Scene Transitions System...');
    
    // Cancel any active transition
    this.cancelTransition();
    
    // Dispose shader materials
    this.shaderMaterials.forEach(material => material.dispose());
    this.shaderMaterials.clear();
    
    // Remove transition group from scene
    if (this.scene && this.transitionGroup) {
      this.scene.remove(this.transitionGroup);
    }
    
    // Clear all arrays and references
    this.realityFold.foldPlanes = [];
    this.waveCollapse.collapseWaves = [];
    
    console.log('✅ Scene Transitions System disposed');
  }
}

export default SceneTransitions;