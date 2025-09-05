/**
 * Fallback System - Progressive Enhancement for Non-WebGL Devices
 * THE37thMOVE Cosmic Portal Project
 * 
 * Provides graceful degradation when WebGL is not available or fails.
 * Implements CSS animations and alternative experiences.
 */

export class FallbackSystem {
  constructor(options = {}) {
    this.options = {
      enableCSSFallback: options.enableCSSFallback !== false,
      showWebGLError: options.showWebGLError !== false,
      fallbackMessage: options.fallbackMessage || 'Experience optimized for your device',
      retryAttempts: options.retryAttempts || 3,
      ...options
    };

    // State
    this.isWebGLSupported = null;
    this.isActive = false;
    this.fallbackType = 'none';
    this.retryCount = 0;
    this.errorDetails = null;

    // DOM elements
    this.fallbackContainer = null;
    this.messageContainer = null;
    this.cssPortal = null;

    // CSS animations
    this.animations = [];
    this.animationFrameId = null;
  }

  /**
   * Check if WebGL is supported
   */
  checkWebGLSupport() {
    if (this.isWebGLSupported !== null) {
      return this.isWebGLSupported;
    }

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      
      this.isWebGLSupported = !!gl;
      
      if (gl) {
        // Additional capability checks
        const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        const maxVertexAttribs = gl.getParameter(gl.MAX_VERTEX_ATTRIBS);
        
        // Minimum requirements check
        if (maxTextureSize < 1024 || maxVertexAttribs < 8) {
          console.warn('⚠️ WebGL supported but capabilities are too limited');
          this.isWebGLSupported = false;
        }
      }
      
      canvas.remove();
      
    } catch (error) {
      console.warn('⚠️ WebGL detection failed:', error);
      this.isWebGLSupported = false;
    }

    console.log(`🔍 WebGL Support: ${this.isWebGLSupported}`);
    return this.isWebGLSupported;
  }

  /**
   * Activate fallback system
   */
  async activate(error = null) {
    if (this.isActive) {
      console.warn('Fallback system is already active');
      return;
    }

    console.log('🔄 Activating fallback system...');
    
    this.isActive = true;
    this.errorDetails = error;

    // Determine fallback type
    if (!this.checkWebGLSupport()) {
      this.fallbackType = 'no-webgl';
    } else if (error) {
      this.fallbackType = 'webgl-error';
    } else {
      this.fallbackType = 'performance';
    }

    // Hide WebGL canvas if it exists
    this.hideWebGLCanvas();

    // Create fallback experience
    if (this.options.enableCSSFallback) {
      await this.createCSSFallback();
    } else {
      await this.createBasicMessage();
    }

    // Dispatch event
    this.dispatchEvent('fallback-activated', {
      type: this.fallbackType,
      error: this.errorDetails
    });

    console.log(`✅ Fallback system activated: ${this.fallbackType}`);
  }

  /**
   * Hide WebGL canvas
   */
  hideWebGLCanvas() {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.style.display = 'none';
    }
  }

  /**
   * Create CSS-based fallback experience
   */
  async createCSSFallback() {
    console.log('🎨 Creating CSS fallback experience...');

    // Create fallback container
    this.fallbackContainer = document.createElement('div');
    this.fallbackContainer.id = 'webgl-fallback';
    this.fallbackContainer.className = 'cosmic-portal-fallback';
    
    // Apply base styles
    this.applyFallbackStyles();
    
    // Create portal effect
    this.createCSSPortal();
    
    // Create message
    this.createMessage();
    
    // Add to page
    document.body.appendChild(this.fallbackContainer);
    
    // Start animations
    this.startCSSAnimations();
    
    // Fade in
    setTimeout(() => {
      this.fallbackContainer.style.opacity = '1';
    }, 100);
  }

  /**
   * Apply CSS styles for fallback
   */
  applyFallbackStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .cosmic-portal-fallback {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, #0a0a1a 0%, #1a1a3a 50%, #2d1b69 100%);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        opacity: 0;
        transition: opacity 1s ease-in-out;
        z-index: 1000;
        overflow: hidden;
      }

      .css-portal {
        position: relative;
        width: 300px;
        height: 300px;
        border-radius: 50%;
        background: radial-gradient(
          circle at center,
          transparent 30%,
          rgba(255, 165, 0, 0.3) 40%,
          rgba(106, 90, 205, 0.4) 60%,
          rgba(78, 205, 196, 0.2) 80%,
          transparent 100%
        );
        animation: portalPulse 3s ease-in-out infinite alternate;
        margin-bottom: 40px;
      }

      .css-portal::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 80%;
        height: 80%;
        transform: translate(-50%, -50%);
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.8);
        animation: portalSpin 8s linear infinite;
        border: 2px solid rgba(255, 165, 0, 0.6);
      }

      .css-portal::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 60%;
        height: 60%;
        transform: translate(-50%, -50%);
        border-radius: 50%;
        background: radial-gradient(
          circle at center,
          rgba(255, 165, 0, 0.8) 0%,
          rgba(106, 90, 205, 0.6) 50%,
          transparent 100%
        );
        animation: portalPulse 2s ease-in-out infinite alternate reverse;
      }

      .portal-particles {
        position: absolute;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }

      .particle {
        position: absolute;
        width: 4px;
        height: 4px;
        background: rgba(255, 165, 0, 0.8);
        border-radius: 50%;
        animation: particleFloat 6s linear infinite;
      }

      .particle:nth-child(2n) {
        background: rgba(106, 90, 205, 0.8);
        animation-delay: -2s;
        animation-duration: 8s;
      }

      .particle:nth-child(3n) {
        background: rgba(78, 205, 196, 0.8);
        animation-delay: -4s;
        animation-duration: 10s;
      }

      .fallback-message {
        text-align: center;
        color: #ffffff;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        max-width: 600px;
        padding: 0 20px;
      }

      .fallback-title {
        font-size: 2.5rem;
        font-weight: bold;
        margin-bottom: 20px;
        background: linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        animation: titleGlow 3s ease-in-out infinite alternate;
      }

      .fallback-subtitle {
        font-size: 1.2rem;
        margin-bottom: 30px;
        opacity: 0.9;
        line-height: 1.6;
      }

      .fallback-actions {
        display: flex;
        gap: 15px;
        justify-content: center;
        flex-wrap: wrap;
      }

      .fallback-button {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 12px 25px;
        border: none;
        border-radius: 25px;
        cursor: pointer;
        font-size: 1rem;
        transition: all 0.3s ease;
        text-decoration: none;
        display: inline-block;
      }

      .fallback-button:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 20px rgba(102, 126, 234, 0.4);
      }

      .cosmic-background {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: 
          radial-gradient(circle at 20% 20%, rgba(255, 165, 0, 0.1) 0%, transparent 50%),
          radial-gradient(circle at 80% 80%, rgba(106, 90, 205, 0.1) 0%, transparent 50%),
          radial-gradient(circle at 40% 60%, rgba(78, 205, 196, 0.1) 0%, transparent 50%);
        animation: backgroundShift 20s ease-in-out infinite alternate;
        pointer-events: none;
      }

      @keyframes portalPulse {
        0% { transform: scale(1) rotate(0deg); opacity: 0.8; }
        100% { transform: scale(1.1) rotate(5deg); opacity: 1; }
      }

      @keyframes portalSpin {
        0% { transform: translate(-50%, -50%) rotate(0deg); }
        100% { transform: translate(-50%, -50%) rotate(360deg); }
      }

      @keyframes particleFloat {
        0% { 
          transform: translateY(100vh) translateX(0px) rotate(0deg); 
          opacity: 0; 
        }
        10% { opacity: 1; }
        90% { opacity: 1; }
        100% { 
          transform: translateY(-10vh) translateX(50px) rotate(360deg); 
          opacity: 0; 
        }
      }

      @keyframes titleGlow {
        0% { filter: brightness(1) blur(0px); }
        100% { filter: brightness(1.2) blur(1px); }
      }

      @keyframes backgroundShift {
        0% { transform: scale(1) rotate(0deg); }
        100% { transform: scale(1.05) rotate(2deg); }
      }

      /* Mobile responsiveness */
      @media (max-width: 768px) {
        .css-portal {
          width: 250px;
          height: 250px;
        }
        
        .fallback-title {
          font-size: 2rem;
        }
        
        .fallback-subtitle {
          font-size: 1rem;
        }
        
        .fallback-actions {
          flex-direction: column;
          align-items: center;
        }
      }

      /* Reduce motion for accessibility */
      @media (prefers-reduced-motion: reduce) {
        .css-portal,
        .css-portal::before,
        .css-portal::after,
        .particle,
        .cosmic-background {
          animation: none !important;
        }
        
        .fallback-title {
          animation: none !important;
        }
      }
    `;
    
    document.head.appendChild(style);
  }

  /**
   * Create CSS portal effect
   */
  createCSSPortal() {
    // Create cosmic background
    const cosmicBg = document.createElement('div');
    cosmicBg.className = 'cosmic-background';
    this.fallbackContainer.appendChild(cosmicBg);

    // Create portal
    this.cssPortal = document.createElement('div');
    this.cssPortal.className = 'css-portal';
    
    // Create particles container
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'portal-particles';
    
    // Add floating particles
    for (let i = 0; i < 15; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      particle.style.left = Math.random() * 100 + '%';
      particle.style.animationDelay = (Math.random() * 6) + 's';
      particlesContainer.appendChild(particle);
    }
    
    this.cssPortal.appendChild(particlesContainer);
    this.fallbackContainer.appendChild(this.cssPortal);
  }

  /**
   * Create fallback message
   */
  createMessage() {
    this.messageContainer = document.createElement('div');
    this.messageContainer.className = 'fallback-message';
    
    // Title
    const title = document.createElement('h1');
    title.className = 'fallback-title';
    title.textContent = 'THE37thMOVE';
    
    // Subtitle
    const subtitle = document.createElement('p');
    subtitle.className = 'fallback-subtitle';
    
    // Customize message based on fallback type
    switch (this.fallbackType) {
      case 'no-webgl':
        subtitle.textContent = 'Your device doesn\'t support WebGL, but the cosmic journey continues with this optimized experience.';
        break;
      case 'webgl-error':
        subtitle.textContent = 'We\'ve optimized the experience for your device. The cosmic portal adapts to every traveler.';
        break;
      case 'performance':
        subtitle.textContent = 'Experience optimized for your device performance. Every cosmic journey is unique.';
        break;
      default:
        subtitle.textContent = this.options.fallbackMessage;
    }
    
    // Actions
    const actions = document.createElement('div');
    actions.className = 'fallback-actions';
    
    // Retry button (if WebGL might work)
    if (this.fallbackType === 'webgl-error' && this.retryCount < this.options.retryAttempts) {
      const retryButton = document.createElement('button');
      retryButton.className = 'fallback-button';
      retryButton.textContent = 'Try WebGL Again';
      retryButton.onclick = () => this.retry();
      actions.appendChild(retryButton);
    }
    
    // Continue with CSS button
    const continueButton = document.createElement('button');
    continueButton.className = 'fallback-button';
    continueButton.textContent = 'Continue Experience';
    continueButton.onclick = () => this.enhanceCSSExperience();
    actions.appendChild(continueButton);
    
    // Assemble message
    this.messageContainer.appendChild(title);
    this.messageContainer.appendChild(subtitle);
    this.messageContainer.appendChild(actions);
    
    this.fallbackContainer.appendChild(this.messageContainer);
  }

  /**
   * Create basic message (no CSS fallback)
   */
  async createBasicMessage() {
    const container = document.createElement('div');
    container.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0, 0, 0, 0.9);
      color: white;
      padding: 40px;
      border-radius: 10px;
      text-align: center;
      font-family: Arial, sans-serif;
      z-index: 1000;
      max-width: 500px;
    `;
    
    container.innerHTML = `
      <h2>WebGL Not Supported</h2>
      <p>Your browser or device doesn't support WebGL, which is required for the full experience.</p>
      <p>Please try using a modern browser like Chrome, Firefox, or Safari.</p>
      <button onclick="location.reload()" style="
        background: #4CAF50;
        color: white;
        padding: 10px 20px;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        margin-top: 20px;
      ">Refresh Page</button>
    `;
    
    document.body.appendChild(container);
    this.fallbackContainer = container;
  }

  /**
   * Start CSS animations
   */
  startCSSAnimations() {
    // Additional JavaScript-driven animations can be added here
    // For now, CSS handles most animations
    
    // Example: Dynamic particle spawning
    setInterval(() => {
      if (this.isActive && this.cssPortal) {
        this.spawnParticle();
      }
    }, 2000);
  }

  /**
   * Spawn a new particle
   */
  spawnParticle() {
    const particlesContainer = this.cssPortal.querySelector('.portal-particles');
    if (!particlesContainer) return;
    
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = '0s';
    
    particlesContainer.appendChild(particle);
    
    // Remove particle after animation
    setTimeout(() => {
      if (particle.parentNode) {
        particle.parentNode.removeChild(particle);
      }
    }, 10000);
  }

  /**
   * Enhance CSS experience with more interactions
   */
  enhanceCSSExperience() {
    console.log('✨ Enhancing CSS experience...');
    
    // Add click interactions to portal
    if (this.cssPortal) {
      this.cssPortal.style.cursor = 'pointer';
      this.cssPortal.onclick = () => {
        this.cssPortal.style.transform = 'scale(1.1)';
        this.spawnParticle();
        
        setTimeout(() => {
          this.cssPortal.style.transform = 'scale(1)';
        }, 200);
      };
    }
    
    // Hide actions and show enhanced message
    const actions = this.fallbackContainer.querySelector('.fallback-actions');
    if (actions) {
      actions.style.display = 'none';
    }
    
    const subtitle = this.fallbackContainer.querySelector('.fallback-subtitle');
    if (subtitle) {
      subtitle.textContent = 'Click the cosmic portal to interact. Your journey through the cosmos continues...';
    }
  }

  /**
   * Retry WebGL initialization
   */
  async retry() {
    if (this.retryCount >= this.options.retryAttempts) {
      console.warn('Maximum retry attempts reached');
      return;
    }
    
    this.retryCount++;
    console.log(`🔄 Retrying WebGL initialization (attempt ${this.retryCount}/${this.options.retryAttempts})`);
    
    // Show loading state
    const retryButton = this.fallbackContainer.querySelector('button');
    if (retryButton) {
      retryButton.textContent = 'Retrying...';
      retryButton.disabled = true;
    }
    
    // Wait a moment
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Dispatch retry event
    this.dispatchEvent('fallback-retry', {
      attempt: this.retryCount,
      maxAttempts: this.options.retryAttempts
    });
    
    // Reset WebGL support check
    this.isWebGLSupported = null;
    
    if (this.checkWebGLSupport()) {
      // WebGL is now available, deactivate fallback
      await this.deactivate();
      location.reload(); // Simple approach - reload page
    } else {
      // Still no WebGL, update button
      if (retryButton) {
        if (this.retryCount < this.options.retryAttempts) {
          retryButton.textContent = `Try Again (${this.options.retryAttempts - this.retryCount} left)`;
          retryButton.disabled = false;
        } else {
          retryButton.style.display = 'none';
        }
      }
    }
  }

  /**
   * Deactivate fallback system
   */
  async deactivate() {
    if (!this.isActive) return;
    
    console.log('🔄 Deactivating fallback system...');
    
    this.isActive = false;
    
    // Fade out fallback container
    if (this.fallbackContainer) {
      this.fallbackContainer.style.opacity = '0';
      
      setTimeout(() => {
        if (this.fallbackContainer && this.fallbackContainer.parentNode) {
          this.fallbackContainer.parentNode.removeChild(this.fallbackContainer);
        }
        this.fallbackContainer = null;
        this.messageContainer = null;
        this.cssPortal = null;
      }, 1000);
    }
    
    // Show WebGL canvas if it was hidden
    const canvas = document.querySelector('canvas[style*="display: none"]');
    if (canvas) {
      canvas.style.display = 'block';
    }
    
    this.dispatchEvent('fallback-deactivated');
    
    console.log('✅ Fallback system deactivated');
  }

  /**
   * Get current status
   */
  getStatus() {
    return {
      isActive: this.isActive,
      fallbackType: this.fallbackType,
      isWebGLSupported: this.isWebGLSupported,
      retryCount: this.retryCount,
      maxRetries: this.options.retryAttempts,
      errorDetails: this.errorDetails
    };
  }

  /**
   * Dispatch custom events
   */
  dispatchEvent(type, data = {}) {
    const event = new CustomEvent(`fallback-system:${type}`, {
      detail: data
    });
    window.dispatchEvent(event);
  }

  /**
   * Add event listener for fallback events
   */
  addEventListener(type, callback) {
    const eventType = type.startsWith('fallback-system:') ? type : `fallback-system:${type}`;
    window.addEventListener(eventType, callback);
    return () => window.removeEventListener(eventType, callback);
  }

  /**
   * Dispose of the fallback system
   */
  dispose() {
    this.deactivate();
    
    // Clear animations
    this.animations.forEach(animation => {
      if (animation.cancel) animation.cancel();
    });
    this.animations = [];
    
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    
    console.log('🧹 Fallback system disposed');
  }
}

export default FallbackSystem;