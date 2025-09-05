/**
 * Portal Iris Geometry - Ancient Stone Portal with Mystical Details
 * THE37thMOVE Cosmic Portal Project
 * 
 * Creates the iconic stone iris portal with intricate carved details,
 * Fibonacci spiral patterns, and mystical energy channels.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { QUALITY_SETTINGS } from '../config/quality-settings.js';

export class PortalIris {
  constructor(options = {}) {
    this.options = {
      radius: options.radius || 4,
      thickness: options.thickness || 0.3,
      segments: options.segments || 64,
      quality: options.quality || 'high',
      enableCarving: options.enableCarving !== false,
      enableRunes: options.enableRunes !== false,
      enableEnergyChannels: options.enableEnergyChannels !== false,
      ...options
    };

    this.quality = QUALITY_SETTINGS[this.options.quality];
    this.group = new THREE.Group();
    this.group.name = 'PortalIris';

    // Geometry cache for performance
    this.geometries = new Map();
    this.materials = new Map();
    this.meshes = [];

    // Animation properties
    this.time = 0;
    this.energyPulse = 0;
    this.runeGlowIntensity = 0.3;

    // Level of detail meshes
    this.lodMeshes = [];
    this.currentLOD = 0;

    this.init();
  }

  init() {
    this.createGeometry();
    this.createMaterials();
    this.createMeshes();
    this.setupLOD();
    
    console.log(`🌌 Portal Iris created (Quality: ${this.options.quality})`);
  }

  createGeometry() {
    const segments = Math.max(16, this.quality.geometry?.ringSegments || this.options.segments);
    const radius = this.options.radius;
    const thickness = this.options.thickness;

    // Main iris ring geometry
    const ringGeometry = new THREE.RingGeometry(
      radius - thickness,
      radius + thickness,
      segments,
      8
    );

    // Add intricate carved details through vertex displacement
    this.addFibonacciSpirals(ringGeometry, segments);
    this.addRuneCarving(ringGeometry, segments);
    this.addEnergyChannels(ringGeometry, segments);

    // Compute normals for proper lighting
    ringGeometry.computeVertexNormals();
    ringGeometry.computeBoundingSphere();

    this.geometries.set('main', ringGeometry);

    // Create LOD variations
    this.createLODGeometries(radius, thickness, segments);
  }

  addFibonacciSpirals(geometry, segments) {
    if (!this.options.enableCarving) return;

    const positions = geometry.attributes.position;
    const vertices = positions.array;
    const normals = [];

    // Golden ratio for Fibonacci spirals
    const phi = (1 + Math.sqrt(5)) / 2;
    const spiralTurns = 8;

    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i];
      const y = vertices[i + 1];
      const z = vertices[i + 2];

      // Convert to polar coordinates
      const radius = Math.sqrt(x * x + y * y);
      const angle = Math.atan2(y, x);

      // Create Fibonacci spiral pattern
      const spiralAngle = angle * spiralTurns;
      const spiralRadius = radius * phi;
      const spiralDepth = Math.sin(spiralAngle) * Math.cos(spiralRadius) * 0.05;

      // Apply displacement for carved effect
      vertices[i + 2] = z + spiralDepth;

      // Store normal for lighting
      normals.push(0, 0, 1 + spiralDepth * 2);
    }

    // Update geometry
    positions.needsUpdate = true;
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  }

  addRuneCarving(geometry, segments) {
    if (!this.options.enableRunes) return;

    const positions = geometry.attributes.position;
    const vertices = positions.array;
    const runeIntensity = new Float32Array(vertices.length / 3);

    // Norse-inspired rune positions around circumference
    const runeCount = Math.min(12, Math.floor(segments / 4));
    const runePositions = [];

    for (let i = 0; i < runeCount; i++) {
      const angle = (i / runeCount) * Math.PI * 2;
      runePositions.push({
        angle,
        intensity: 0.8 + Math.random() * 0.4,
        type: Math.floor(Math.random() * 4) // Different rune types
      });
    }

    // Apply rune effects to vertices
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i];
      const y = vertices[i + 1];
      
      const vertexAngle = Math.atan2(y, x);
      const vertexRadius = Math.sqrt(x * x + y * y);
      
      let runeEffect = 0;

      runePositions.forEach(rune => {
        const angleDiff = Math.abs(vertexAngle - rune.angle);
        const normalizedAngleDiff = Math.min(angleDiff, Math.PI * 2 - angleDiff);
        
        if (normalizedAngleDiff < 0.3) { // Rune influence radius
          const distance = normalizedAngleDiff / 0.3;
          const effect = (1 - distance) * rune.intensity * 0.03;
          runeEffect += effect;
        }
      });

      runeIntensity[i / 3] = runeEffect;
      vertices[i + 2] += runeEffect * -1; // Carve inward
    }

    // Add rune intensity as custom attribute for materials
    geometry.setAttribute('runeIntensity', new THREE.BufferAttribute(runeIntensity, 1));
    positions.needsUpdate = true;
  }

  addEnergyChannels(geometry, segments) {
    if (!this.options.enableEnergyChannels) return;

    const positions = geometry.attributes.position;
    const vertices = positions.array;
    const energyFlow = new Float32Array(vertices.length / 3);

    // Create branching energy channels
    const channelCount = 6;
    const channels = [];

    for (let i = 0; i < channelCount; i++) {
      const baseAngle = (i / channelCount) * Math.PI * 2;
      const channel = {
        baseAngle,
        branches: [],
        intensity: 0.5 + Math.random() * 0.5
      };

      // Create branches for each main channel
      for (let j = 0; j < 3; j++) {
        channel.branches.push({
          angle: baseAngle + (Math.random() - 0.5) * 0.8,
          length: 0.3 + Math.random() * 0.4,
          width: 0.02 + Math.random() * 0.03
        });
      }

      channels.push(channel);
    }

    // Apply energy channel effects
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i];
      const y = vertices[i + 1];
      
      const vertexAngle = Math.atan2(y, x);
      const vertexRadius = Math.sqrt(x * x + y * y);
      const normalizedRadius = (vertexRadius - (this.options.radius - this.options.thickness)) / 
                              (this.options.thickness * 2);
      
      let channelEffect = 0;

      channels.forEach(channel => {
        channel.branches.forEach(branch => {
          const angleDiff = Math.abs(vertexAngle - branch.angle);
          const normalizedAngleDiff = Math.min(angleDiff, Math.PI * 2 - angleDiff);
          
          if (normalizedAngleDiff < branch.width && normalizedRadius < branch.length) {
            const intensity = (1 - normalizedAngleDiff / branch.width) * 
                            (1 - normalizedRadius / branch.length) * 
                            channel.intensity;
            channelEffect = Math.max(channelEffect, intensity);
          }
        });
      });

      energyFlow[i / 3] = channelEffect;
      
      // Slight elevation for energy channels
      if (channelEffect > 0.1) {
        vertices[i + 2] += channelEffect * 0.02;
      }
    }

    geometry.setAttribute('energyFlow', new THREE.BufferAttribute(energyFlow, 1));
    positions.needsUpdate = true;
  }

  createLODGeometries(radius, thickness, baseSegments) {
    // High detail (close view)
    const highDetailGeometry = this.geometries.get('main');
    this.geometries.set('lod0', highDetailGeometry);

    // Medium detail
    const mediumSegments = Math.max(24, Math.floor(baseSegments * 0.6));
    const mediumGeometry = new THREE.RingGeometry(
      radius - thickness,
      radius + thickness,
      mediumSegments,
      4
    );
    
    if (this.options.enableCarving) {
      this.addFibonacciSpirals(mediumGeometry, mediumSegments);
    }
    
    mediumGeometry.computeVertexNormals();
    this.geometries.set('lod1', mediumGeometry);

    // Low detail (distant view)
    const lowSegments = Math.max(12, Math.floor(baseSegments * 0.3));
    const lowGeometry = new THREE.RingGeometry(
      radius - thickness,
      radius + thickness,
      lowSegments,
      2
    );
    
    lowGeometry.computeVertexNormals();
    this.geometries.set('lod2', lowGeometry);
  }

  createMaterials() {
    const textureResolution = this.quality.materials?.textureResolution || 1024;

    // Ancient stone base material
    const stoneMaterial = new THREE.MeshStandardMaterial({
      color: 0x4a4a4a,
      roughness: 0.8,
      metalness: 0.1,
      name: 'PortalStone'
    });

    // Add procedural stone texture if quality allows
    if (this.quality.materials?.normalMaps) {
      stoneMaterial.normalMap = this.createStoneNormalMap(textureResolution);
      stoneMaterial.normalScale = new THREE.Vector2(1.5, 1.5);
    }

    // Energy channel glow material
    const energyMaterial = new THREE.MeshStandardMaterial({
      color: 0x4ecdc4, // Cyan mystical glow
      emissive: 0x2a7a77,
      emissiveIntensity: 0.3,
      roughness: 0.3,
      metalness: 0.2,
      transparent: true,
      opacity: 0.8,
      name: 'EnergyChannels'
    });

    // Rune glow material
    const runeMaterial = new THREE.MeshStandardMaterial({
      color: 0xffa500, // Orange cosmic energy
      emissive: 0xff6b35,
      emissiveIntensity: 0.4,
      roughness: 0.2,
      metalness: 0.3,
      name: 'RuneGlow'
    });

    this.materials.set('stone', stoneMaterial);
    this.materials.set('energy', energyMaterial);
    this.materials.set('runes', runeMaterial);
  }

  createStoneNormalMap(resolution) {
    const canvas = document.createElement('canvas');
    canvas.width = resolution;
    canvas.height = resolution;
    const context = canvas.getContext('2d');

    // Create procedural stone normal map
    const imageData = context.createImageData(resolution, resolution);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % resolution;
      const y = Math.floor((i / 4) / resolution);
      
      // Noise-based stone texture
      const noise1 = Math.sin(x * 0.1) * Math.cos(y * 0.1) * 0.5 + 0.5;
      const noise2 = Math.sin(x * 0.05) * Math.cos(y * 0.08) * 0.3 + 0.3;
      const combined = (noise1 + noise2) * 0.5;
      
      const normalValue = Math.floor(combined * 255);
      
      data[i] = normalValue;     // R
      data[i + 1] = normalValue; // G  
      data[i + 2] = 255;         // B (Z component)
      data[i + 3] = 255;         // A
    }

    context.putImageData(imageData, 0, 0);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    texture.needsUpdate = true;
    
    return texture;
  }

  createMeshes() {
    const geometry = this.geometries.get('main');
    const stoneMaterial = this.materials.get('stone');

    // Main stone iris mesh
    const irisMesh = new THREE.Mesh(geometry, stoneMaterial);
    irisMesh.name = 'IrisMain';
    irisMesh.castShadow = this.quality.shadows;
    irisMesh.receiveShadow = this.quality.shadows;

    this.meshes.push(irisMesh);
    this.group.add(irisMesh);

    // Create central void with subtle particle effect placeholder
    if (this.quality.effects?.particleEffects !== 'minimal') {
      this.createCentralVoid();
    }
  }

  createCentralVoid() {
    const voidRadius = this.options.radius - this.options.thickness - 0.1;
    const voidGeometry = new THREE.CircleGeometry(voidRadius, 32);
    
    const voidMaterial = new THREE.MeshBasicMaterial({
      color: 0x0a0a1a,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    });

    const voidMesh = new THREE.Mesh(voidGeometry, voidMaterial);
    voidMesh.name = 'CentralVoid';
    voidMesh.position.z = -0.01; // Slightly behind iris

    this.meshes.push(voidMesh);
    this.group.add(voidMesh);
  }

  setupLOD() {
    // Create LOD system for performance
    const lod = new THREE.LOD();
    
    // High detail (0-10 units)
    const highDetailMesh = new THREE.Mesh(
      this.geometries.get('lod0'),
      this.materials.get('stone')
    );
    lod.addLevel(highDetailMesh, 0);

    // Medium detail (10-25 units)
    if (this.geometries.has('lod1')) {
      const mediumDetailMesh = new THREE.Mesh(
        this.geometries.get('lod1'),
        this.materials.get('stone')
      );
      lod.addLevel(mediumDetailMesh, 10);
    }

    // Low detail (25+ units)
    if (this.geometries.has('lod2')) {
      const lowDetailMesh = new THREE.Mesh(
        this.geometries.get('lod2'),
        this.materials.get('stone')
      );
      lod.addLevel(lowDetailMesh, 25);
    }

    lod.name = 'PortalIrisLOD';
    this.lodMeshes.push(lod);
    
    // Replace main mesh with LOD if performance optimization is enabled
    if (this.options.enableLOD !== false) {
      this.group.remove(this.meshes[0]);
      this.group.add(lod);
    }
  }

  // Animation methods
  update(deltaTime, elapsedTime) {
    this.time += deltaTime;
    
    // Update energy pulse
    this.energyPulse = Math.sin(this.time * 2) * 0.5 + 0.5;
    
    // Update rune glow intensity
    this.runeGlowIntensity = 0.3 + Math.sin(this.time * 1.5) * 0.2;
    
    // Update energy material properties
    const energyMaterial = this.materials.get('energy');
    if (energyMaterial) {
      energyMaterial.emissiveIntensity = 0.3 + this.energyPulse * 0.4;
    }

    // Update rune material properties
    const runeMaterial = this.materials.get('runes');
    if (runeMaterial) {
      runeMaterial.emissiveIntensity = this.runeGlowIntensity;
    }
  }

  // State management
  setActivationState(state) {
    // state can be 'dormant', 'charging', 'active'
    const intensity = {
      dormant: 0.2,
      charging: 0.6,
      active: 1.0
    }[state] || 0.2;

    this.materials.forEach(material => {
      if (material.emissive) {
        material.emissiveIntensity = material.userData.baseIntensity * intensity;
      }
    });
  }

  // Quality management
  setQuality(newQuality) {
    if (QUALITY_SETTINGS[newQuality]) {
      this.options.quality = newQuality;
      this.quality = QUALITY_SETTINGS[newQuality];
      
      // Update LOD distances based on quality
      this.updateLODDistances();
      
      console.log(`🌌 Portal Iris quality updated: ${newQuality}`);
    }
  }

  updateLODDistances() {
    if (this.lodMeshes.length > 0) {
      const lod = this.lodMeshes[0];
      const multiplier = {
        low: 0.5,
        medium: 0.75,
        high: 1.0,
        ultra: 1.5
      }[this.options.quality] || 1.0;

      // Adjust LOD distances based on quality
      lod.levels[1].distance = 10 * multiplier;
      if (lod.levels[2]) {
        lod.levels[2].distance = 25 * multiplier;
      }
    }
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

  // Cleanup
  dispose() {
    console.log('🧹 Disposing Portal Iris...');
    
    // Dispose geometries
    this.geometries.forEach(geometry => geometry.dispose());
    this.geometries.clear();
    
    // Dispose materials
    this.materials.forEach(material => {
      if (material.map) material.map.dispose();
      if (material.normalMap) material.normalMap.dispose();
      material.dispose();
    });
    this.materials.clear();
    
    // Remove from parent
    if (this.group.parent) {
      this.group.parent.remove(this.group);
    }
    
    this.meshes.length = 0;
    this.lodMeshes.length = 0;
  }

  // Getters
  get mesh() {
    return this.group;
  }

  get radius() {
    return this.options.radius;
  }

  get isAnimating() {
    return true; // Always animating for mystical effect
  }
}

export default PortalIris;