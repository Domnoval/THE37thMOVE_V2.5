/**
 * Device Detection - Comprehensive device capability assessment
 * THE37thMOVE Cosmic Portal Project
 * 
 * Detects device capabilities including mobile/desktop, GPU performance,
 * screen properties, and recommends optimal quality settings.
 */

export class DeviceDetection {
  constructor() {
    // Device characteristics
    this.deviceType = 'unknown';
    this.isMobile = false;
    this.isTablet = false;
    this.isDesktop = false;
    this.platform = 'unknown';
    this.browser = 'unknown';

    // Screen properties
    this.screen = {
      width: window.innerWidth,
      height: window.innerHeight,
      pixelRatio: window.devicePixelRatio || 1,
      orientation: 'unknown',
      touchSupported: false
    };

    // WebGL capabilities
    this.webgl = {
      version: 'none',
      renderer: 'unknown',
      vendor: 'unknown',
      maxTextureSize: 0,
      maxVertexAttributes: 0,
      maxVaryingVectors: 0,
      maxFragmentUniforms: 0,
      extensions: [],
      floatTextures: false,
      linearFiltering: false,
      anisotropicFiltering: false,
      depthTextures: false,
      instancedArrays: false,
      multipleRenderTargets: false
    };

    // Performance indicators
    this.performance = {
      hardwareConcurrency: navigator.hardwareConcurrency || 2,
      memory: this.getDeviceMemory(),
      connection: this.getConnectionInfo(),
      battery: null
    };

    // Quality recommendation
    this.recommendedQuality = 'medium';
    
    // Analysis state
    this.isAnalyzed = false;
  }

  /**
   * Perform comprehensive device analysis
   */
  async analyze() {
    console.log('📱 Analyzing device capabilities...');

    try {
      await Promise.all([
        this.detectDeviceType(),
        this.detectScreen(),
        this.detectWebGLCapabilities(),
        this.detectPerformanceIndicators(),
        this.detectBattery()
      ]);

      this.recommendedQuality = this.calculateRecommendedQuality();
      this.isAnalyzed = true;

      console.log(`✅ Device analysis complete: ${this.deviceType}, Quality: ${this.recommendedQuality}`);
      this.logCapabilities();

    } catch (error) {
      console.error('❌ Device analysis failed:', error);
      this.setFallbackValues();
    }
  }

  /**
   * Detect device type and platform
   */
  async detectDeviceType() {
    const userAgent = navigator.userAgent;
    
    // Mobile detection
    this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
    
    // Tablet detection (more specific)
    this.isTablet = /iPad|Android(?=.*Tablet)|Tablet/i.test(userAgent) ||
                   (this.isMobile && Math.min(screen.width, screen.height) > 768);
    
    // Desktop detection
    this.isDesktop = !this.isMobile;
    
    // Device type classification
    if (this.isTablet) {
      this.deviceType = 'tablet';
    } else if (this.isMobile) {
      this.deviceType = 'mobile';
    } else {
      this.deviceType = 'desktop';
    }

    // Platform detection
    if (/Windows/i.test(userAgent)) {
      this.platform = 'windows';
    } else if (/Mac/i.test(userAgent)) {
      this.platform = 'macos';
    } else if (/Linux/i.test(userAgent)) {
      this.platform = 'linux';
    } else if (/Android/i.test(userAgent)) {
      this.platform = 'android';
    } else if (/iPhone|iPad/i.test(userAgent)) {
      this.platform = 'ios';
    }

    // Browser detection
    if (/Chrome/i.test(userAgent)) {
      this.browser = 'chrome';
    } else if (/Firefox/i.test(userAgent)) {
      this.browser = 'firefox';
    } else if (/Safari/i.test(userAgent) && !/Chrome/i.test(userAgent)) {
      this.browser = 'safari';
    } else if (/Edge/i.test(userAgent)) {
      this.browser = 'edge';
    }
  }

  /**
   * Detect screen properties
   */
  async detectScreen() {
    this.screen = {
      width: window.innerWidth,
      height: window.innerHeight,
      availWidth: screen.availWidth,
      availHeight: screen.availHeight,
      pixelRatio: window.devicePixelRatio || 1,
      colorDepth: screen.colorDepth || 24,
      touchSupported: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
      orientation: this.getOrientation()
    };

    // Listen for orientation changes
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        this.screen.orientation = this.getOrientation();
        this.screen.width = window.innerWidth;
        this.screen.height = window.innerHeight;
      }, 100);
    });
  }

  /**
   * Get current orientation
   */
  getOrientation() {
    if (screen.orientation) {
      return screen.orientation.type;
    }
    
    // Fallback for older browsers
    const orientation = window.orientation;
    if (orientation === 0 || orientation === 180) {
      return 'portrait-primary';
    } else if (orientation === 90 || orientation === -90) {
      return 'landscape-primary';
    }
    
    // Determine based on dimensions
    return this.screen.width > this.screen.height ? 'landscape-primary' : 'portrait-primary';
  }

  /**
   * Detect WebGL capabilities
   */
  async detectWebGLCapabilities() {
    const canvas = document.createElement('canvas');
    let gl = null;

    // Try WebGL 2.0 first
    gl = canvas.getContext('webgl2');
    if (gl) {
      this.webgl.version = '2.0';
    } else {
      // Fall back to WebGL 1.0
      gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (gl) {
        this.webgl.version = '1.0';
      } else {
        console.warn('⚠️ WebGL not supported');
        return;
      }
    }

    // Get renderer and vendor info
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      this.webgl.renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
      this.webgl.vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
    }

    // Get capabilities
    this.webgl.maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    this.webgl.maxVertexAttributes = gl.getParameter(gl.MAX_VERTEX_ATTRIBS);
    this.webgl.maxVaryingVectors = gl.getParameter(gl.MAX_VARYING_VECTORS);
    this.webgl.maxFragmentUniforms = gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS);
    this.webgl.maxVertexTextureImageUnits = gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS);
    this.webgl.maxCombinedTextureImageUnits = gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS);
    this.webgl.maxRenderBufferSize = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);

    // Get supported extensions
    this.webgl.extensions = gl.getSupportedExtensions() || [];

    // Check for important extensions
    this.webgl.floatTextures = this.hasExtension('OES_texture_float') || this.webgl.version === '2.0';
    this.webgl.linearFiltering = this.hasExtension('OES_texture_float_linear');
    this.webgl.anisotropicFiltering = this.hasExtension('EXT_texture_filter_anisotropic');
    this.webgl.depthTextures = this.hasExtension('WEBGL_depth_texture') || this.webgl.version === '2.0';
    this.webgl.instancedArrays = this.hasExtension('ANGLE_instanced_arrays') || this.webgl.version === '2.0';
    this.webgl.multipleRenderTargets = this.hasExtension('WEBGL_draw_buffers') || this.webgl.version === '2.0';
    
    // Vertex array objects
    this.webgl.vertexArrayObjects = this.hasExtension('OES_vertex_array_object') || this.webgl.version === '2.0';

    // Cleanup
    canvas.remove();
  }

  /**
   * Check if WebGL extension is supported
   */
  hasExtension(extensionName) {
    return this.webgl.extensions.includes(extensionName);
  }

  /**
   * Detect performance indicators
   */
  async detectPerformanceIndicators() {
    // Hardware concurrency (CPU cores)
    this.performance.hardwareConcurrency = navigator.hardwareConcurrency || 2;

    // Device memory (if available)
    this.performance.memory = this.getDeviceMemory();

    // Connection information
    this.performance.connection = this.getConnectionInfo();

    // Estimate GPU performance tier
    this.performance.gpuTier = this.estimateGPUTier();
  }

  /**
   * Get device memory if available
   */
  getDeviceMemory() {
    if (navigator.deviceMemory) {
      return navigator.deviceMemory; // GB
    }
    
    // Fallback estimation based on device type
    if (this.isMobile) {
      return 2; // Assume 2GB for mobile
    } else if (this.isTablet) {
      return 3; // Assume 3GB for tablet
    } else {
      return 8; // Assume 8GB for desktop
    }
  }

  /**
   * Get connection information
   */
  getConnectionInfo() {
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    
    if (connection) {
      return {
        type: connection.type || 'unknown',
        effectiveType: connection.effectiveType || 'unknown',
        downlink: connection.downlink || 0,
        rtt: connection.rtt || 0,
        saveData: connection.saveData || false
      };
    }
    
    return {
      type: 'unknown',
      effectiveType: 'unknown',
      downlink: 0,
      rtt: 0,
      saveData: false
    };
  }

  /**
   * Estimate GPU performance tier
   */
  estimateGPUTier() {
    const renderer = this.webgl.renderer.toLowerCase();
    
    // High-end GPUs
    if (renderer.includes('rtx') || 
        renderer.includes('gtx 1080') || renderer.includes('gtx 1070') ||
        renderer.includes('rx 6800') || renderer.includes('rx 6900') ||
        renderer.includes('m1 max') || renderer.includes('m2 max')) {
      return 'high';
    }
    
    // Mid-range GPUs
    if (renderer.includes('gtx 1060') || renderer.includes('gtx 1050') ||
        renderer.includes('rx 580') || renderer.includes('rx 570') ||
        renderer.includes('m1') || renderer.includes('m2') ||
        renderer.includes('iris') || renderer.includes('radeon pro')) {
      return 'medium';
    }
    
    // Low-end or integrated GPUs
    if (renderer.includes('intel') || renderer.includes('integrated') ||
        renderer.includes('adreno') || renderer.includes('mali') ||
        renderer.includes('powervr') || this.isMobile) {
      return 'low';
    }
    
    // Unknown GPU - assume medium
    return 'medium';
  }

  /**
   * Detect battery information
   */
  async detectBattery() {
    try {
      if (navigator.getBattery) {
        this.performance.battery = await navigator.getBattery();
      }
    } catch (error) {
      // Battery API not available or blocked
      this.performance.battery = null;
    }
  }

  /**
   * Calculate recommended quality based on all factors
   */
  calculateRecommendedQuality() {
    let score = 50; // Base score

    // Device type influence
    if (this.isDesktop) {
      score += 20;
    } else if (this.isTablet) {
      score += 10;
    } else if (this.isMobile) {
      score -= 15;
    }

    // GPU tier influence
    if (this.performance.gpuTier === 'high') {
      score += 25;
    } else if (this.performance.gpuTier === 'medium') {
      score += 10;
    } else if (this.performance.gpuTier === 'low') {
      score -= 20;
    }

    // WebGL version influence
    if (this.webgl.version === '2.0') {
      score += 15;
    } else if (this.webgl.version === '1.0') {
      score += 5;
    } else {
      score -= 30; // No WebGL support
    }

    // Memory influence
    if (this.performance.memory >= 8) {
      score += 15;
    } else if (this.performance.memory >= 4) {
      score += 5;
    } else if (this.performance.memory < 2) {
      score -= 15;
    }

    // CPU cores influence
    if (this.performance.hardwareConcurrency >= 8) {
      score += 10;
    } else if (this.performance.hardwareConcurrency >= 4) {
      score += 5;
    } else if (this.performance.hardwareConcurrency <= 2) {
      score -= 10;
    }

    // Screen resolution influence
    const totalPixels = this.screen.width * this.screen.height;
    if (totalPixels > 3840 * 2160) { // 4K+
      score -= 15; // Higher resolution is more demanding
    } else if (totalPixels > 2560 * 1440) { // 1440p
      score -= 5;
    } else if (totalPixels < 1280 * 720) { // Less than 720p
      score += 10;
    }

    // Pixel ratio influence
    if (this.screen.pixelRatio > 2) {
      score -= 10; // High DPI is more demanding
    } else if (this.screen.pixelRatio < 1.5) {
      score += 5;
    }

    // Connection influence (for asset loading)
    if (this.performance.connection.effectiveType === 'slow-2g' || 
        this.performance.connection.effectiveType === '2g') {
      score -= 15;
    } else if (this.performance.connection.effectiveType === '3g') {
      score -= 5;
    }

    // Battery saving mode
    if (this.performance.battery && this.performance.battery.charging === false && 
        this.performance.battery.level < 0.2) {
      score -= 20; // Low battery, save power
    }

    // Data saver mode
    if (this.performance.connection.saveData) {
      score -= 15;
    }

    // Determine quality level
    if (score >= 75) {
      return 'high';
    } else if (score >= 50) {
      return 'medium';
    } else {
      return 'low';
    }
  }

  /**
   * Get recommended quality level
   */
  getRecommendedQuality() {
    return this.recommendedQuality;
  }

  /**
   * Get all device capabilities
   */
  get capabilities() {
    return {
      deviceType: this.deviceType,
      isMobile: this.isMobile,
      isTablet: this.isTablet,
      isDesktop: this.isDesktop,
      platform: this.platform,
      browser: this.browser,
      screen: { ...this.screen },
      webgl: { ...this.webgl },
      performance: { ...this.performance },
      recommendedQuality: this.recommendedQuality
    };
  }

  /**
   * Set fallback values if analysis fails
   */
  setFallbackValues() {
    this.deviceType = this.isMobile ? 'mobile' : 'desktop';
    this.recommendedQuality = this.isMobile ? 'low' : 'medium';
    this.webgl.version = 'unknown';
    this.isAnalyzed = false;
  }

  /**
   * Log capabilities for debugging
   */
  logCapabilities() {
    if (!this.isAnalyzed) return;

    console.group('📱 Device Capabilities');
    console.log(`Device Type: ${this.deviceType} (${this.platform})`);
    console.log(`Screen: ${this.screen.width}x${this.screen.height} (${this.screen.pixelRatio}x DPI)`);
    console.log(`WebGL: ${this.webgl.version} (${this.webgl.renderer})`);
    console.log(`Memory: ${this.performance.memory}GB, CPU: ${this.performance.hardwareConcurrency} cores`);
    console.log(`GPU Tier: ${this.performance.gpuTier}`);
    console.log(`Connection: ${this.performance.connection.effectiveType}`);
    console.log(`Recommended Quality: ${this.recommendedQuality}`);
    console.groupEnd();
  }

  /**
   * Check if device meets minimum requirements
   */
  meetsMinimumRequirements() {
    return this.webgl.version !== 'none' && 
           this.webgl.maxTextureSize >= 1024 &&
           this.performance.memory >= 1;
  }

  /**
   * Get device-specific optimizations
   */
  getOptimizations() {
    const optimizations = {
      enableShadows: this.recommendedQuality !== 'low',
      maxShadowMapSize: this.recommendedQuality === 'high' ? 2048 : (this.recommendedQuality === 'medium' ? 1024 : 512),
      enablePostProcessing: this.recommendedQuality === 'high',
      maxParticles: this.recommendedQuality === 'high' ? 1000 : (this.recommendedQuality === 'medium' ? 500 : 200),
      enableAntialiasing: this.recommendedQuality !== 'low',
      maxLights: this.recommendedQuality === 'high' ? 8 : (this.recommendedQuality === 'medium' ? 4 : 2),
      textureQuality: this.recommendedQuality,
      enableFog: true, // Always enable for atmosphere
      enableInstancedRendering: this.webgl.instancedArrays,
      enableFloatTextures: this.webgl.floatTextures
    };

    // Mobile-specific optimizations
    if (this.isMobile) {
      optimizations.maxParticles = Math.floor(optimizations.maxParticles * 0.5);
      optimizations.maxLights = Math.min(optimizations.maxLights, 3);
      optimizations.enablePostProcessing = false;
    }

    return optimizations;
  }

  /**
   * Update device capabilities (call when window resizes)
   */
  updateScreenInfo() {
    this.screen.width = window.innerWidth;
    this.screen.height = window.innerHeight;
    this.screen.orientation = this.getOrientation();
  }
}

export default DeviceDetection;