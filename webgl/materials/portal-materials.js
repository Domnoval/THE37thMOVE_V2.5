/**
 * Portal Materials - Specialized Material System for Cosmic Portal
 * THE37thMOVE Cosmic Portal Project
 * 
 * Provides advanced material management for ancient stone, energy glow,
 * particle systems, weathering effects, and cosmic symbols with
 * quality-adaptive shader complexity.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { QUALITY_SETTINGS } from '../config/quality-settings.js';

export class PortalMaterials {
  constructor(options = {}) {
    this.options = {
      quality: options.quality || 'high',
      enableNormalMaps: options.enableNormalMaps !== false,
      enableRoughnessVariation: options.enableRoughnessVariation !== false,
      enableEmissiveAnimation: options.enableEmissiveAnimation !== false,
      enableProceduralTextures: options.enableProceduralTextures !== false,
      ...options
    };

    this.quality = QUALITY_SETTINGS[this.options.quality];
    this.materials = new Map();
    this.textures = new Map();
    this.shaderMaterials = new Map();
    
    // Animation properties
    this.time = 0;
    this.animatedMaterials = [];

    // Quality-based settings
    this.adjustQualitySettings();

    this.init();
  }

  adjustQualitySettings() {
    const qualityConfig = this.quality;
    
    this.textureResolution = qualityConfig.materials?.textureResolution || 1024;
    this.enableAdvancedShaders = qualityConfig.materials?.normalMaps !== false;
    this.enableComplexBlending = qualityConfig.effects?.postProcessing !== false;
    this.particleQuality = qualityConfig.effects?.particleEffects || 'enhanced';

    console.log(`🎨 Portal Materials quality: ${this.options.quality}, Texture res: ${this.textureResolution}`);
  }

  init() {
    this.createTextures();
    this.createStoneMaterials();
    this.createEnergyMaterials();
    this.createParticleMaterials();
    this.createSymbolMaterials();
    this.createWeatheringMaterials();
    this.createShaderMaterials();
    
    console.log(`🎨 Portal Materials initialized (${this.materials.size} materials created)`);
  }

  createTextures() {
    this.createStoneTextures();
    this.createEnergyTextures();
    this.createNoiseTextures();
    this.createSymbolTextures();
  }

  createStoneTextures() {
    // Ancient stone diffuse texture
    const stoneDiffuse = this.createProceduralStoneTexture(this.textureResolution);
    stoneDiffuse.name = 'StoneDiffuse';
    this.textures.set('stoneDiffuse', stoneDiffuse);

    // Stone normal map
    if (this.enableAdvancedShaders) {
      const stoneNormal = this.createStoneNormalMap(this.textureResolution);
      stoneNormal.name = 'StoneNormal';
      this.textures.set('stoneNormal', stoneNormal);

      // Stone roughness map
      const stoneRoughness = this.createStoneRoughnessMap(this.textureResolution);
      stoneRoughness.name = 'StoneRoughness';
      this.textures.set('stoneRoughness', stoneRoughness);

      // Ambient occlusion map
      const stoneAO = this.createStoneAOMap(this.textureResolution);
      stoneAO.name = 'StoneAO';
      this.textures.set('stoneAO', stoneAO);
    }
  }

  createProceduralStoneTexture(resolution) {
    const canvas = document.createElement('canvas');
    canvas.width = resolution;
    canvas.height = resolution;
    const context = canvas.getContext('2d');

    const imageData = context.createImageData(resolution, resolution);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % resolution;
      const y = Math.floor((i / 4) / resolution);
      
      // Multi-layered stone texture
      const baseColor = this.generateStoneColor(x, y, resolution);
      const weathering = this.generateWeatheringPattern(x, y, resolution);
      const detail = this.generateStoneDetail(x, y, resolution);
      
      // Combine layers
      const r = Math.floor(baseColor.r * weathering * detail * 255);
      const g = Math.floor(baseColor.g * weathering * detail * 255);
      const b = Math.floor(baseColor.b * weathering * detail * 255);
      
      data[i] = Math.max(0, Math.min(255, r));     // R
      data[i + 1] = Math.max(0, Math.min(255, g)); // G
      data[i + 2] = Math.max(0, Math.min(255, b)); // B
      data[i + 3] = 255;                           // A
    }

    context.putImageData(imageData, 0, 0);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    texture.needsUpdate = true;
    
    return texture;
  }

  generateStoneColor(x, y, resolution) {
    const scale = resolution / 100;
    
    // Base granite color with variation
    const noise1 = Math.sin(x / scale) * Math.cos(y / scale) * 0.5 + 0.5;
    const noise2 = Math.sin(x / scale * 2) * Math.cos(y / scale * 1.7) * 0.3 + 0.3;
    
    const baseGray = 0.3 + noise1 * 0.2 + noise2 * 0.1;
    
    return {
      r: baseGray + 0.05, // Slightly warmer
      g: baseGray,
      b: baseGray - 0.02  // Slightly cooler
    };
  }

  generateWeatheringPattern(x, y, resolution) {
    const scale = resolution / 50;
    
    // Weathering streaks and stains
    const weathering1 = Math.sin(x / scale * 0.3) * Math.cos(y / scale * 0.7) * 0.2 + 0.8;
    const weathering2 = Math.sin(x / scale * 0.8) * Math.cos(y / scale * 0.5) * 0.1 + 0.9;
    
    return Math.min(weathering1, weathering2);
  }

  generateStoneDetail(x, y, resolution) {
    const scale = resolution / 200;
    
    // Fine grain texture
    const detail1 = Math.sin(x / scale * 8) * Math.cos(y / scale * 6) * 0.05 + 0.95;
    const detail2 = Math.sin(x / scale * 12) * Math.cos(y / scale * 9) * 0.03 + 0.97;
    
    return detail1 * detail2;
  }

  createStoneNormalMap(resolution) {
    const canvas = document.createElement('canvas');
    canvas.width = resolution;
    canvas.height = resolution;
    const context = canvas.getContext('2d');

    const imageData = context.createImageData(resolution, resolution);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % resolution;
      const y = Math.floor((i / 4) / resolution);
      
      // Generate height field for normal calculation
      const height = this.generateStoneHeightField(x, y, resolution);
      const heightRight = this.generateStoneHeightField(x + 1, y, resolution);
      const heightDown = this.generateStoneHeightField(x, y + 1, resolution);
      
      // Calculate normal from height differences
      const dx = (heightRight - height) * 10;
      const dy = (heightDown - height) * 10;
      
      // Convert to normal map RGB
      const normalX = dx * 0.5 + 0.5;
      const normalY = dy * 0.5 + 0.5;
      const normalZ = 0.8; // Base up direction
      
      data[i] = Math.floor(normalX * 255);     // R (X normal)
      data[i + 1] = Math.floor(normalY * 255); // G (Y normal)
      data[i + 2] = Math.floor(normalZ * 255); // B (Z normal)
      data[i + 3] = 255;                       // A
    }

    context.putImageData(imageData, 0, 0);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    texture.needsUpdate = true;
    
    return texture;
  }

  generateStoneHeightField(x, y, resolution) {
    const scale = resolution / 100;
    
    // Multi-octave noise for realistic stone surface
    const noise1 = Math.sin(x / scale * 2) * Math.cos(y / scale * 2) * 0.3;
    const noise2 = Math.sin(x / scale * 6) * Math.cos(y / scale * 5) * 0.15;
    const noise3 = Math.sin(x / scale * 12) * Math.cos(y / scale * 10) * 0.05;
    
    return noise1 + noise2 + noise3;
  }

  createStoneRoughnessMap(resolution) {
    const canvas = document.createElement('canvas');
    canvas.width = resolution;
    canvas.height = resolution;
    const context = canvas.getContext('2d');

    // Create roughness variation
    const gradient = context.createRadialGradient(
      resolution * 0.3, resolution * 0.3, 0,
      resolution * 0.7, resolution * 0.7, resolution * 0.8
    );
    gradient.addColorStop(0, '#606060'); // Less rough
    gradient.addColorStop(0.5, '#808080'); // Medium rough
    gradient.addColorStop(1, '#a0a0a0'); // More rough

    context.fillStyle = gradient;
    context.fillRect(0, 0, resolution, resolution);
    
    // Add noise for variation
    const imageData = context.getImageData(0, 0, resolution, resolution);
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % resolution;
      const y = Math.floor((i / 4) / resolution);
      
      const noise = Math.sin(x * 0.1) * Math.cos(y * 0.1) * 20;
      data[i] = Math.max(0, Math.min(255, data[i] + noise));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
    }
    
    context.putImageData(imageData, 0, 0);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    
    return texture;
  }

  createStoneAOMap(resolution) {
    const canvas = document.createElement('canvas');
    canvas.width = resolution;
    canvas.height = resolution;
    const context = canvas.getContext('2d');

    // Create ambient occlusion pattern
    const imageData = context.createImageData(resolution, resolution);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % resolution;
      const y = Math.floor((i / 4) / resolution);
      
      // Simulate carved areas with darker occlusion
      const centerX = resolution / 2;
      const centerY = resolution / 2;
      const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
      const normalizedDistance = distance / (resolution / 2);
      
      // Create occlusion pattern
      const occlusion = 0.7 + Math.sin(x * 0.02) * Math.cos(y * 0.02) * 0.3;
      const finalOcclusion = Math.floor(occlusion * 255);
      
      data[i] = finalOcclusion;     // R
      data[i + 1] = finalOcclusion; // G
      data[i + 2] = finalOcclusion; // B
      data[i + 3] = 255;            // A
    }

    context.putImageData(imageData, 0, 0);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    
    return texture;
  }

  createEnergyTextures() {
    // Energy flow texture for animated effects
    const energyFlow = this.createEnergyFlowTexture(this.textureResolution / 2);
    energyFlow.name = 'EnergyFlow';
    this.textures.set('energyFlow', energyFlow);

    // Energy gradient texture
    const energyGradient = this.createEnergyGradientTexture(256);
    energyGradient.name = 'EnergyGradient';
    this.textures.set('energyGradient', energyGradient);
  }

  createEnergyFlowTexture(resolution) {
    const canvas = document.createElement('canvas');
    canvas.width = resolution;
    canvas.height = resolution;
    const context = canvas.getContext('2d');

    const imageData = context.createImageData(resolution, resolution);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % resolution;
      const y = Math.floor((i / 4) / resolution);
      
      // Create flowing energy pattern
      const angle = Math.atan2(y - resolution/2, x - resolution/2);
      const radius = Math.sqrt((x - resolution/2) ** 2 + (y - resolution/2) ** 2);
      const normalizedRadius = radius / (resolution / 2);
      
      // Spiral energy flow
      const spiralFlow = Math.sin(angle * 8 + normalizedRadius * 10) * 0.5 + 0.5;
      const radialFalloff = Math.max(0, 1 - normalizedRadius);
      
      const intensity = spiralFlow * radialFalloff;
      const color = Math.floor(intensity * 255);
      
      data[i] = color;     // R
      data[i + 1] = color * 0.8; // G (slightly orange tint)
      data[i + 2] = color * 0.4; // B
      data[i + 3] = Math.floor(intensity * 128); // A (transparency)
    }

    context.putImageData(imageData, 0, 0);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.needsUpdate = true;
    
    return texture;
  }

  createEnergyGradientTexture(resolution) {
    const canvas = document.createElement('canvas');
    canvas.width = resolution;
    canvas.height = 32; // Thin gradient
    const context = canvas.getContext('2d');

    // Create energy color gradient
    const gradient = context.createLinearGradient(0, 0, resolution, 0);
    gradient.addColorStop(0, '#ff4500'); // Red-orange
    gradient.addColorStop(0.3, '#ff6b35'); // Orange
    gradient.addColorStop(0.6, '#ffa500'); // Gold
    gradient.addColorStop(0.8, '#ff8c42'); // Light orange
    gradient.addColorStop(1, '#ffb347'); // Pale orange

    context.fillStyle = gradient;
    context.fillRect(0, 0, resolution, 32);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    
    return texture;
  }

  createNoiseTextures() {
    // Perlin-like noise for various effects
    const noiseTexture = this.createNoiseTexture(512);
    noiseTexture.name = 'Noise';
    this.textures.set('noise', noiseTexture);
  }

  createNoiseTexture(resolution) {
    const canvas = document.createElement('canvas');
    canvas.width = resolution;
    canvas.height = resolution;
    const context = canvas.getContext('2d');

    const imageData = context.createImageData(resolution, resolution);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const noise = Math.random() * 255;
      data[i] = noise;     // R
      data[i + 1] = noise; // G
      data[i + 2] = noise; // B
      data[i + 3] = 255;   // A
    }

    context.putImageData(imageData, 0, 0);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.minFilter = THREE.LinearMipMapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    
    return texture;
  }

  createSymbolTextures() {
    // Rune glow texture
    const runeGlow = this.createRuneGlowTexture(256);
    runeGlow.name = 'RuneGlow';
    this.textures.set('runeGlow', runeGlow);
  }

  createRuneGlowTexture(resolution) {
    const canvas = document.createElement('canvas');
    canvas.width = resolution;
    canvas.height = resolution;
    const context = canvas.getContext('2d');

    // Create radial glow
    const gradient = context.createRadialGradient(
      resolution/2, resolution/2, 0,
      resolution/2, resolution/2, resolution/2
    );
    gradient.addColorStop(0, 'rgba(255, 165, 0, 1)'); // Bright center
    gradient.addColorStop(0.3, 'rgba(255, 140, 66, 0.8)');
    gradient.addColorStop(0.6, 'rgba(255, 107, 53, 0.4)');
    gradient.addColorStop(1, 'rgba(255, 69, 0, 0)'); // Transparent edge

    context.fillStyle = gradient;
    context.fillRect(0, 0, resolution, resolution);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.premultiplyAlpha = true;
    
    return texture;
  }

  createStoneMaterials() {
    // Ancient stone base material
    const ancientStone = new THREE.MeshStandardMaterial({
      name: 'AncientStone',
      color: 0x4a4a4a,
      roughness: 0.8,
      metalness: 0.1,
      map: this.textures.get('stoneDiffuse')
    });

    if (this.enableAdvancedShaders) {
      ancientStone.normalMap = this.textures.get('stoneNormal');
      ancientStone.normalScale = new THREE.Vector2(1.2, 1.2);
      ancientStone.roughnessMap = this.textures.get('stoneRoughness');
      ancientStone.aoMap = this.textures.get('stoneAO');
      ancientStone.aoMapIntensity = 0.5;
    }

    this.materials.set('ancientStone', ancientStone);

    // Weathered stone variant
    const weatheredStone = ancientStone.clone();
    weatheredStone.name = 'WeatheredStone';
    weatheredStone.color.multiplyScalar(0.7);
    weatheredStone.roughness = 0.95;
    
    this.materials.set('weatheredStone', weatheredStone);

    // Carved stone (for detailed areas)
    const carvedStone = ancientStone.clone();
    carvedStone.name = 'CarvedStone';
    carvedStone.roughness = 0.6;
    if (carvedStone.normalScale) {
      carvedStone.normalScale.set(2.0, 2.0);
    }
    
    this.materials.set('carvedStone', carvedStone);
  }

  createEnergyMaterials() {
    // Primary energy ring material
    const energyRing = new THREE.MeshStandardMaterial({
      name: 'EnergyRing',
      color: 0xffa500,
      emissive: 0xffa500,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.8,
      roughness: 0.1,
      metalness: 0.2,
      blending: this.enableComplexBlending ? THREE.AdditiveBlending : THREE.NormalBlending
    });

    // Store animation data
    energyRing.userData.baseEmissiveIntensity = 0.6;
    energyRing.userData.isAnimated = true;
    this.animatedMaterials.push(energyRing);

    this.materials.set('energyRing', energyRing);

    // Energy channel material (for iris)
    const energyChannel = new THREE.MeshStandardMaterial({
      name: 'EnergyChannel',
      color: 0x4ecdc4,
      emissive: 0x2a7a77,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.7,
      roughness: 0.2,
      metalness: 0.3
    });

    energyChannel.userData.baseEmissiveIntensity = 0.4;
    energyChannel.userData.isAnimated = true;
    this.animatedMaterials.push(energyChannel);

    this.materials.set('energyChannel', energyChannel);

    // Cosmic glow material
    const cosmicGlow = new THREE.MeshBasicMaterial({
      name: 'CosmicGlow',
      color: 0x4ecdc4,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      map: this.textures.get('runeGlow')
    });

    cosmicGlow.userData.isAnimated = true;
    this.animatedMaterials.push(cosmicGlow);

    this.materials.set('cosmicGlow', cosmicGlow);
  }

  createParticleMaterials() {
    // Particle quality settings
    const particleSize = {
      minimal: 1.0,
      basic: 1.2,
      enhanced: 1.5,
      full: 2.0,
      premium: 2.5
    }[this.particleQuality] || 1.0;

    // Energy particle material
    const energyParticle = new THREE.MeshBasicMaterial({
      name: 'EnergyParticle',
      color: 0xffa500,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      map: this.textures.get('runeGlow')
    });

    energyParticle.userData.baseOpacity = 0.6;
    energyParticle.userData.particleSize = particleSize;
    energyParticle.userData.isAnimated = true;
    this.animatedMaterials.push(energyParticle);

    this.materials.set('energyParticle', energyParticle);

    // Mist particle material
    const mistParticle = new THREE.MeshBasicMaterial({
      name: 'MistParticle',
      color: 0x6a5acd,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });

    mistParticle.userData.baseOpacity = 0.3;
    mistParticle.userData.isAnimated = true;
    this.animatedMaterials.push(mistParticle);

    this.materials.set('mistParticle', mistParticle);

    // Spark particle material
    const sparkParticle = new THREE.MeshBasicMaterial({
      name: 'SparkParticle',
      color: 0xffffff,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });

    sparkParticle.userData.baseOpacity = 0.8;
    this.materials.set('sparkParticle', sparkParticle);
  }

  createSymbolMaterials() {
    // Rune material with glow
    const runeMaterial = new THREE.MeshStandardMaterial({
      name: 'RuneSymbol',
      color: 0xffa500,
      emissive: 0xff6b35,
      emissiveIntensity: 0.5,
      roughness: 0.2,
      metalness: 0.8,
      transparent: true,
      opacity: 0.9
    });

    runeMaterial.userData.baseEmissiveIntensity = 0.5;
    runeMaterial.userData.isAnimated = true;
    this.animatedMaterials.push(runeMaterial);

    this.materials.set('runeSymbol', runeMaterial);

    // Cosmic symbol material
    const cosmicSymbol = new THREE.MeshStandardMaterial({
      name: 'CosmicSymbol',
      color: 0x4ecdc4,
      emissive: 0x2a7a77,
      emissiveIntensity: 0.4,
      roughness: 0.3,
      metalness: 0.6,
      transparent: true,
      opacity: 0.8
    });

    cosmicSymbol.userData.baseEmissiveIntensity = 0.4;
    cosmicSymbol.userData.isAnimated = true;
    this.animatedMaterials.push(cosmicSymbol);

    this.materials.set('cosmicSymbol', cosmicSymbol);
  }

  createWeatheringMaterials() {
    // Moss/lichen growth material
    const mossGrowth = new THREE.MeshStandardMaterial({
      name: 'MossGrowth',
      color: 0x2d5016,
      roughness: 0.9,
      metalness: 0.0,
      transparent: true,
      opacity: 0.7
    });

    this.materials.set('mossGrowth', mossGrowth);

    // Corrosion/patina material
    const patina = new THREE.MeshStandardMaterial({
      name: 'Patina',
      color: 0x4a6741,
      emissive: 0x1a2617,
      emissiveIntensity: 0.1,
      roughness: 0.8,
      metalness: 0.3,
      transparent: true,
      opacity: 0.6
    });

    this.materials.set('patina', patina);
  }

  createShaderMaterials() {
    if (!this.enableAdvancedShaders) return;

    // Advanced energy flow shader
    const energyFlowShader = new THREE.ShaderMaterial({
      name: 'EnergyFlowShader',
      transparent: true,
      blending: THREE.AdditiveBlending,
      uniforms: {
        time: { value: 0.0 },
        flowTexture: { value: this.textures.get('energyFlow') },
        gradientTexture: { value: this.textures.get('energyGradient') },
        intensity: { value: 1.0 },
        speed: { value: 1.0 },
        opacity: { value: 0.8 }
      },
      vertexShader: this.getEnergyFlowVertexShader(),
      fragmentShader: this.getEnergyFlowFragmentShader()
    });

    energyFlowShader.userData.isAnimated = true;
    this.animatedMaterials.push(energyFlowShader);
    this.shaderMaterials.set('energyFlow', energyFlowShader);

    // Portal void shader
    const portalVoidShader = new THREE.ShaderMaterial({
      name: 'PortalVoidShader',
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        time: { value: 0.0 },
        noiseTexture: { value: this.textures.get('noise') },
        voidColor: { value: new THREE.Color(0x0a0a1a) },
        rimColor: { value: new THREE.Color(0x4ecdc4) },
        rimPower: { value: 2.0 },
        depth: { value: 0.5 }
      },
      vertexShader: this.getPortalVoidVertexShader(),
      fragmentShader: this.getPortalVoidFragmentShader()
    });

    portalVoidShader.userData.isAnimated = true;
    this.animatedMaterials.push(portalVoidShader);
    this.shaderMaterials.set('portalVoid', portalVoidShader);
  }

  getEnergyFlowVertexShader() {
    return `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vPosition;
      
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
  }

  getEnergyFlowFragmentShader() {
    return `
      uniform float time;
      uniform sampler2D flowTexture;
      uniform sampler2D gradientTexture;
      uniform float intensity;
      uniform float speed;
      uniform float opacity;
      
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vPosition;
      
      void main() {
        // Animated flow coordinates
        vec2 flowUV = vUv + vec2(time * speed * 0.1, time * speed * 0.05);
        
        // Sample flow texture
        vec4 flowSample = texture2D(flowTexture, flowUV);
        
        // Sample gradient for color
        float gradientCoord = flowSample.r * 0.5 + sin(time * 2.0 + vUv.x * 10.0) * 0.2;
        vec4 colorSample = texture2D(gradientTexture, vec2(gradientCoord, 0.5));
        
        // Fresnel-like rim lighting
        float fresnel = 1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0)));
        fresnel = pow(fresnel, 2.0);
        
        // Combine effects
        vec3 finalColor = colorSample.rgb * flowSample.r * intensity;
        float finalOpacity = opacity * flowSample.a * fresnel;
        
        gl_FragColor = vec4(finalColor, finalOpacity);
      }
    `;
  }

  getPortalVoidVertexShader() {
    return `
      varying vec2 vUv;
      varying vec3 vWorldPosition;
      varying vec3 vNormal;
      
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
  }

  getPortalVoidFragmentShader() {
    return `
      uniform float time;
      uniform sampler2D noiseTexture;
      uniform vec3 voidColor;
      uniform vec3 rimColor;
      uniform float rimPower;
      uniform float depth;
      
      varying vec2 vUv;
      varying vec3 vWorldPosition;
      varying vec3 vNormal;
      
      void main() {
        // Distance from center for radial effects
        float distanceFromCenter = length(vUv - 0.5) * 2.0;
        
        // Animated noise coordinates
        vec2 noiseUV = vUv + vec2(sin(time * 0.3), cos(time * 0.4)) * 0.1;
        vec4 noiseSample = texture2D(noiseTexture, noiseUV * 2.0);
        
        // Void depth effect
        float voidDepth = smoothstep(0.0, 1.0, distanceFromCenter);
        voidDepth = 1.0 - voidDepth;
        voidDepth += noiseSample.r * 0.3;
        
        // Rim lighting
        float rimIntensity = pow(1.0 - voidDepth, rimPower);
        
        // Color mixing
        vec3 finalColor = mix(rimColor, voidColor, voidDepth);
        finalColor += rimColor * rimIntensity * 0.5;
        
        // Pulsing animation
        float pulse = sin(time * 2.0) * 0.1 + 0.9;
        finalColor *= pulse;
        
        float alpha = 0.8 + rimIntensity * 0.2;
        
        gl_FragColor = vec4(finalColor, alpha);
      }
    `;
  }

  // Animation update
  update(deltaTime, elapsedTime) {
    this.time = elapsedTime;
    
    if (this.options.enableEmissiveAnimation) {
      this.updateAnimatedMaterials(deltaTime);
    }
    
    this.updateShaderUniforms();
  }

  updateAnimatedMaterials(deltaTime) {
    const pulse = Math.sin(this.time * 1.5) * 0.3 + 0.7;
    const shimmer = Math.sin(this.time * 3.0) * 0.1 + 0.9;
    
    this.animatedMaterials.forEach(material => {
      if (!material.userData.isAnimated) return;
      
      // Update emissive intensity
      if (material.userData.baseEmissiveIntensity !== undefined) {
        material.emissiveIntensity = material.userData.baseEmissiveIntensity * pulse;
      }
      
      // Update opacity
      if (material.userData.baseOpacity !== undefined) {
        material.opacity = material.userData.baseOpacity * shimmer;
      }
      
      // Update particle size (for point materials)
      if (material.userData.particleSize !== undefined && material.size !== undefined) {
        material.size = material.userData.particleSize * (0.8 + Math.sin(this.time * 2.0) * 0.2);
      }
    });
  }

  updateShaderUniforms() {
    this.shaderMaterials.forEach(shader => {
      if (shader.uniforms.time) {
        shader.uniforms.time.value = this.time;
      }
    });
  }

  // State management
  setActivationState(state) {
    const stateMultipliers = {
      dormant: { emissive: 0.3, opacity: 0.6, speed: 0.5 },
      charging: { emissive: 0.8, opacity: 0.9, speed: 1.2 },
      active: { emissive: 1.0, opacity: 1.0, speed: 1.5 }
    }[state] || { emissive: 1.0, opacity: 1.0, speed: 1.0 };

    this.animatedMaterials.forEach(material => {
      if (material.userData.baseEmissiveIntensity !== undefined) {
        material.userData.baseEmissiveIntensity *= stateMultipliers.emissive;
      }
      if (material.userData.baseOpacity !== undefined) {
        material.userData.baseOpacity *= stateMultipliers.opacity;
      }
    });

    // Update shader speeds
    this.shaderMaterials.forEach(shader => {
      if (shader.uniforms.speed) {
        shader.uniforms.speed.value = stateMultipliers.speed;
      }
    });
  }

  // Quality management
  setQuality(newQuality) {
    if (QUALITY_SETTINGS[newQuality]) {
      this.options.quality = newQuality;
      this.quality = QUALITY_SETTINGS[newQuality];
      
      this.adjustQualitySettings();
      this.updateQualityBasedFeatures();
      
      console.log(`🎨 Portal Materials quality updated: ${newQuality}`);
    }
  }

  updateQualityBasedFeatures() {
    const useAdvancedFeatures = this.quality.effects?.particleEffects !== 'minimal';
    
    // Enable/disable advanced shader materials
    this.shaderMaterials.forEach(shader => {
      shader.visible = useAdvancedFeatures;
    });
    
    // Adjust texture filtering
    this.textures.forEach(texture => {
      if (this.enableAdvancedShaders) {
        texture.minFilter = THREE.LinearMipMapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
      } else {
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
      }
    });
  }

  // Material access methods
  getMaterial(name) {
    return this.materials.get(name);
  }

  getShaderMaterial(name) {
    return this.shaderMaterials.get(name);
  }

  getTexture(name) {
    return this.textures.get(name);
  }

  getAllMaterials() {
    const allMaterials = new Map();
    this.materials.forEach((material, key) => allMaterials.set(key, material));
    this.shaderMaterials.forEach((material, key) => allMaterials.set(key, material));
    return allMaterials;
  }

  // Cleanup
  dispose() {
    console.log('🧹 Disposing Portal Materials...');
    
    // Dispose textures
    this.textures.forEach(texture => texture.dispose());
    this.textures.clear();
    
    // Dispose materials
    this.materials.forEach(material => {
      if (material.map) material.map.dispose();
      if (material.normalMap) material.normalMap.dispose();
      if (material.roughnessMap) material.roughnessMap.dispose();
      if (material.aoMap) material.aoMap.dispose();
      material.dispose();
    });
    this.materials.clear();
    
    // Dispose shader materials
    this.shaderMaterials.forEach(shader => shader.dispose());
    this.shaderMaterials.clear();
    
    this.animatedMaterials.length = 0;
  }

  // Getters
  get materialCount() {
    return this.materials.size + this.shaderMaterials.size;
  }

  get textureCount() {
    return this.textures.size;
  }

  get hasAnimatedMaterials() {
    return this.animatedMaterials.length > 0;
  }
}

export default PortalMaterials;