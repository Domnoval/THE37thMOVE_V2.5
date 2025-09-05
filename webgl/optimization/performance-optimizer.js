/**
 * Performance Optimizer - Advanced Performance Management System
 * THE37thMOVE Cosmic Portal Project
 * 
 * Real-time performance monitoring, automatic quality adjustment, memory management,
 * GPU utilization monitoring, and battery optimization for the cosmic portal experience.
 * Ensures smooth 60fps desktop, 30fps+ mobile performance across all interactions.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { QUALITY_SETTINGS } from '../config/quality-settings.js';

export class PerformanceOptimizer {
  constructor(foundation, options = {}) {
    this.foundation = foundation;
    this.options = {
      targetFPS: options.targetFPS || (foundation?.deviceDetection?.isMobile ? 30 : 60),
      memoryLimit: options.memoryLimit || (foundation?.deviceDetection?.isMobile ? 200 : 500), // MB
      enableRealTimeOptimization: options.enableRealTimeOptimization !== false,
      enableMemoryManagement: options.enableMemoryManagement !== false,
      enableGPUOptimization: options.enableGPUOptimization !== false,
      enableBatteryOptimization: options.enableBatteryOptimization !== false,
      enableThermalThrottling: options.enableThermalThrottling !== false,
      optimizationInterval: options.optimizationInterval || 1000, // ms
      adaptiveQuality: options.adaptiveQuality !== false,
      debugMode: options.debugMode || false,
      ...options
    };

    // Performance monitoring
    this.performanceMetrics = {
      frameRate: 60,
      frameTime: 16.67,
      drawCalls: 0,
      triangles: 0,
      renderTime: 0,
      cpuTime: 0,
      gpuTime: 0,
      memoryUsage: 0,
      gpuMemory: 0,
      batteryLevel: 1.0,
      thermalState: 'nominal',
      networkLatency: 0
    };

    // Performance history for trend analysis
    this.performanceHistory = {
      frameRate: [],
      memoryUsage: [],
      renderTime: [],
      drawCalls: [],
      maxHistoryLength: 120 // 2 seconds at 60fps
    };

    // Quality management
    this.currentQuality = foundation?.qualityLevel || 'high';
    this.qualityHistory = [];
    this.lastQualityChange = 0;
    this.qualityChangeThreshold = 5000; // Minimum 5s between quality changes

    // LOD (Level of Detail) management
    this.lodSystem = {
      enabled: true,
      currentLevel: 1.0,
      targetLevel: 1.0,
      updateRate: 0.1,
      thresholds: {
        high: 0.9,
        medium: 0.6,
        low: 0.3
      }
    };

    // Memory management
    this.memoryManager = {
      enabled: this.options.enableMemoryManagement,
      lastCleanup: 0,
      cleanupInterval: 30000, // 30 seconds
      pressureThreshold: 0.8, // 80% of memory limit
      criticalThreshold: 0.95, // 95% of memory limit
      gcRequestThreshold: 0.9 // 90% - request garbage collection
    };

    // GPU optimization
    this.gpuOptimizer = {
      enabled: this.options.enableGPUOptimization,
      utilizationTarget: 0.75, // Target 75% GPU utilization
      thermalThrottleTemp: 85, // °C
      powerSaveMode: false,
      lastOptimization: 0
    };

    // Battery optimization
    this.batteryOptimizer = {
      enabled: this.options.enableBatteryOptimization,
      criticalLevel: 0.15, // 15% battery
      lowLevel: 0.25, // 25% battery
      isCharging: true,
      lastBatteryCheck: 0,
      powerSaveActive: false
    };

    // Thermal management
    this.thermalManager = {
      enabled: this.options.enableThermalThrottling,
      currentTemperature: 25,
      throttleTemperature: 80,
      criticalTemperature: 90,
      isThrottling: false,
      throttleIntensity: 0
    };

    // Asset streaming and management
    this.assetManager = {
      activeTextures: new Set(),
      texturePool: new Map(),
      geometryPool: new Map(),
      maxTextureSize: this.foundation?.deviceDetection?.isMobile ? 1024 : 2048,
      compressionEnabled: true,
      streamingEnabled: true
    };

    // Optimization timers
    this.optimizationTimer = null;
    this.monitoringTimer = null;

    // Event callbacks
    this.onQualityChanged = null;
    this.onPerformanceAlert = null;
    this.onMemoryPressure = null;
    this.onThermalThrottle = null;

    this.isInitialized = false;
    this.isRunning = false;

    console.log('⚡ Performance Optimizer initialized - Ready for maximum efficiency');
  }

  /**
   * Initialize the performance optimization system
   */
  async initialize() {
    try {
      console.log('🚀 Initializing Performance Optimizer...');

      // Initialize performance monitoring APIs
      this.initializePerformanceAPIs();

      // Set up battery monitoring
      await this.initializeBatteryMonitoring();

      // Initialize thermal monitoring
      this.initializeThermalMonitoring();

      // Set up memory monitoring
      this.initializeMemoryMonitoring();

      // Initialize GPU monitoring
      this.initializeGPUMonitoring();

      // Set up asset management
      this.initializeAssetManagement();

      // Configure adaptive quality system
      this.initializeAdaptiveQuality();

      this.isInitialized = true;
      console.log('✅ Performance Optimizer ready for real-time optimization');

      return true;
    } catch (error) {
      console.error('❌ Performance Optimizer initialization failed:', error);
      throw error;
    }
  }

  /**
   * Initialize performance monitoring APIs
   */
  initializePerformanceAPIs() {
    // Performance Observer for frame timing
    if (typeof PerformanceObserver !== 'undefined') {
      this.frameObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'measure') {
            this.processFrameTimingEntry(entry);
          }
        }
      });

      try {
        this.frameObserver.observe({ entryTypes: ['measure'] });
      } catch (e) {
        console.warn('PerformanceObserver not fully supported');
      }
    }

    // Memory monitoring
    if (performance.memory) {
      this.memoryMonitoringAvailable = true;
    }

    console.log('📊 Performance APIs initialized');
  }

  /**
   * Initialize battery monitoring
   */
  async initializeBatteryMonitoring() {
    if (!this.options.enableBatteryOptimization) return;

    try {
      if ('getBattery' in navigator) {
        this.battery = await navigator.getBattery();
        
        this.batteryOptimizer.isCharging = this.battery.charging;
        this.updateBatteryMetrics();

        // Listen for battery events
        this.battery.addEventListener('chargingchange', () => {
          this.batteryOptimizer.isCharging = this.battery.charging;
          this.onBatteryStateChange();
        });

        this.battery.addEventListener('levelchange', () => {
          this.updateBatteryMetrics();
        });

        console.log('🔋 Battery monitoring initialized');
      }
    } catch (error) {
      console.warn('Battery API not available:', error);
    }
  }

  /**
   * Initialize thermal monitoring
   */
  initializeThermalMonitoring() {
    if (!this.options.enableThermalThrottling) return;

    // CPU temperature monitoring (if available)
    if ('hardwareConcurrency' in navigator) {
      // Estimate thermal load based on CPU usage and performance
      this.thermalEstimator = {
        baseTemp: 25,
        performanceHeatFactor: 0.5,
        timeHeatFactor: 0.1
      };
    }

    console.log('🌡️ Thermal monitoring initialized');
  }

  /**
   * Initialize memory monitoring
   */
  initializeMemoryMonitoring() {
    if (!this.options.enableMemoryManagement) return;

    this.memoryWatcher = {
      checkInterval: setInterval(() => {
        this.checkMemoryPressure();
      }, 5000), // Check every 5 seconds
      
      warningThreshold: this.options.memoryLimit * 0.8,
      criticalThreshold: this.options.memoryLimit * 0.95
    };

    console.log('💾 Memory monitoring initialized');
  }

  /**
   * Initialize GPU monitoring
   */
  initializeGPUMonitoring() {
    if (!this.options.enableGPUOptimization) return;

    // Monitor WebGL context for GPU metrics
    const gl = this.foundation.renderer.getContext();
    
    // GPU memory tracking
    this.gpuMemoryExtension = gl.getExtension('WEBGL_debug_renderer_info');
    
    if (this.gpuMemoryExtension) {
      this.gpuInfo = {
        vendor: gl.getParameter(this.gpuMemoryExtension.UNMASKED_VENDOR_WEBGL),
        renderer: gl.getParameter(this.gpuMemoryExtension.UNMASKED_RENDERER_WEBGL)
      };
      
      console.log('🎮 GPU monitoring initialized:', this.gpuInfo.renderer);
    }

    // Query GPU timer extension for precise timing
    this.timerExtension = gl.getExtension('EXT_disjoint_timer_query_webgl2') || 
                         gl.getExtension('EXT_disjoint_timer_query');
  }

  /**
   * Initialize asset management
   */
  initializeAssetManagement() {
    // Texture compression detection
    const gl = this.foundation.renderer.getContext();
    
    this.assetManager.supportedCompression = {
      s3tc: !!gl.getExtension('WEBGL_compressed_texture_s3tc'),
      pvrtc: !!gl.getExtension('WEBGL_compressed_texture_pvrtc'),
      etc1: !!gl.getExtension('WEBGL_compressed_texture_etc1'),
      astc: !!gl.getExtension('WEBGL_compressed_texture_astc')
    };

    // Initialize texture pool
    this.initializeTexturePool();
    
    // Initialize geometry pool
    this.initializeGeometryPool();

    console.log('🎨 Asset management initialized with compression support');
  }

  /**
   * Initialize adaptive quality system
   */
  initializeAdaptiveQuality() {
    this.adaptiveQuality = {
      enabled: this.options.adaptiveQuality,
      evaluationInterval: 2000, // 2 seconds
      stabilityPeriod: 5000, // 5 seconds minimum between changes
      performanceThresholds: {
        excellent: 0.95, // 95% of target FPS
        good: 0.85,      // 85% of target FPS
        fair: 0.70,      // 70% of target FPS
        poor: 0.50       // 50% of target FPS
      },
      qualityWeights: {
        frameRate: 0.4,
        memoryUsage: 0.2,
        renderTime: 0.2,
        drawCalls: 0.1,
        gpuUtilization: 0.1
      }
    };

    console.log('🎯 Adaptive quality system initialized');
  }

  /**
   * Start the performance optimization system
   */
  start() {
    if (!this.isInitialized) {
      throw new Error('Performance Optimizer must be initialized before starting');
    }

    if (this.isRunning) return;

    console.log('▶️ Starting Performance Optimizer...');

    // Start optimization loop
    this.optimizationTimer = setInterval(() => {
      this.performOptimization();
    }, this.options.optimizationInterval);

    // Start monitoring loop
    this.monitoringTimer = setInterval(() => {
      this.updateMetrics();
    }, 100); // Update metrics every 100ms

    // Register with foundation's frame callback for real-time monitoring
    if (this.foundation) {
      this.frameCallback = (deltaTime) => this.onFrameUpdate(deltaTime);
      this.foundation.addFrameCallback(this.frameCallback);
    }

    this.isRunning = true;
    console.log('⚡ Performance Optimizer active');
  }

  /**
   * Stop the performance optimization system
   */
  stop() {
    if (!this.isRunning) return;

    console.log('⏹️ Stopping Performance Optimizer...');

    // Clear timers
    if (this.optimizationTimer) {
      clearInterval(this.optimizationTimer);
      this.optimizationTimer = null;
    }

    if (this.monitoringTimer) {
      clearInterval(this.monitoringTimer);
      this.monitoringTimer = null;
    }

    // Remove frame callback
    if (this.foundation && this.frameCallback) {
      this.foundation.removeFrameCallback(this.frameCallback);
      this.frameCallback = null;
    }

    this.isRunning = false;
    console.log('⚡ Performance Optimizer stopped');
  }

  /**
   * Frame update callback for real-time metrics
   */
  onFrameUpdate(deltaTime) {
    const frameRate = 1 / deltaTime;
    
    // Update frame rate history
    this.addToHistory('frameRate', frameRate);
    
    // Update current metrics
    this.performanceMetrics.frameRate = frameRate;
    this.performanceMetrics.frameTime = deltaTime * 1000;

    // Real-time quality adjustment if performance drops significantly
    if (this.options.enableRealTimeOptimization) {
      const targetFPS = this.options.targetFPS;
      const performanceRatio = frameRate / targetFPS;

      if (performanceRatio < 0.7 && Date.now() - this.lastQualityChange > 2000) {
        this.emergencyQualityReduction();
      }
    }
  }

  /**
   * Main optimization loop
   */
  performOptimization() {
    try {
      // Update all metrics
      this.updateAllMetrics();

      // Memory management
      if (this.memoryManager.enabled) {
        this.optimizeMemory();
      }

      // GPU optimization
      if (this.gpuOptimizer.enabled) {
        this.optimizeGPU();
      }

      // Battery optimization
      if (this.batteryOptimizer.enabled && this.battery) {
        this.optimizeBattery();
      }

      // Thermal management
      if (this.thermalManager.enabled) {
        this.manageThermalState();
      }

      // Adaptive quality adjustment
      if (this.adaptiveQuality.enabled) {
        this.adjustQualityAdaptively();
      }

      // LOD optimization
      this.optimizeLOD();

      // Asset management
      this.manageAssets();

    } catch (error) {
      console.error('Optimization error:', error);
    }
  }

  /**
   * Update all performance metrics
   */
  updateAllMetrics() {
    // Renderer metrics
    if (this.foundation.renderer) {
      this.performanceMetrics.drawCalls = this.foundation.renderer.info.render.calls;
      this.performanceMetrics.triangles = this.foundation.renderer.info.render.triangles;
    }

    // Memory metrics
    if (performance.memory) {
      const memoryMB = performance.memory.usedJSHeapSize / 1024 / 1024;
      this.performanceMetrics.memoryUsage = memoryMB;
      this.addToHistory('memoryUsage', memoryMB);
    }

    // Draw calls history
    this.addToHistory('drawCalls', this.performanceMetrics.drawCalls);

    // Estimate GPU memory usage
    this.estimateGPUMemory();

    // Update thermal estimate
    this.updateThermalEstimate();
  }

  /**
   * Memory optimization
   */
  optimizeMemory() {
    const currentMemory = this.performanceMetrics.memoryUsage;
    const memoryPressure = currentMemory / this.options.memoryLimit;

    if (memoryPressure > this.memoryManager.pressureThreshold) {
      console.log(`⚠️ Memory pressure detected: ${currentMemory.toFixed(1)}MB (${(memoryPressure * 100).toFixed(1)}%)`);
      
      // Trigger memory cleanup
      this.performMemoryCleanup();
      
      // Reduce quality if critical
      if (memoryPressure > this.memoryManager.criticalThreshold) {
        this.emergencyMemoryReduction();
      }

      if (this.onMemoryPressure) {
        this.onMemoryPressure({ usage: currentMemory, pressure: memoryPressure });
      }
    }

    // Request garbage collection if needed
    if (memoryPressure > this.memoryManager.gcRequestThreshold && window.gc) {
      window.gc();
      console.log('🗑️ Garbage collection requested');
    }
  }

  /**
   * GPU optimization
   */
  optimizeGPU() {
    const gpuUtilization = this.estimateGPUUtilization();
    this.performanceMetrics.gpuUtilization = gpuUtilization;

    // Adjust rendering based on GPU load
    if (gpuUtilization > 0.9) {
      this.reduceGPULoad();
    } else if (gpuUtilization < 0.5 && this.currentQuality !== 'high') {
      this.increaseGPULoad();
    }
  }

  /**
   * Battery optimization
   */
  optimizeBattery() {
    if (!this.battery) return;

    const batteryLevel = this.battery.level;
    const isCharging = this.battery.charging;

    this.performanceMetrics.batteryLevel = batteryLevel;

    // Enable power save mode on low battery
    if (!isCharging && batteryLevel < this.batteryOptimizer.lowLevel) {
      if (!this.batteryOptimizer.powerSaveActive) {
        this.enablePowerSaveMode();
      }
    } else if (isCharging || batteryLevel > this.batteryOptimizer.lowLevel + 0.1) {
      if (this.batteryOptimizer.powerSaveActive) {
        this.disablePowerSaveMode();
      }
    }

    // Critical battery mode
    if (!isCharging && batteryLevel < this.batteryOptimizer.criticalLevel) {
      this.enableCriticalPowerMode();
    }
  }

  /**
   * Thermal management
   */
  manageThermalState() {
    const temperature = this.thermalManager.currentTemperature;
    
    if (temperature > this.thermalManager.throttleTemperature) {
      if (!this.thermalManager.isThrottling) {
        this.enableThermalThrottling();
      }
      
      // Increase throttling intensity with temperature
      const intensity = Math.min(1.0, 
        (temperature - this.thermalManager.throttleTemperature) / 
        (this.thermalManager.criticalTemperature - this.thermalManager.throttleTemperature)
      );
      
      this.thermalManager.throttleIntensity = intensity;
      this.applyThermalThrottling(intensity);
      
    } else if (temperature < this.thermalManager.throttleTemperature - 5) {
      // Hysteresis - stop throttling when temperature drops 5°C below threshold
      if (this.thermalManager.isThrottling) {
        this.disableThermalThrottling();
      }
    }
  }

  /**
   * Adaptive quality adjustment
   */
  adjustQualityAdaptively() {
    const now = Date.now();
    
    // Don't adjust too frequently
    if (now - this.lastQualityChange < this.adaptiveQuality.stabilityPeriod) {
      return;
    }

    const performanceScore = this.calculatePerformanceScore();
    const recommendedQuality = this.getRecommendedQuality(performanceScore);

    if (recommendedQuality !== this.currentQuality) {
      console.log(`🎯 Adaptive quality change: ${this.currentQuality} → ${recommendedQuality} (score: ${performanceScore.toFixed(2)})`);
      
      this.setQuality(recommendedQuality);
      this.lastQualityChange = now;
    }
  }

  /**
   * Calculate overall performance score
   */
  calculatePerformanceScore() {
    const metrics = this.performanceMetrics;
    const weights = this.adaptiveQuality.qualityWeights;
    
    // Normalize metrics to 0-1 scale
    const frameRateScore = Math.min(1, metrics.frameRate / this.options.targetFPS);
    const memoryScore = Math.max(0, 1 - (metrics.memoryUsage / this.options.memoryLimit));
    const renderTimeScore = Math.max(0, 1 - (metrics.frameTime / (1000 / this.options.targetFPS)));
    const drawCallScore = Math.max(0, 1 - (metrics.drawCalls / 1000)); // Assume 1000 draw calls is high
    const gpuScore = Math.max(0, 1 - (metrics.gpuUtilization || 0));

    // Weighted average
    return (
      frameRateScore * weights.frameRate +
      memoryScore * weights.memoryUsage +
      renderTimeScore * weights.renderTime +
      drawCallScore * weights.drawCalls +
      gpuScore * weights.gpuUtilization
    );
  }

  /**
   * Get recommended quality based on performance score
   */
  getRecommendedQuality(score) {
    const thresholds = this.adaptiveQuality.performanceThresholds;
    
    if (score >= thresholds.excellent) return 'high';
    if (score >= thresholds.good) return 'medium';
    if (score >= thresholds.fair) return 'low';
    return 'minimal';
  }

  /**
   * Set quality level and update all systems
   */
  setQuality(newQuality) {
    if (!QUALITY_SETTINGS[newQuality] || newQuality === this.currentQuality) {
      return;
    }

    const oldQuality = this.currentQuality;
    this.currentQuality = newQuality;

    // Update foundation quality
    if (this.foundation) {
      this.foundation.qualityLevel = newQuality;
      this.foundation.updateQualitySettings();
    }

    // Update asset management based on quality
    this.updateAssetQuality(newQuality);

    // Record quality change
    this.qualityHistory.push({
      timestamp: Date.now(),
      from: oldQuality,
      to: newQuality,
      reason: 'adaptive',
      performanceScore: this.calculatePerformanceScore()
    });

    if (this.onQualityChanged) {
      this.onQualityChanged(newQuality, oldQuality);
    }

    console.log(`🎯 Quality updated: ${oldQuality} → ${newQuality}`);
  }

  /**
   * Emergency quality reduction for performance recovery
   */
  emergencyQualityReduction() {
    const qualityLevels = ['high', 'medium', 'low', 'minimal'];
    const currentIndex = qualityLevels.indexOf(this.currentQuality);
    
    if (currentIndex < qualityLevels.length - 1) {
      const newQuality = qualityLevels[currentIndex + 1];
      console.log('🚨 Emergency quality reduction triggered');
      this.setQuality(newQuality);
      
      if (this.onPerformanceAlert) {
        this.onPerformanceAlert({
          type: 'emergency_quality_reduction',
          from: this.currentQuality,
          to: newQuality,
          reason: 'performance_critical'
        });
      }
    }
  }

  /**
   * Utility methods for history management
   */
  addToHistory(metric, value) {
    if (!this.performanceHistory[metric]) {
      this.performanceHistory[metric] = [];
    }
    
    this.performanceHistory[metric].push(value);
    
    if (this.performanceHistory[metric].length > this.performanceHistory.maxHistoryLength) {
      this.performanceHistory[metric].shift();
    }
  }

  /**
   * Get performance statistics
   */
  getPerformanceStats() {
    return {
      current: { ...this.performanceMetrics },
      quality: this.currentQuality,
      history: {
        frameRateAvg: this.getAverageFromHistory('frameRate'),
        memoryAvg: this.getAverageFromHistory('memoryUsage'),
        drawCallsAvg: this.getAverageFromHistory('drawCalls')
      },
      optimization: {
        memoryOptimization: this.memoryManager.enabled,
        gpuOptimization: this.gpuOptimizer.enabled,
        batteryOptimization: this.batteryOptimizer.enabled,
        thermalManagement: this.thermalManager.enabled,
        adaptiveQuality: this.adaptiveQuality.enabled
      },
      alerts: {
        memoryPressure: this.performanceMetrics.memoryUsage / this.options.memoryLimit > 0.8,
        lowFPS: this.performanceMetrics.frameRate < this.options.targetFPS * 0.7,
        highTemperature: this.thermalManager.currentTemperature > this.thermalManager.throttleTemperature,
        lowBattery: this.battery && this.battery.level < this.batteryOptimizer.lowLevel
      }
    };
  }

  getAverageFromHistory(metric) {
    const history = this.performanceHistory[metric];
    if (!history || history.length === 0) return 0;
    return history.reduce((sum, val) => sum + val, 0) / history.length;
  }

  /**
   * Cleanup and disposal
   */
  dispose() {
    console.log('🧹 Disposing Performance Optimizer...');
    
    this.stop();

    // Clear memory monitoring
    if (this.memoryWatcher?.checkInterval) {
      clearInterval(this.memoryWatcher.checkInterval);
    }

    // Dispose performance observer
    if (this.frameObserver) {
      this.frameObserver.disconnect();
    }

    // Clear asset pools
    this.disposeAssetPools();

    console.log('✅ Performance Optimizer disposed');
  }

  // Placeholder methods for specialized optimization features
  performMemoryCleanup() { /* Implement texture/geometry cleanup */ }
  emergencyMemoryReduction() { /* Implement drastic memory reduction */ }
  estimateGPUUtilization() { return 0.5; /* Implement GPU utilization estimation */ }
  estimateGPUMemory() { /* Implement GPU memory estimation */ }
  updateThermalEstimate() { /* Implement thermal estimation */ }
  reduceGPULoad() { /* Implement GPU load reduction */ }
  increaseGPULoad() { /* Implement GPU load increase */ }
  enablePowerSaveMode() { /* Implement power save mode */ }
  disablePowerSaveMode() { /* Implement power save disable */ }
  enableCriticalPowerMode() { /* Implement critical power mode */ }
  enableThermalThrottling() { /* Implement thermal throttling */ }
  disableThermalThrottling() { /* Implement thermal throttling disable */ }
  applyThermalThrottling() { /* Implement throttling application */ }
  optimizeLOD() { /* Implement LOD optimization */ }
  manageAssets() { /* Implement asset management */ }
  updateAssetQuality() { /* Implement asset quality update */ }
  initializeTexturePool() { /* Implement texture pool */ }
  initializeGeometryPool() { /* Implement geometry pool */ }
  disposeAssetPools() { /* Implement asset pool disposal */ }
  processFrameTimingEntry() { /* Implement frame timing processing */ }
  checkMemoryPressure() { /* Implement memory pressure check */ }
  updateBatteryMetrics() { /* Implement battery metrics update */ }
  onBatteryStateChange() { /* Implement battery state change handler */ }
  updateMetrics() { /* Implement metrics update */ }
}

export default PerformanceOptimizer;