/**
 * Performance Monitor - Real-time FPS and system performance tracking
 * THE37thMOVE Cosmic Portal Project
 * 
 * Monitors WebGL performance in real-time and automatically adjusts quality settings
 * to maintain target framerates (60fps desktop, 30fps+ mobile).
 */

export class PerformanceMonitor {
  constructor(options = {}) {
    this.options = {
      targetFPS: options.targetFPS || (this.isMobileDevice() ? 30 : 60),
      fpsBufferSize: options.fpsBufferSize || 60, // 1 second at 60fps
      memoryCheckInterval: options.memoryCheckInterval || 5000, // 5 seconds
      qualityAdjustThreshold: options.qualityAdjustThreshold || 0.8, // Adjust when below 80% target
      memoryWarningThreshold: options.memoryWarningThreshold || 100, // MB
      ...options
    };

    // FPS tracking
    this.fps = 0;
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.fpsHistory = [];
    this.averageFPS = 0;

    // Performance metrics
    this.frameTime = 0;
    this.drawCalls = 0;
    this.triangles = 0;
    
    // Memory tracking
    this.memoryUsage = {
      used: 0,
      total: 0,
      percentage: 0
    };
    
    // GPU info
    this.gpuInfo = null;
    this.webglVersion = null;
    
    // Quality adjustment
    this.currentQuality = 'high';
    this.qualityAdjustmentCooldown = 3000; // 3 seconds
    this.lastQualityAdjustment = 0;
    
    // State
    this.isRunning = false;
    this.memoryCheckTimer = null;
    
    // Callbacks
    this.onQualityChange = null;
    this.onMemoryWarning = null;
    this.onPerformanceUpdate = null;
  }

  /**
   * Initialize the performance monitor
   */
  init() {
    console.log('📊 Initializing Performance Monitor...');
    
    this.detectGPUInfo();
    this.detectWebGLVersion();
    this.startMemoryMonitoring();
    
    console.log(`🎯 Target FPS: ${this.options.targetFPS}, GPU: ${this.gpuInfo || 'Unknown'}`);
  }

  /**
   * Start performance monitoring
   */
  start() {
    if (this.isRunning) {
      console.warn('Performance monitor is already running');
      return;
    }

    this.isRunning = true;
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.fpsHistory = [];
    
    console.log('▶️ Performance monitoring started');
  }

  /**
   * Stop performance monitoring
   */
  stop() {
    if (!this.isRunning) return;

    this.isRunning = false;
    
    if (this.memoryCheckTimer) {
      clearInterval(this.memoryCheckTimer);
      this.memoryCheckTimer = null;
    }
    
    console.log('⏹️ Performance monitoring stopped');
  }

  /**
   * Update performance metrics (call every frame)
   */
  update(renderer = null) {
    if (!this.isRunning) return;

    const currentTime = performance.now();
    this.frameTime = currentTime - this.lastTime;
    this.frameCount++;

    // Calculate FPS every second
    if (currentTime - this.lastTime >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastTime));
      this.frameCount = 0;
      this.lastTime = currentTime;

      // Update FPS history
      this.fpsHistory.push(this.fps);
      if (this.fpsHistory.length > this.options.fpsBufferSize) {
        this.fpsHistory.shift();
      }

      // Calculate average FPS
      this.averageFPS = this.fpsHistory.reduce((sum, fps) => sum + fps, 0) / this.fpsHistory.length;

      // Update renderer metrics if provided
      if (renderer && renderer.info) {
        this.drawCalls = renderer.info.render.calls;
        this.triangles = renderer.info.render.triangles;
      }

      // Check if quality adjustment is needed
      this.checkQualityAdjustment();

      // Trigger performance update callback
      if (this.onPerformanceUpdate) {
        this.onPerformanceUpdate(this.getStats());
      }
    }
  }

  /**
   * Check if quality adjustment is needed based on performance
   */
  checkQualityAdjustment() {
    const now = performance.now();
    
    // Don't adjust too frequently
    if (now - this.lastQualityAdjustment < this.qualityAdjustmentCooldown) {
      return;
    }

    // Need sufficient FPS history to make decisions
    if (this.fpsHistory.length < 10) {
      return;
    }

    const targetFPS = this.options.targetFPS;
    const threshold = targetFPS * this.options.qualityAdjustThreshold;
    
    // Check if we're consistently below threshold
    const recentFPS = this.fpsHistory.slice(-5); // Last 5 seconds
    const avgRecentFPS = recentFPS.reduce((sum, fps) => sum + fps, 0) / recentFPS.length;
    
    let newQuality = this.currentQuality;
    
    if (avgRecentFPS < threshold) {
      // Performance is poor, reduce quality
      switch (this.currentQuality) {
        case 'high':
          newQuality = 'medium';
          break;
        case 'medium':
          newQuality = 'low';
          break;
        case 'low':
          // Already at lowest quality
          break;
      }
    } else if (avgRecentFPS > targetFPS * 0.95) {
      // Performance is good, try to increase quality
      switch (this.currentQuality) {
        case 'low':
          newQuality = 'medium';
          break;
        case 'medium':
          newQuality = 'high';
          break;
        case 'high':
          // Already at highest quality
          break;
      }
    }
    
    if (newQuality !== this.currentQuality) {
      console.log(`🎯 Quality adjustment: ${this.currentQuality} -> ${newQuality} (FPS: ${avgRecentFPS.toFixed(1)})`);
      this.currentQuality = newQuality;
      this.lastQualityAdjustment = now;
      
      if (this.onQualityChange) {
        this.onQualityChange(newQuality);
      }
    }
  }

  /**
   * Start memory monitoring
   */
  startMemoryMonitoring() {
    if (typeof performance.memory === 'undefined') {
      console.warn('⚠️ Memory monitoring not available in this browser');
      return;
    }

    this.memoryCheckTimer = setInterval(() => {
      this.updateMemoryUsage();
    }, this.options.memoryCheckInterval);
  }

  /**
   * Update memory usage metrics
   */
  updateMemoryUsage() {
    if (typeof performance.memory === 'undefined') return;

    const memory = performance.memory;
    this.memoryUsage = {
      used: Math.round(memory.usedJSHeapSize / 1024 / 1024), // MB
      total: Math.round(memory.totalJSHeapSize / 1024 / 1024), // MB
      limit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024), // MB
      percentage: Math.round((memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100)
    };

    // Check for memory warning
    if (this.memoryUsage.used > this.options.memoryWarningThreshold) {
      console.warn(`⚠️ High memory usage: ${this.memoryUsage.used}MB (${this.memoryUsage.percentage}%)`);
      
      if (this.onMemoryWarning) {
        this.onMemoryWarning(this.memoryUsage.used);
      }
    }
  }

  /**
   * Detect GPU information
   */
  detectGPUInfo() {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      
      if (gl) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        if (debugInfo) {
          this.gpuInfo = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
        }
      }
    } catch (error) {
      console.warn('Could not detect GPU info:', error);
    }
  }

  /**
   * Detect WebGL version
   */
  detectWebGLVersion() {
    try {
      const canvas = document.createElement('canvas');
      
      // Try WebGL 2.0 first
      let gl = canvas.getContext('webgl2');
      if (gl) {
        this.webglVersion = '2.0';
        return;
      }
      
      // Fall back to WebGL 1.0
      gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (gl) {
        this.webglVersion = '1.0';
        return;
      }
      
      this.webglVersion = 'none';
    } catch (error) {
      console.warn('Could not detect WebGL version:', error);
      this.webglVersion = 'unknown';
    }
  }

  /**
   * Check if device is mobile
   */
  isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  /**
   * Get current performance statistics
   */
  getStats() {
    return {
      // FPS metrics
      fps: this.fps,
      averageFPS: Math.round(this.averageFPS * 10) / 10,
      frameTime: Math.round(this.frameTime * 100) / 100,
      targetFPS: this.options.targetFPS,
      
      // Rendering metrics
      drawCalls: this.drawCalls,
      triangles: this.triangles,
      
      // Memory metrics
      memory: { ...this.memoryUsage },
      
      // System info
      gpuInfo: this.gpuInfo,
      webglVersion: this.webglVersion,
      qualityLevel: this.currentQuality,
      
      // Performance health
      performanceRatio: this.averageFPS / this.options.targetFPS,
      isPerformanceGood: this.averageFPS >= (this.options.targetFPS * 0.9),
      isMemoryHealthy: this.memoryUsage.percentage < 70
    };
  }

  /**
   * Get performance recommendations
   */
  getRecommendations() {
    const stats = this.getStats();
    const recommendations = [];

    if (stats.performanceRatio < 0.7) {
      recommendations.push({
        type: 'critical',
        message: 'Performance is significantly below target. Consider reducing quality settings.',
        action: 'reduce_quality'
      });
    } else if (stats.performanceRatio < 0.9) {
      recommendations.push({
        type: 'warning',
        message: 'Performance is below optimal. Monitor for improvements.',
        action: 'monitor_performance'
      });
    }

    if (stats.memory.percentage > 80) {
      recommendations.push({
        type: 'critical',
        message: 'Memory usage is very high. Consider freeing unused resources.',
        action: 'reduce_memory'
      });
    } else if (stats.memory.percentage > 60) {
      recommendations.push({
        type: 'warning',
        message: 'Memory usage is getting high. Monitor for memory leaks.',
        action: 'monitor_memory'
      });
    }

    if (stats.drawCalls > 1000) {
      recommendations.push({
        type: 'info',
        message: 'High number of draw calls. Consider batching geometry.',
        action: 'optimize_drawcalls'
      });
    }

    if (stats.triangles > 500000) {
      recommendations.push({
        type: 'info',
        message: 'High triangle count. Consider level-of-detail optimization.',
        action: 'optimize_geometry'
      });
    }

    return recommendations;
  }

  /**
   * Force a specific quality level
   */
  setQuality(quality) {
    if (!['low', 'medium', 'high'].includes(quality)) {
      throw new Error('Invalid quality level. Must be: low, medium, or high');
    }
    
    this.currentQuality = quality;
    this.lastQualityAdjustment = performance.now();
    
    console.log(`🎯 Quality manually set to: ${quality}`);
    
    if (this.onQualityChange) {
      this.onQualityChange(quality);
    }
  }

  /**
   * Reset performance history
   */
  reset() {
    this.fpsHistory = [];
    this.averageFPS = 0;
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.lastQualityAdjustment = 0;
    
    console.log('🔄 Performance monitor reset');
  }

  /**
   * Dispose of the performance monitor
   */
  dispose() {
    this.stop();
    
    // Clear callbacks
    this.onQualityChange = null;
    this.onMemoryWarning = null;
    this.onPerformanceUpdate = null;
    
    console.log('🧹 Performance monitor disposed');
  }

  /**
   * Get a detailed performance report
   */
  getDetailedReport() {
    const stats = this.getStats();
    const recommendations = this.getRecommendations();
    
    return {
      timestamp: new Date().toISOString(),
      performance: stats,
      recommendations,
      history: {
        fpsHistory: [...this.fpsHistory],
        qualityChanges: this.currentQuality,
        lastAdjustment: new Date(this.lastQualityAdjustment).toISOString()
      }
    };
  }
}

export default PerformanceMonitor;