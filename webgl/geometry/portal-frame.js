/**
 * Portal Frame - Ancient Stone Archway Structure
 * THE37thMOVE Cosmic Portal Project
 * 
 * Creates the massive stone archway surrounding the iris with weathered columns,
 * mystical engravings, cosmic symbol inlays, and structural supports.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { QUALITY_SETTINGS } from '../config/quality-settings.js';

export class PortalFrame {
  constructor(options = {}) {
    this.options = {
      portalRadius: options.portalRadius || 4,
      frameWidth: options.frameWidth || 2.5,
      frameHeight: options.frameHeight || 12,
      frameDepth: options.frameDepth || 1.2,
      columnCount: options.columnCount || 8,
      quality: options.quality || 'high',
      enableEngravings: options.enableEngravings !== false,
      enableSymbols: options.enableSymbols !== false,
      enableWeathering: options.enableWeathering !== false,
      enableGlow: options.enableGlow !== false,
      symbolGlowColor: options.symbolGlowColor || 0x4ecdc4,
      stoneColor: options.stoneColor || 0x3a3a3a,
      ...options
    };

    this.quality = QUALITY_SETTINGS[this.options.quality];
    this.group = new THREE.Group();
    this.group.name = 'PortalFrame';

    // Animation properties
    this.time = 0;
    this.symbolPulse = 0;
    this.weatheringIntensity = 0.7;

    // Component arrays
    this.columns = [];
    this.archSegments = [];
    this.symbols = [];
    this.engravingDetails = [];

    // Geometry and material caches
    this.geometries = new Map();
    this.materials = new Map();

    // Quality-based adjustments
    this.adjustQualitySettings();

    this.init();
  }

  adjustQualitySettings() {
    const qualityConfig = this.quality;
    
    // Adjust polygon count based on quality
    this.detailLevel = {
      low: 1,
      medium: 2,
      high: 3,
      ultra: 4
    }[this.options.quality] || 2;

    // Adjust texture resolution
    this.textureResolution = qualityConfig.materials?.textureResolution || 1024;
    
    // Enable/disable features based on quality
    this.enableHighDetailFeatures = qualityConfig.materials?.normalMaps !== false;
    this.enableAdvancedWeathering = qualityConfig.effects?.particleEffects !== 'minimal';

    console.log(`🏛️ Portal Frame quality: ${this.options.quality}, Detail level: ${this.detailLevel}`);
  }

  init() {
    this.createGeometries();
    this.createMaterials();
    this.createFrameStructure();
    this.createCosmicSymbols();
    this.createMysticalEngravings();
    
    console.log(`🏛️ Portal Frame created (Quality: ${this.options.quality})`);
  }

  createGeometries() {
    this.createColumnGeometry();
    this.createArchGeometry();
    this.createSymbolGeometry();
    this.createEngravingGeometry();
  }

  createColumnGeometry() {
    // Main column geometry with octagonal cross-section for ancient feel
    const columnRadius = this.options.frameWidth * 0.4;
    const columnHeight = this.options.frameHeight;
    const segments = Math.max(8, this.detailLevel * 4);

    const columnGeometry = new THREE.CylinderGeometry(
      columnRadius * 0.9, // top radius (tapered)
      columnRadius, // bottom radius
      columnHeight,
      segments,
      this.detailLevel * 2
    );

    // Add column details
    this.addColumnFluting(columnGeometry, segments);
    this.addColumnCapitals(columnGeometry, columnRadius, segments);
    
    columnGeometry.computeVertexNormals();
    this.geometries.set('column', columnGeometry);

    // Column base geometry
    const baseGeometry = new THREE.CylinderGeometry(
      columnRadius * 1.3,
      columnRadius * 1.5,
      columnHeight * 0.1,
      segments,
      1
    );
    
    this.geometries.set('columnBase', baseGeometry);
  }

  addColumnFluting(geometry, segments) {
    if (!this.options.enableEngravings) return;

    const positions = geometry.attributes.position;
    const vertices = positions.array;
    
    const flutingCount = Math.floor(segments / 2);
    
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i];
      const y = vertices[i + 1];
      const z = vertices[i + 2];
      
      const angle = Math.atan2(z, x);
      const radius = Math.sqrt(x * x + z * z);
      
      // Create vertical fluting
      const flutingAngle = angle * flutingCount;
      const flutingDepth = Math.sin(flutingAngle) * 0.05 * radius;
      
      // Apply fluting displacement
      const normalizedRadius = radius - flutingDepth;
      vertices[i] = Math.cos(angle) * normalizedRadius; // x
      vertices[i + 2] = Math.sin(angle) * normalizedRadius; // z
    }
    
    positions.needsUpdate = true;
  }

  addColumnCapitals(geometry, radius, segments) {
    // Add decorative capitals at the top of columns
    const capitalGeometry = new THREE.CylinderGeometry(
      radius * 1.4,
      radius * 0.9,
      radius * 0.3,
      segments,
      1
    );
    
    // Position capital at top
    capitalGeometry.translate(0, this.options.frameHeight * 0.4, 0);
    
    // Merge with main column
    const mergedGeometry = geometry.clone();
    // Note: In production, you'd use BufferGeometryUtils.mergeGeometries
    // For now, we'll handle this in the creation phase
    
    this.geometries.set('columnCapital', capitalGeometry);
  }

  createArchGeometry() {
    const archRadius = this.options.portalRadius + this.options.frameWidth;
    const archThickness = this.options.frameDepth;
    const segments = Math.max(16, this.detailLevel * 8);

    // Create main arch using torus segments
    const archGeometry = new THREE.TorusGeometry(
      archRadius,
      archThickness * 0.3,
      this.detailLevel * 4,
      segments,
      Math.PI // Half torus for arch
    );

    // Add arch decorations
    this.addArchKeystone(archGeometry, archRadius);
    this.addArchMoldings(archGeometry, archRadius, archThickness);
    
    archGeometry.computeVertexNormals();
    this.geometries.set('arch', archGeometry);
  }

  addArchKeystone(geometry, radius) {
    // Create keystone at the top of the arch
    const keystoneGeometry = new THREE.BoxGeometry(
      this.options.frameDepth * 1.2,
      this.options.frameDepth * 0.8,
      this.options.frameDepth * 0.6
    );
    
    keystoneGeometry.translate(0, radius, 0);
    this.geometries.set('keystone', keystoneGeometry);
  }

  addArchMoldings(geometry, radius, thickness) {
    // Add decorative moldings along the arch
    const positions = geometry.attributes.position;
    const vertices = positions.array;
    const moldings = new Float32Array(vertices.length / 3);
    
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i];
      const y = vertices[i + 1];
      const angle = Math.atan2(y, x);
      
      // Create molding pattern
      const moldingPattern = Math.sin(angle * 12) * 0.02;
      moldings[i / 3] = moldingPattern;
    }
    
    geometry.setAttribute('molding', new THREE.BufferAttribute(moldings, 1));
  }

  createSymbolGeometry() {
    if (!this.options.enableSymbols) return;

    // Create various cosmic symbol geometries
    this.createRuneSymbols();
    this.createAstronomicalSymbols();
    this.createMysticalGlyphs();
  }

  createRuneSymbols() {
    // Create runic symbols for ancient mysticism
    const runeShapes = this.generateRuneShapes();
    
    runeShapes.forEach((shape, index) => {
      const runeGeometry = new THREE.ExtrudeGeometry(shape, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.005,
        bevelSegments: 2
      });
      
      this.geometries.set(`rune${index}`, runeGeometry);
    });
  }

  generateRuneShapes() {
    // Generate Nordic-inspired rune shapes
    const shapes = [];
    
    // Simple geometric runes
    const runePatterns = [
      // Algiz (protection) - Y shape
      { points: [[0, -0.2], [0, 0.2], [-0.1, 0.1], [0, 0.2], [0.1, 0.1]] },
      // Tiwaz (victory) - Arrow up
      { points: [[-0.1, -0.2], [0, 0.2], [0.1, -0.2], [0, 0.2], [0, -0.2]] },
      // Berkana (growth) - B shape
      { points: [[-0.1, -0.2], [-0.1, 0.2], [0.05, 0.1], [-0.1, 0], [0.05, -0.1], [-0.1, -0.2]] },
      // Gebo (gift) - X shape
      { points: [[-0.1, -0.1], [0.1, 0.1], [0, 0], [-0.1, 0.1], [0.1, -0.1]] }
    ];
    
    runePatterns.forEach(pattern => {
      const shape = new THREE.Shape();
      pattern.points.forEach((point, index) => {
        if (index === 0) {
          shape.moveTo(point[0], point[1]);
        } else {
          shape.lineTo(point[0], point[1]);
        }
      });
      shapes.push(shape);
    });
    
    return shapes;
  }

  createAstronomicalSymbols() {
    // Planetary and cosmic symbols
    const symbolRadius = 0.08;
    
    // Sun symbol - circle with rays
    const sunGeometry = new THREE.RingGeometry(symbolRadius * 0.7, symbolRadius, 0, Math.PI * 2, 8);
    this.geometries.set('symbolSun', sunGeometry);
    
    // Moon symbol - crescent
    const moonGeometry = new THREE.RingGeometry(symbolRadius * 0.5, symbolRadius, 0, Math.PI * 1.5);
    this.geometries.set('symbolMoon', moonGeometry);
    
    // Star symbol - five-pointed
    const starGeometry = this.createStarGeometry(symbolRadius, 5);
    this.geometries.set('symbolStar', starGeometry);
  }

  createStarGeometry(radius, points) {
    const shape = new THREE.Shape();
    const outerRadius = radius;
    const innerRadius = radius * 0.5;
    
    for (let i = 0; i <= points * 2; i++) {
      const angle = (i / (points * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? outerRadius : innerRadius;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      
      if (i === 0) {
        shape.moveTo(x, y);
      } else {
        shape.lineTo(x, y);
      }
    }
    
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.02,
      bevelEnabled: false
    });
  }

  createMysticalGlyphs() {
    // Abstract mystical symbols
    const glyphSize = 0.06;
    
    // Spiral glyph
    const spiralShape = new THREE.Shape();
    for (let i = 0; i <= 100; i++) {
      const t = i / 100;
      const angle = t * Math.PI * 4;
      const r = t * glyphSize;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      
      if (i === 0) {
        spiralShape.moveTo(x, y);
      } else {
        spiralShape.lineTo(x, y);
      }
    }
    
    const spiralGeometry = new THREE.ExtrudeGeometry(spiralShape, {
      depth: 0.01,
      bevelEnabled: false
    });
    
    this.geometries.set('glyphSpiral', spiralGeometry);
  }

  createEngravingGeometry() {
    if (!this.options.enableEngravings) return;

    // Create geometric patterns for engravings
    this.createGeometricPatterns();
    this.createFloralMotifs();
  }

  createGeometricPatterns() {
    // Celtic knot-inspired patterns
    const patternSize = 0.15;
    const knotGeometry = this.createKnotPattern(patternSize);
    this.geometries.set('knotPattern', knotGeometry);
  }

  createKnotPattern(size) {
    const shape = new THREE.Shape();
    
    // Simple interwoven pattern
    const segments = 8;
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const radius = size * (0.8 + Math.sin(angle * 4) * 0.2);
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      
      if (i === 0) {
        shape.moveTo(x, y);
      } else {
        shape.lineTo(x, y);
      }
    }
    
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 1
    });
  }

  createFloralMotifs() {
    // Stylized leaf and vine patterns
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.03, 0.06, 0, 0.12);
    leafShape.quadraticCurveTo(-0.03, 0.06, 0, 0);
    
    const leafGeometry = new THREE.ExtrudeGeometry(leafShape, {
      depth: 0.01,
      bevelEnabled: false
    });
    
    this.geometries.set('leafMotif', leafGeometry);
  }

  createMaterials() {
    this.createStoneMaterials();
    this.createSymbolMaterials();
    this.createEngravingMaterials();
  }

  createStoneMaterials() {
    // Main stone material
    const stoneMaterial = new THREE.MeshStandardMaterial({
      color: this.options.stoneColor,
      roughness: 0.9,
      metalness: 0.05,
      name: 'FrameStone'
    });

    // Add weathering effects if enabled
    if (this.options.enableWeathering && this.enableHighDetailFeatures) {
      stoneMaterial.normalMap = this.createWeatheredStoneNormalMap();
      stoneMaterial.roughnessMap = this.createWeatheringRoughnessMap();
    }

    this.materials.set('stone', stoneMaterial);

    // Weathered stone variant for older sections
    const weatheredStoneMaterial = stoneMaterial.clone();
    weatheredStoneMaterial.color.multiplyScalar(0.8);
    weatheredStoneMaterial.roughness = 0.95;
    this.materials.set('weatheredStone', weatheredStoneMaterial);
  }

  createWeatheredStoneNormalMap() {
    const canvas = document.createElement('canvas');
    const size = this.textureResolution;
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d');

    const imageData = context.createImageData(size, size);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % size;
      const y = Math.floor((i / 4) / size);
      
      // Multi-octave noise for realistic stone weathering
      const noise1 = Math.sin(x * 0.1) * Math.cos(y * 0.1);
      const noise2 = Math.sin(x * 0.05) * Math.cos(y * 0.08) * 0.5;
      const noise3 = Math.sin(x * 0.2) * Math.cos(y * 0.15) * 0.25;
      
      const combined = (noise1 + noise2 + noise3) * 0.4 + 0.6;
      const normalValue = Math.floor(combined * 255);
      
      data[i] = normalValue;     // R
      data[i + 1] = normalValue; // G
      data[i + 2] = 255;         // B (Z up)
      data[i + 3] = 255;         // A
    }

    context.putImageData(imageData, 0, 0);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    
    return texture;
  }

  createWeatheringRoughnessMap() {
    const canvas = document.createElement('canvas');
    const size = Math.floor(this.textureResolution / 2);
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d');

    // Create roughness variation for weathering
    const gradient = context.createRadialGradient(
      size/2, size/2, 0,
      size/2, size/2, size/2
    );
    gradient.addColorStop(0, '#808080'); // Less rough in center
    gradient.addColorStop(1, '#ffffff'); // More rough at edges

    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    
    return texture;
  }

  createSymbolMaterials() {
    if (!this.options.enableSymbols) return;

    // Glowing symbol material
    const symbolMaterial = new THREE.MeshStandardMaterial({
      color: this.options.symbolGlowColor,
      emissive: this.options.symbolGlowColor,
      emissiveIntensity: 0.3,
      roughness: 0.2,
      metalness: 0.8,
      transparent: this.options.enableGlow,
      opacity: this.options.enableGlow ? 0.9 : 1.0
    });

    symbolMaterial.userData.baseEmissiveIntensity = 0.3;
    this.materials.set('symbol', symbolMaterial);

    // Dimmed symbol variant
    const dimSymbolMaterial = symbolMaterial.clone();
    dimSymbolMaterial.emissiveIntensity = 0.1;
    this.materials.set('symbolDim', dimSymbolMaterial);
  }

  createEngravingMaterials() {
    if (!this.options.enableEngravings) return;

    // Carved engraving material
    const engravingMaterial = new THREE.MeshStandardMaterial({
      color: this.options.stoneColor,
      roughness: 0.7,
      metalness: 0.1,
      transparent: true,
      opacity: 0.8
    });

    this.materials.set('engraving', engravingMaterial);
  }

  createFrameStructure() {
    this.createColumns();
    this.createArch();
    this.createSupports();
    this.createFoundation();
  }

  createColumns() {
    const columnGeometry = this.geometries.get('column');
    const baseGeometry = this.geometries.get('columnBase');
    const capitalGeometry = this.geometries.get('columnCapital');
    const stoneMaterial = this.materials.get('stone');

    const angleStep = (Math.PI * 2) / this.options.columnCount;
    const columnRadius = this.options.portalRadius + this.options.frameWidth * 1.5;

    for (let i = 0; i < this.options.columnCount; i++) {
      const angle = i * angleStep;
      const x = Math.cos(angle) * columnRadius;
      const z = Math.sin(angle) * columnRadius;

      // Main column
      const column = new THREE.Mesh(columnGeometry, stoneMaterial);
      column.position.set(x, this.options.frameHeight * 0.5, z);
      column.lookAt(0, column.position.y, 0); // Face inward
      column.name = `Column${i}`;

      if (this.quality.shadows) {
        column.castShadow = true;
        column.receiveShadow = true;
      }

      // Column base
      const base = new THREE.Mesh(baseGeometry, stoneMaterial);
      base.position.set(x, 0, z);
      base.name = `ColumnBase${i}`;

      // Column capital
      if (capitalGeometry) {
        const capital = new THREE.Mesh(capitalGeometry, stoneMaterial);
        capital.position.copy(column.position);
        capital.position.y += this.options.frameHeight * 0.35;
        capital.name = `ColumnCapital${i}`;
        
        this.group.add(capital);
      }

      this.columns.push({ column, base, angle, position: { x, z } });
      this.group.add(column);
      this.group.add(base);
    }
  }

  createArch() {
    const archGeometry = this.geometries.get('arch');
    const keystoneGeometry = this.geometries.get('keystone');
    const stoneMaterial = this.materials.get('stone');

    // Main arch
    const arch = new THREE.Mesh(archGeometry, stoneMaterial);
    arch.position.y = this.options.frameHeight * 0.7;
    arch.rotation.x = Math.PI; // Flip to create proper arch
    arch.name = 'MainArch';

    if (this.quality.shadows) {
      arch.castShadow = true;
      arch.receiveShadow = true;
    }

    this.archSegments.push(arch);
    this.group.add(arch);

    // Keystone
    if (keystoneGeometry) {
      const keystone = new THREE.Mesh(keystoneGeometry, stoneMaterial);
      keystone.position.y = arch.position.y;
      keystone.name = 'Keystone';
      
      this.group.add(keystone);
    }
  }

  createSupports() {
    // Add structural supports between columns
    const supportGeometry = new THREE.BoxGeometry(
      this.options.frameDepth * 0.3,
      this.options.frameDepth * 0.2,
      this.options.frameWidth * 0.8
    );
    const stoneMaterial = this.materials.get('weatheredStone');

    for (let i = 0; i < this.columns.length; i++) {
      const currentColumn = this.columns[i];
      const nextColumn = this.columns[(i + 1) % this.columns.length];
      
      // Calculate support position between columns
      const midX = (currentColumn.position.x + nextColumn.position.x) / 2;
      const midZ = (currentColumn.position.z + nextColumn.position.z) / 2;
      
      const support = new THREE.Mesh(supportGeometry, stoneMaterial);
      support.position.set(midX, this.options.frameHeight * 0.3, midZ);
      
      // Orient support between columns
      const angle = Math.atan2(nextColumn.position.z - currentColumn.position.z,
                               nextColumn.position.x - currentColumn.position.x);
      support.rotation.y = angle;
      
      support.name = `Support${i}`;
      
      if (this.quality.shadows) {
        support.castShadow = true;
        support.receiveShadow = true;
      }
      
      this.group.add(support);
    }
  }

  createFoundation() {
    // Create a stone platform foundation
    const foundationRadius = this.options.portalRadius + this.options.frameWidth * 2;
    const foundationGeometry = new THREE.CylinderGeometry(
      foundationRadius,
      foundationRadius * 1.1,
      this.options.frameDepth * 0.5,
      32,
      1
    );
    
    const stoneMaterial = this.materials.get('weatheredStone');
    const foundation = new THREE.Mesh(foundationGeometry, stoneMaterial);
    foundation.position.y = -this.options.frameDepth * 0.25;
    foundation.name = 'Foundation';
    
    if (this.quality.shadows) {
      foundation.receiveShadow = true;
    }
    
    this.group.add(foundation);
  }

  createCosmicSymbols() {
    if (!this.options.enableSymbols) return;

    const symbolMaterial = this.materials.get('symbol');
    const symbolGeometries = [
      'symbolSun', 'symbolMoon', 'symbolStar',
      'rune0', 'rune1', 'rune2', 'rune3',
      'glyphSpiral'
    ];

    // Place symbols on columns and arch
    this.columns.forEach((column, index) => {
      if (index % 2 === 0) { // Every other column gets symbols
        const symbolIndex = index % symbolGeometries.length;
        const geometryKey = symbolGeometries[symbolIndex];
        const geometry = this.geometries.get(geometryKey);
        
        if (geometry) {
          const symbol = new THREE.Mesh(geometry, symbolMaterial);
          
          // Position symbol on column face
          const offsetDistance = this.options.frameWidth * 0.6;
          const x = column.position.x * (1 + offsetDistance / (this.options.portalRadius + this.options.frameWidth * 1.5));
          const z = column.position.z * (1 + offsetDistance / (this.options.portalRadius + this.options.frameWidth * 1.5));
          
          symbol.position.set(x, this.options.frameHeight * 0.6, z);
          symbol.lookAt(0, symbol.position.y, 0); // Face inward
          symbol.name = `Symbol${index}`;
          
          this.symbols.push(symbol);
          this.group.add(symbol);
        }
      }
    });
  }

  createMysticalEngravings() {
    if (!this.options.enableEngravings) return;

    const engravingMaterial = this.materials.get('engraving');
    const patternGeometry = this.geometries.get('knotPattern');
    const leafGeometry = this.geometries.get('leafMotif');

    // Add engraving patterns to arch and columns
    this.columns.forEach((column, index) => {
      if (patternGeometry && index % 3 === 1) { // Every third column
        const engraving = new THREE.Mesh(patternGeometry, engravingMaterial);
        
        const offsetDistance = this.options.frameWidth * 0.5;
        const x = column.position.x * (1 + offsetDistance / (this.options.portalRadius + this.options.frameWidth * 1.5));
        const z = column.position.z * (1 + offsetDistance / (this.options.portalRadius + this.options.frameWidth * 1.5));
        
        engraving.position.set(x, this.options.frameHeight * 0.4, z);
        engraving.lookAt(0, engraving.position.y, 0);
        engraving.name = `Engraving${index}`;
        
        this.engravingDetails.push(engraving);
        this.group.add(engraving);
      }
    });
  }

  // Animation methods
  update(deltaTime, elapsedTime) {
    this.time = elapsedTime;
    
    if (this.options.enableSymbols) {
      this.updateSymbolGlow(deltaTime);
    }
    
    if (this.options.enableGlow) {
      this.updateProximityEffects();
    }
  }

  updateSymbolGlow(deltaTime) {
    this.symbolPulse = Math.sin(this.time * 0.8) * 0.5 + 0.5;
    
    const symbolMaterial = this.materials.get('symbol');
    if (symbolMaterial) {
      symbolMaterial.emissiveIntensity = 
        symbolMaterial.userData.baseEmissiveIntensity * (0.7 + this.symbolPulse * 0.3);
    }

    // Individual symbol variations
    this.symbols.forEach((symbol, index) => {
      const phase = (index / this.symbols.length) * Math.PI * 2;
      const individualPulse = Math.sin(this.time * 0.6 + phase) * 0.3 + 0.7;
      
      if (symbol.material.emissiveIntensity !== undefined) {
        symbol.material.emissiveIntensity = 
          symbolMaterial.userData.baseEmissiveIntensity * individualPulse;
      }
    });
  }

  updateProximityEffects() {
    // This would be enhanced with camera distance detection in a full implementation
    // For now, we'll just add subtle ambient animation
    const breathingEffect = Math.sin(this.time * 0.3) * 0.005 + 1.0;
    this.group.scale.setScalar(breathingEffect);
  }

  // Portal state management
  setActivationState(state) {
    const stateConfig = {
      dormant: {
        symbolIntensity: 0.2,
        stoneEmission: 0.0,
        glowRadius: 0.5
      },
      charging: {
        symbolIntensity: 0.7,
        stoneEmission: 0.1,
        glowRadius: 1.0
      },
      active: {
        symbolIntensity: 1.0,
        stoneEmission: 0.2,
        glowRadius: 1.5
      }
    }[state] || { symbolIntensity: 0.2, stoneEmission: 0.0, glowRadius: 0.5 };

    // Update symbol materials
    const symbolMaterial = this.materials.get('symbol');
    if (symbolMaterial) {
      symbolMaterial.userData.baseEmissiveIntensity = 0.3 * stateConfig.symbolIntensity;
    }

    // Update stone materials with subtle emission
    const stoneMaterial = this.materials.get('stone');
    if (stoneMaterial) {
      stoneMaterial.emissive.setHex(this.options.symbolGlowColor);
      stoneMaterial.emissiveIntensity = stateConfig.stoneEmission;
    }

    console.log(`🏛️ Portal Frame activation state: ${state}`);
  }

  // Quality management
  setQuality(newQuality) {
    if (QUALITY_SETTINGS[newQuality]) {
      this.options.quality = newQuality;
      this.quality = QUALITY_SETTINGS[newQuality];
      
      this.adjustQualitySettings();
      this.updateQualityBasedFeatures();
      
      console.log(`🏛️ Portal Frame quality updated: ${newQuality}`);
    }
  }

  updateQualityBasedFeatures() {
    // Show/hide detail elements based on quality
    const showDetails = this.quality.effects?.particleEffects !== 'minimal';
    
    this.symbols.forEach(symbol => {
      symbol.visible = showDetails && this.options.enableSymbols;
    });
    
    this.engravingDetails.forEach(engraving => {
      engraving.visible = showDetails && this.options.enableEngravings;
    });

    // Update material complexity
    const stoneMaterial = this.materials.get('stone');
    if (stoneMaterial) {
      stoneMaterial.normalMap = this.enableHighDetailFeatures ? 
        stoneMaterial.normalMap : null;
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

  getFrameRadius() {
    return this.options.portalRadius + this.options.frameWidth * 2;
  }

  getFrameHeight() {
    return this.options.frameHeight;
  }

  // Cleanup
  dispose() {
    console.log('🧹 Disposing Portal Frame...');
    
    // Dispose geometries
    this.geometries.forEach(geometry => geometry.dispose());
    this.geometries.clear();
    
    // Dispose materials and their textures
    this.materials.forEach(material => {
      if (material.map) material.map.dispose();
      if (material.normalMap) material.normalMap.dispose();
      if (material.roughnessMap) material.roughnessMap.dispose();
      material.dispose();
    });
    this.materials.clear();
    
    // Remove from parent
    if (this.group.parent) {
      this.group.parent.remove(this.group);
    }
    
    this.columns.length = 0;
    this.archSegments.length = 0;
    this.symbols.length = 0;
    this.engravingDetails.length = 0;
  }

  // Getters
  get mesh() {
    return this.group;
  }

  get isAnimating() {
    return this.options.enableSymbols || this.options.enableGlow;
  }
}

export default PortalFrame;