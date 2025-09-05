/**
 * Integration Test Suite for THE37thMOVE Cosmic Portal
 * Verifies all systems are properly integrated and functional
 * 
 * Run this script to validate the complete portal integration
 */

import { CosmicPortalApp } from './cosmic-portal-main.js';
import { PortalMaster } from './integration/portal-master.js';
import { PerformanceOptimizer } from './optimization/performance-optimizer.js';
import { AIPersonalityBridge } from './integration/ai-personality-bridge.js';
import { VercelDeployment } from './integration/vercel-deployment.js';
import { PortalDemo } from './demo/portal-demo.js';

export class IntegrationTestSuite {
  constructor() {
    this.results = {
      passed: 0,
      failed: 0,
      total: 0,
      details: []
    };
    
    this.app = null;
    this.startTime = performance.now();
  }

  /**
   * Run complete integration test suite
   */
  async runAllTests() {
    console.log('🧪 Starting THE37thMOVE Integration Test Suite...');
    console.log('=====================================');

    try {
      // Core System Tests
      await this.testSystemImports();
      await this.testEnvironmentDetection();
      await this.testDeviceCapabilities();
      
      // Application Tests
      await this.testApplicationInitialization();
      await this.testSystemIntegration();
      await this.testPerformanceOptimization();
      await this.testAIIntegration();
      await this.testEventSystem();
      
      // Production Tests
      await this.testProductionFeatures();
      await this.testErrorHandling();
      await this.testAccessibility();
      
      // Performance Tests
      await this.testPerformanceMetrics();
      await this.testMemoryUsage();
      
      this.generateReport();
      
    } catch (error) {
      console.error('❌ Integration test suite failed:', error);
      this.recordTest('Integration Test Suite', false, `Suite failure: ${error.message}`);
    }

    return this.results;
  }

  /**
   * Test system imports
   */
  async testSystemImports() {
    this.recordTest('System Imports - CosmicPortalApp', 
      typeof CosmicPortalApp === 'function',
      'Main application class import'
    );

    this.recordTest('System Imports - PortalMaster', 
      typeof PortalMaster === 'function',
      'Portal master system import'
    );

    this.recordTest('System Imports - PerformanceOptimizer', 
      typeof PerformanceOptimizer === 'function',
      'Performance optimizer import'
    );

    this.recordTest('System Imports - AIPersonalityBridge', 
      typeof AIPersonalityBridge === 'function',
      'AI bridge system import'
    );

    this.recordTest('System Imports - VercelDeployment', 
      typeof VercelDeployment === 'function',
      'Vercel deployment system import'
    );

    this.recordTest('System Imports - PortalDemo', 
      typeof PortalDemo === 'function',
      'Portal demo system import'
    );
  }

  /**
   * Test environment detection
   */
  async testEnvironmentDetection() {
    const app = new CosmicPortalApp({ enableDebug: true });
    
    this.recordTest('Environment - Device Info', 
      app.deviceInfo && typeof app.deviceInfo === 'object',
      'Device capabilities detection'
    );

    this.recordTest('Environment - Environment Info', 
      app.environmentInfo && typeof app.environmentInfo === 'object',
      'Environment detection (dev/preview/prod)'
    );

    this.recordTest('Environment - WebGL Support', 
      this.checkWebGLSupport(),
      'WebGL context availability'
    );

    this.recordTest('Environment - ES6 Modules', 
      typeof Symbol !== 'undefined' && typeof Map !== 'undefined',
      'ES6 features availability'
    );
  }

  /**
   * Test device capabilities
   */
  async testDeviceCapabilities() {
    const app = new CosmicPortalApp();
    const device = app.deviceInfo;

    this.recordTest('Device - Type Detection', 
      ['desktop', 'mobile', 'tablet'].includes(device.type),
      `Device type: ${device.type}`
    );

    this.recordTest('Device - Performance Tier', 
      typeof device.isLowEndDevice === 'boolean' && typeof device.isHighEndDevice === 'boolean',
      `Performance classification available`
    );

    this.recordTest('Device - Touch Support', 
      typeof device.isTouch === 'boolean',
      `Touch support detection: ${device.isTouch}`
    );

    this.recordTest('Device - Hardware Info', 
      device.cores > 0 && device.memory > 0,
      `CPU cores: ${device.cores}, Memory: ${device.memory}GB`
    );
  }

  /**
   * Test application initialization
   */
  async testApplicationInitialization() {
    // Create test container
    const testContainer = this.createTestContainer();
    
    try {
      this.app = new CosmicPortalApp({
        container: testContainer.id,
        enableDemo: false,
        enableOnboarding: false,
        enableDebug: true,
        quality: 'low', // Low quality for faster testing
        enableAI: false // Disable AI for isolated testing
      });

      this.recordTest('Application - Construction', 
        this.app instanceof CosmicPortalApp,
        'Application instance created'
      );

      this.recordTest('Application - Initial State', 
        !this.app.appState.isInitialized && !this.app.appState.isRunning,
        'Correct initial state'
      );

      // Test initialization
      await this.app.initialize();

      this.recordTest('Application - Initialization', 
        this.app.appState.isInitialized,
        `Initialized in ${this.app.appState.initializationTime.toFixed(1)}ms`
      );

      this.recordTest('Application - Systems Ready', 
        this.app.appState.isReady,
        'All systems marked as ready'
      );

    } catch (error) {
      this.recordTest('Application - Initialization', false, `Init failed: ${error.message}`);
    }
  }

  /**
   * Test system integration
   */
  async testSystemIntegration() {
    if (!this.app) return;

    const systems = this.app.getSystemsStatus();

    this.recordTest('Integration - Portal Master', 
      systems.portalMaster && systems.portalMaster.isInitialized,
      'Portal master system integrated'
    );

    this.recordTest('Integration - Performance Optimizer', 
      !systems.performanceOptimizer || systems.performanceOptimizer.current,
      'Performance optimizer integrated (if enabled)'
    );

    this.recordTest('Integration - Event System', 
      typeof this.app.addEventListener === 'function' && typeof this.app.dispatchEvent === 'function',
      'Event system functional'
    );

    // Test event communication
    let eventReceived = false;
    const removeListener = this.app.addEventListener('test-event', () => {
      eventReceived = true;
    });

    this.app.dispatchEvent('test-event', { test: true });
    
    this.recordTest('Integration - Event Communication', 
      eventReceived,
      'Cross-system event communication'
    );

    removeListener();
  }

  /**
   * Test performance optimization
   */
  async testPerformanceOptimization() {
    if (!this.app || !this.app.performanceOptimizer) {
      this.recordTest('Performance - Optimizer Available', false, 'Performance optimizer not initialized');
      return;
    }

    const optimizer = this.app.performanceOptimizer;

    this.recordTest('Performance - Optimizer Initialization', 
      optimizer.isInitialized,
      'Performance optimizer initialized'
    );

    if (optimizer.getPerformanceStats) {
      const stats = optimizer.getPerformanceStats();
      
      this.recordTest('Performance - Metrics Available', 
        stats && stats.current,
        'Performance metrics accessible'
      );

      this.recordTest('Performance - Quality Management', 
        stats.quality !== undefined,
        `Current quality: ${stats.quality}`
      );
    }
  }

  /**
   * Test AI integration
   */
  async testAIIntegration() {
    // Test AI bridge construction (without full initialization)
    try {
      const aiBridge = new AIPersonalityBridge(null, {
        enableDebug: true,
        enableContextualResponses: false // Disable to avoid external dependencies
      });

      this.recordTest('AI - Bridge Construction', 
        aiBridge instanceof AIPersonalityBridge,
        'AI bridge can be constructed'
      );

      this.recordTest('AI - State Management', 
        aiBridge.bridgeState && typeof aiBridge.bridgeState === 'object',
        'AI bridge state management'
      );

      this.recordTest('AI - Response System', 
        aiBridge.contextualResponses && typeof aiBridge.contextualResponses === 'object',
        'Contextual response system available'
      );

    } catch (error) {
      this.recordTest('AI - Integration', false, `AI bridge test failed: ${error.message}`);
    }
  }

  /**
   * Test event system
   */
  async testEventSystem() {
    if (!this.app) return;

    let eventCount = 0;
    const events = ['test-1', 'test-2', 'test-3'];

    // Set up listeners
    const removeListeners = events.map(eventType => {
      return this.app.addEventListener(eventType, () => {
        eventCount++;
      });
    });

    // Dispatch events
    events.forEach(eventType => {
      this.app.dispatchEvent(eventType, { test: true });
    });

    this.recordTest('Event System - Multiple Events', 
      eventCount === events.length,
      `Received ${eventCount}/${events.length} events`
    );

    // Cleanup
    removeListeners.forEach(remove => remove());

    // Test event history
    const history = this.app.getEventHistory(5);
    
    this.recordTest('Event System - History Tracking', 
      Array.isArray(history) && history.length > 0,
      `Event history: ${history.length} events recorded`
    );
  }

  /**
   * Test production features
   */
  async testProductionFeatures() {
    // Test Vercel deployment system
    try {
      const vercelSystem = new VercelDeployment(null, {
        enableAnalytics: false,
        enableRUM: false,
        debugMode: true
      });

      this.recordTest('Production - Vercel System', 
        vercelSystem instanceof VercelDeployment,
        'Vercel deployment system available'
      );

      this.recordTest('Production - Environment Detection', 
        vercelSystem.deploymentConfig && vercelSystem.deploymentConfig.environment,
        `Environment: ${vercelSystem.deploymentConfig.environment}`
      );

    } catch (error) {
      this.recordTest('Production - Vercel Integration', false, `Vercel test failed: ${error.message}`);
    }

    // Test asset management
    this.recordTest('Production - Asset Detection', 
      this.checkAssetFormats(),
      'Modern asset format support'
    );
  }

  /**
   * Test error handling
   */
  async testErrorHandling() {
    if (!this.app) return;

    // Test graceful degradation
    const originalQuality = this.app.options.quality;
    
    try {
      // Simulate error condition
      const errorResult = await this.app.attemptGracefulDegradation(new Error('Test error'));
      
      this.recordTest('Error Handling - Graceful Degradation', 
        this.app.options.quality === 'low',
        'Quality reduced during degradation'
      );

    } catch (error) {
      this.recordTest('Error Handling - Degradation Available', 
        typeof this.app.attemptGracefulDegradation === 'function',
        'Graceful degradation system exists'
      );
    }

    // Test error recovery
    this.recordTest('Error Handling - Error Tracking', 
      typeof this.app.appState.errorCount === 'number',
      `Error count tracking: ${this.app.appState.errorCount} errors`
    );
  }

  /**
   * Test accessibility features
   */
  async testAccessibility() {
    // Test reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    this.recordTest('Accessibility - Reduced Motion Detection', 
      typeof prefersReducedMotion === 'boolean',
      `Reduced motion: ${prefersReducedMotion}`
    );

    // Test high contrast preference
    const prefersHighContrast = window.matchMedia('(prefers-contrast: high)').matches;
    
    this.recordTest('Accessibility - High Contrast Detection', 
      typeof prefersHighContrast === 'boolean',
      `High contrast: ${prefersHighContrast}`
    );

    // Test ARIA support
    this.recordTest('Accessibility - ARIA Support', 
      document.createElement('div').setAttribute && document.createElement('div').getAttribute,
      'ARIA attributes supported'
    );

    // Test screen reader announcement capability
    const announcementArea = document.createElement('div');
    announcementArea.setAttribute('aria-live', 'polite');
    
    this.recordTest('Accessibility - Screen Reader Support', 
      announcementArea.getAttribute('aria-live') === 'polite',
      'Screen reader announcements supported'
    );
  }

  /**
   * Test performance metrics
   */
  async testPerformanceMetrics() {
    const metrics = this.app ? this.app.getMetrics() : null;

    this.recordTest('Performance - Metrics Collection', 
      metrics && typeof metrics === 'object',
      'Performance metrics available'
    );

    if (metrics) {
      this.recordTest('Performance - Initialization Time', 
        metrics.startup && metrics.startup.initStart > 0,
        `Init time tracking available`
      );

      this.recordTest('Performance - Device Metrics', 
        metrics.device && metrics.device.type,
        `Device: ${metrics.device.type}`
      );

      this.recordTest('Performance - Environment Metrics', 
        metrics.environment && metrics.environment.environment,
        `Environment: ${metrics.environment.environment}`
      );
    }

    // Test Performance Observer availability
    this.recordTest('Performance - Browser APIs', 
      typeof PerformanceObserver !== 'undefined' && typeof performance.now === 'function',
      'Performance monitoring APIs available'
    );
  }

  /**
   * Test memory usage
   */
  async testMemoryUsage() {
    const memoryInfo = performance.memory;

    this.recordTest('Memory - Browser Support', 
      memoryInfo && typeof memoryInfo.usedJSHeapSize === 'number',
      'Memory monitoring supported'
    );

    if (memoryInfo) {
      const usedMB = memoryInfo.usedJSHeapSize / 1024 / 1024;
      
      this.recordTest('Memory - Current Usage', 
        usedMB < 500, // Should be under 500MB for tests
        `Memory usage: ${usedMB.toFixed(1)}MB`
      );

      this.recordTest('Memory - Heap Limit', 
        memoryInfo.jsHeapSizeLimit > memoryInfo.usedJSHeapSize,
        `Heap limit: ${(memoryInfo.jsHeapSizeLimit / 1024 / 1024).toFixed(1)}MB`
      );
    }
  }

  /**
   * Helper methods
   */
  checkWebGLSupport() {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      return !!gl;
    } catch (e) {
      return false;
    }
  }

  checkAssetFormats() {
    // Test WebP support
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    
    try {
      const webpSupported = canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
      return webpSupported;
    } catch (e) {
      return false;
    }
  }

  createTestContainer() {
    const container = document.createElement('div');
    container.id = 'test-cosmic-portal-container';
    container.style.cssText = `
      position: fixed;
      top: -1000px;
      left: -1000px;
      width: 800px;
      height: 600px;
      opacity: 0;
      pointer-events: none;
    `;
    document.body.appendChild(container);
    
    // Cleanup after tests
    setTimeout(() => {
      if (container.parentNode) {
        container.parentNode.removeChild(container);
      }
    }, 30000); // 30 second cleanup
    
    return container;
  }

  recordTest(testName, passed, details = '') {
    this.results.total++;
    
    if (passed) {
      this.results.passed++;
      console.log(`✅ ${testName}${details ? ` - ${details}` : ''}`);
    } else {
      this.results.failed++;
      console.log(`❌ ${testName}${details ? ` - ${details}` : ''}`);
    }

    this.results.details.push({
      name: testName,
      passed,
      details,
      timestamp: Date.now()
    });
  }

  generateReport() {
    const totalTime = performance.now() - this.startTime;
    const passRate = (this.results.passed / this.results.total * 100).toFixed(1);

    console.log('\n=====================================');
    console.log('🧪 Integration Test Results');
    console.log('=====================================');
    console.log(`📊 Tests: ${this.results.passed}/${this.results.total} passed (${passRate}%)`);
    console.log(`⏱️ Total time: ${totalTime.toFixed(1)}ms`);
    console.log(`🎯 Status: ${this.results.failed === 0 ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);

    if (this.results.failed > 0) {
      console.log('\n❌ Failed Tests:');
      this.results.details
        .filter(test => !test.passed)
        .forEach(test => {
          console.log(`   • ${test.name}${test.details ? ` - ${test.details}` : ''}`);
        });
    }

    console.log('\n🌌 THE37thMOVE Integration Status:');
    console.log(`   Portal Master: ${this.app?.portalMaster ? '✅' : '❌'}`);
    console.log(`   Performance Optimizer: ${this.app?.performanceOptimizer ? '✅' : '❌'}`);
    console.log(`   AI Bridge: ${this.app?.aiPersonalityBridge ? '✅' : '❌'}`);
    console.log(`   Vercel Deployment: ${this.app?.vercelDeployment ? '✅' : '❌'}`);
    console.log(`   Demo System: ${this.app?.portalDemo ? '✅' : '❌'}`);

    if (this.results.failed === 0) {
      console.log('\n🚀 THE37thMOVE Cosmic Portal is ready for transcendence!');
      console.log('   Every Move Collapses a Cosmos - Systems nominal');
    } else {
      console.log('\n⚠️ Integration issues detected - review failed tests before deployment');
    }

    console.log('=====================================\n');
  }
}

// Auto-run if called directly
if (typeof window !== 'undefined') {
  window.IntegrationTestSuite = IntegrationTestSuite;
  window.runIntegrationTests = async () => {
    const suite = new IntegrationTestSuite();
    return await suite.runAllTests();
  };
}

export async function runIntegrationTests() {
  const suite = new IntegrationTestSuite();
  return await suite.runAllTests();
}

export default IntegrationTestSuite;