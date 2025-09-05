/**
 * Portal Interactions - Advanced Interaction System for Cosmic Portal
 * THE37thMOVE Cosmic Portal Project
 * 
 * Provides comprehensive interaction detection with portal elements,
 * proximity-based hover effects, energy responses, gesture recognition,
 * and accessibility support for mystical portal navigation.
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { QUALITY_SETTINGS } from '../config/quality-settings.js';

export class PortalInteractions {
  constructor(foundation, portalScene, options = {}) {
    this.foundation = foundation;
    this.portalScene = portalScene;
    this.options = {
      enableProximityEffects: options.enableProximityEffects !== false,
      enableGestureRecognition: options.enableGestureRecognition !== false,
      enableEnergyPulses: options.enableEnergyPulses !== false,
      enableAccessibility: options.enableAccessibility !== false,
      proximityRadius: options.proximityRadius || 8,
      interactionRadius: options.interactionRadius || 6,
      energyPulseIntensity: options.energyPulseIntensity || 1.0,
      gestureThreshold: options.gestureThreshold || 100,
      quality: options.quality || foundation?.qualityLevel || 'high',
      ...options
    };

    if (!foundation || !portalScene) {
      throw new Error('Portal Interactions requires WebGL Foundation and Portal Scene instances');
    }

    this.quality = QUALITY_SETTINGS[this.options.quality];
    this.scene = foundation.scene;
    this.camera = foundation.camera;
    this.renderer = foundation.renderer;

    // Interaction detection systems
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.previousMouse = new THREE.Vector2();
    this.touchStartPos = new THREE.Vector2();
    this.touchEndPos = new THREE.Vector2();

    // Interaction state tracking
    this.currentInteraction = null;
    this.hoveredElement = null;
    this.isInteracting = false;
    this.proximityLevel = 0; // 0-1 scale
    this.lastInteractionTime = 0;

    // Energy pulse system
    this.energyPulses = [];
    this.pulsePool = [];
    this.maxPulses = 20;

    // Gesture recognition
    this.gestureTracker = {
      isTracking: false,
      startTime: 0,
      startPos: new THREE.Vector2(),
      currentPos: new THREE.Vector2(),
      path: [],
      lastGesture: null
    };

    // Accessibility features
    this.accessibilityState = {
      announcements: [],
      focusedElement: null,
      keyboardNavigation: false,
      screenReaderMode: false
    };

    // Interactive elements mapping
    this.interactableElements = new Map();
    this.elementStates = new Map();

    // Visual feedback systems
    this.feedbackGroup = new THREE.Group();
    this.feedbackGroup.name = 'InteractionFeedback';

    // Performance tracking
    this.performanceMetrics = {
      interactionsPerSecond: 0,
      lastInteractionCount: 0,
      pulseCount: 0
    };

    // Event callbacks
    this.onElementHovered = null;
    this.onElementClicked = null;
    this.onProximityChanged = null;
    this.onEnergyPulse = null;
    this.onGestureDetected = null;

    this.init();
  }

  async init() {
    try {
      console.log('🖱️ Initializing Portal Interactions System...');
      
      await this.createFeedbackSystems();
      this.mapInteractableElements();
      this.setupInteractionHandlers();
      if (this.options.enableGestureRecognition) {
        this.setupGestureRecognition();
      }
      if (this.options.enableAccessibility) {
        this.setupAccessibilityFeatures();
      }
      this.setupEnergyPulseSystem();
      
      // Add feedback group to scene
      this.scene.add(this.feedbackGroup);
      
      // Register with foundation's frame callback
      this.foundation.addFrameCallback((deltaTime, elapsedTime) => {
        this.update(deltaTime, elapsedTime);
      });

      console.log('🖱️ Portal Interactions System initialized successfully');
      
    } catch (error) {
      console.error('❌ Portal Interactions initialization failed:', error);
      throw error;
    }
  }

  async createFeedbackSystems() {
    // Create reusable materials for visual feedback
    this.feedbackMaterials = {
      hover: new THREE.MeshBasicMaterial({
        color: 0x4ECDC4,
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending
      }),
      click: new THREE.MeshBasicMaterial({
        color: 0xFF6B35,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending
      }),
      proximity: new THREE.MeshBasicMaterial({
        color: 0x6A5ACD,
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending
      }),
      energy: new THREE.MeshBasicMaterial({
        color: 0xFFD700,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
      })
    };

    // Create cursor interaction indicator
    this.createInteractionCursor();
    
    // Create proximity field visualization
    this.createProximityField();

    console.log('🎨 Feedback systems created');
  }

  createInteractionCursor() {
    const cursorGeometry = new THREE.RingGeometry(0.05, 0.1, 16);
    this.interactionCursor = new THREE.Mesh(cursorGeometry, this.feedbackMaterials.hover);
    this.interactionCursor.name = 'InteractionCursor';
    this.interactionCursor.visible = false;
    this.feedbackGroup.add(this.interactionCursor);
  }

  createProximityField() {
    if (!this.options.enableProximityEffects) return;

    const fieldGeometry = new THREE.SphereGeometry(this.options.proximityRadius, 32, 16);
    this.proximityField = new THREE.Mesh(fieldGeometry, this.feedbackMaterials.proximity);
    this.proximityField.name = 'ProximityField';
    this.proximityField.visible = false;
    this.proximityField.position.copy(this.portalScene.getPortalCenter());
    this.feedbackGroup.add(this.proximityField);
  }

  mapInteractableElements() {
    // Map all interactable elements from the portal scene
    if (this.portalScene.portalIris?.mesh) {
      this.registerInteractableElement(
        this.portalScene.portalIris.mesh,
        'portal-iris',
        'The mystical portal iris - the gateway center',
        { priority: 'high', type: 'activation' }
      );
    }

    if (this.portalScene.energyRings?.mesh) {
      this.registerInteractableElement(
        this.portalScene.energyRings.mesh,
        'energy-rings',
        'Cosmic energy rings surrounding the portal',
        { priority: 'medium', type: 'enhancement' }
      );
    }

    if (this.portalScene.portalFrame?.mesh) {
      this.registerInteractableElement(
        this.portalScene.portalFrame.mesh,
        'portal-frame',
        'Ancient stone frame with mystical engravings',
        { priority: 'low', type: 'exploration' }
      );
    }

    // Map individual frame elements if available
    if (this.portalScene.portalFrame?.mesh?.children) {
      this.portalScene.portalFrame.mesh.children.forEach((child, index) => {
        if (child.name.includes('Column') || child.name.includes('Rune')) {
          this.registerInteractableElement(
            child,
            `frame-element-${index}`,
            `Ancient portal element: ${child.name}`,
            { priority: 'low', type: 'detail' }
          );
        }
      });
    }

    console.log(`🎯 Mapped ${this.interactableElements.size} interactable elements`);
  }

  registerInteractableElement(mesh, id, description, metadata = {}) {
    this.interactableElements.set(mesh, {
      id,
      description,
      metadata,
      mesh,
      boundingBox: new THREE.Box3().setFromObject(mesh),
      originalMaterial: mesh.material,
      state: 'idle'
    });

    this.elementStates.set(id, {
      isHovered: false,
      isActive: false,
      lastInteraction: 0,
      interactionCount: 0,
      energyLevel: 0
    });
  }

  setupInteractionHandlers() {
    const canvas = this.renderer.domElement;

    // Mouse events
    this.boundMouseMove = this.handleMouseMove.bind(this);
    this.boundMouseDown = this.handleMouseDown.bind(this);
    this.boundMouseUp = this.handleMouseUp.bind(this);
    this.boundClick = this.handleClick.bind(this);

    canvas.addEventListener('mousemove', this.boundMouseMove);
    canvas.addEventListener('mousedown', this.boundMouseDown);
    canvas.addEventListener('mouseup', this.boundMouseUp);
    canvas.addEventListener('click', this.boundClick);

    // Touch events
    this.boundTouchStart = this.handleTouchStart.bind(this);
    this.boundTouchMove = this.handleTouchMove.bind(this);
    this.boundTouchEnd = this.handleTouchEnd.bind(this);

    canvas.addEventListener('touchstart', this.boundTouchStart, { passive: false });
    canvas.addEventListener('touchmove', this.boundTouchMove, { passive: false });
    canvas.addEventListener('touchend', this.boundTouchEnd);

    // Pointer events for better touch support
    if ('PointerEvent' in window) {
      this.boundPointerMove = this.handlePointerMove.bind(this);
      canvas.addEventListener('pointermove', this.boundPointerMove);
    }

    console.log('🖱️ Interaction handlers setup complete');
  }

  setupGestureRecognition() {
    // Initialize gesture patterns
    this.gesturePatterns = {
      circle: { name: 'Circle', action: 'activate-portal' },
      spiral: { name: 'Spiral', action: 'enhance-energy' },
      cross: { name: 'Cross', action: 'stabilize-portal' },
      wave: { name: 'Wave', action: 'pulse-energy' }
    };

    console.log('👋 Gesture recognition system initialized');
  }

  setupAccessibilityFeatures() {
    // Keyboard navigation
    this.boundKeyDown = this.handleKeyDown.bind(this);
    document.addEventListener('keydown', this.boundKeyDown);

    // Screen reader support
    this.createAriaLiveRegion();
    
    // Focus management
    this.setupFocusManagement();

    console.log('♿ Accessibility features initialized');
  }

  createAriaLiveRegion() {
    this.ariaLiveRegion = document.createElement('div');
    this.ariaLiveRegion.setAttribute('aria-live', 'polite');
    this.ariaLiveRegion.setAttribute('aria-atomic', 'true');
    this.ariaLiveRegion.style.position = 'absolute';
    this.ariaLiveRegion.style.left = '-10000px';
    document.body.appendChild(this.ariaLiveRegion);
  }

  setupFocusManagement() {
    // Create focusable elements for keyboard navigation
    this.focusableElements = [];
    this.currentFocusIndex = -1;

    // Add portal elements as focusable
    this.interactableElements.forEach((element, mesh) => {
      this.focusableElements.push({
        mesh,
        element,
        focused: false
      });
    });
  }

  setupEnergyPulseSystem() {
    if (!this.options.enableEnergyPulses) return;

    // Pre-create pulse objects for performance
    for (let i = 0; i < this.maxPulses; i++) {
      const pulseGeometry = new THREE.SphereGeometry(0.1, 16, 8);
      const pulseMesh = new THREE.Mesh(pulseGeometry, this.feedbackMaterials.energy.clone());
      pulseMesh.visible = false;
      this.feedbackGroup.add(pulseMesh);
      this.pulsePool.push({
        mesh: pulseMesh,
        active: false,
        startTime: 0,
        duration: 1.0,
        startRadius: 0.1,
        endRadius: 2.0,
        origin: new THREE.Vector3()
      });
    }

    console.log('⚡ Energy pulse system initialized');
  }

  // Main update loop
  update(deltaTime, elapsedTime) {
    // Update interaction detection
    this.updateInteractionDetection();
    
    // Update proximity effects
    if (this.options.enableProximityEffects) {
      this.updateProximityEffects();
    }
    
    // Update energy pulses
    if (this.options.enableEnergyPulses) {
      this.updateEnergyPulses(deltaTime, elapsedTime);
    }
    
    // Update visual feedback
    this.updateVisualFeedback(deltaTime, elapsedTime);
    
    // Update gesture tracking
    if (this.options.enableGestureRecognition && this.gestureTracker.isTracking) {
      this.updateGestureTracking();
    }
    
    // Update performance metrics
    this.updatePerformanceMetrics();
  }

  updateInteractionDetection() {
    if (!this.camera) return;

    // Update raycaster with current mouse position
    this.raycaster.setFromCamera(this.mouse, this.camera);
    
    // Get all meshes to test
    const meshes = Array.from(this.interactableElements.keys());
    const intersects = this.raycaster.intersectObjects(meshes, true);
    
    const previousHovered = this.hoveredElement;
    this.hoveredElement = null;

    if (intersects.length > 0) {
      const intersection = intersects[0];
      const mesh = intersection.object;
      const element = this.interactableElements.get(mesh) || 
                    this.findParentElement(mesh);
      
      if (element) {
        this.hoveredElement = element;
        this.updateInteractionCursor(intersection.point);
        
        // Trigger hover event if changed
        if (element !== previousHovered) {
          this.handleElementHover(element, intersection);
        }
      }
    } else {
      this.interactionCursor.visible = false;
    }

    // Handle hover exit
    if (previousHovered && previousHovered !== this.hoveredElement) {
      this.handleElementHoverExit(previousHovered);
    }
  }

  findParentElement(mesh) {
    // Check if mesh is a child of a registered element
    for (const [parentMesh, element] of this.interactableElements) {
      if (parentMesh.children.includes(mesh) || this.isDescendantOf(mesh, parentMesh)) {
        return element;
      }
    }
    return null;
  }

  isDescendantOf(child, parent) {
    let current = child;
    while (current.parent) {
      if (current.parent === parent) return true;
      current = current.parent;
    }
    return false;
  }

  updateInteractionCursor(worldPosition) {
    this.interactionCursor.position.copy(worldPosition);
    this.interactionCursor.visible = true;
    
    // Orient cursor to face camera
    this.interactionCursor.lookAt(this.camera.position);
    
    // Pulse animation
    const time = performance.now() * 0.005;
    const scale = 1 + Math.sin(time * 4) * 0.2;
    this.interactionCursor.scale.setScalar(scale);
  }

  updateProximityEffects() {
    if (!this.camera || !this.proximityField) return;

    const portalCenter = this.portalScene.getPortalCenter();
    const distance = this.camera.position.distanceTo(portalCenter);
    const previousProximity = this.proximityLevel;
    
    // Calculate proximity level (0-1)
    this.proximityLevel = Math.max(0, 1 - (distance / this.options.proximityRadius));
    
    // Update proximity field visibility and scale
    if (this.proximityLevel > 0.1) {
      this.proximityField.visible = true;
      this.proximityField.scale.setScalar(this.proximityLevel * 0.5);
      this.proximityField.material.opacity = this.proximityLevel * 0.1;
    } else {
      this.proximityField.visible = false;
    }

    // Trigger proximity change event
    if (Math.abs(this.proximityLevel - previousProximity) > 0.1 && this.onProximityChanged) {
      this.onProximityChanged(this.proximityLevel, distance);
    }

    // Enhance portal effects based on proximity
    this.enhancePortalEffects(this.proximityLevel);
  }

  enhancePortalEffects(proximityLevel) {
    // Enhance energy ring intensity
    if (this.portalScene.energyRings) {
      const enhancement = proximityLevel * 0.5;
      // This would integrate with the energy rings' enhancement system
    }

    // Enhance portal frame glow
    if (this.portalScene.portalFrame) {
      const glowEnhancement = proximityLevel * 0.3;
      // This would enhance frame rune glowing
    }

    // Trigger proximity-based sound effects
    if (proximityLevel > 0.7 && this.lastProximityTrigger < performance.now() - 1000) {
      this.triggerProximitySound(proximityLevel);
      this.lastProximityTrigger = performance.now();
    }
  }

  updateEnergyPulses(deltaTime, elapsedTime) {
    this.energyPulses.forEach((pulse, index) => {
      if (!pulse.active) return;

      const elapsed = elapsedTime - pulse.startTime;
      const progress = Math.min(1, elapsed / pulse.duration);

      if (progress >= 1) {
        // Return pulse to pool
        pulse.mesh.visible = false;
        pulse.active = false;
        this.energyPulses.splice(index, 1);
        this.pulsePool.push(pulse);
        return;
      }

      // Update pulse size and opacity
      const currentRadius = THREE.MathUtils.lerp(pulse.startRadius, pulse.endRadius, progress);
      pulse.mesh.scale.setScalar(currentRadius / pulse.startRadius);
      
      // Fade out as it expands
      const opacity = (1 - progress) * 0.6;
      pulse.mesh.material.opacity = opacity;
      
      // Update position (pulses can move)
      if (pulse.velocity) {
        pulse.mesh.position.add(pulse.velocity.clone().multiplyScalar(deltaTime));
      }
    });

    this.performanceMetrics.pulseCount = this.energyPulses.length;
  }

  updateVisualFeedback(deltaTime, elapsedTime) {
    // Update element states and visual feedback
    this.elementStates.forEach((state, elementId) => {
      const element = Array.from(this.interactableElements.values())
        .find(e => e.id === elementId);
      
      if (!element) return;

      // Update energy level decay
      if (state.energyLevel > 0) {
        state.energyLevel = Math.max(0, state.energyLevel - deltaTime * 0.5);
        this.applyEnergyVisualization(element, state.energyLevel);
      }

      // Update hover effects
      if (state.isHovered) {
        this.updateHoverEffect(element, elapsedTime);
      }
    });
  }

  applyEnergyVisualization(element, energyLevel) {
    if (energyLevel <= 0) {
      // Restore original material
      if (element.originalMaterial && element.mesh.material !== element.originalMaterial) {
        element.mesh.material = element.originalMaterial;
      }
      return;
    }

    // Apply energy glow effect
    const glowColor = new THREE.Color(0xFF6B35);
    glowColor.multiplyScalar(energyLevel);
    
    if (element.mesh.material.emissive) {
      element.mesh.material.emissive.copy(glowColor);
      element.mesh.material.emissiveIntensity = energyLevel * 0.5;
    }
  }

  updateHoverEffect(element, elapsedTime) {
    // Pulsing hover effect
    const pulse = Math.sin(elapsedTime * 6) * 0.5 + 0.5;
    const hoverIntensity = 0.2 + pulse * 0.3;
    
    if (element.mesh.material.emissive) {
      const hoverColor = new THREE.Color(0x4ECDC4);
      hoverColor.multiplyScalar(hoverIntensity);
      element.mesh.material.emissive.add(hoverColor);
    }
  }

  updateGestureTracking() {
    const currentTime = performance.now();
    const elapsed = currentTime - this.gestureTracker.startTime;
    
    // Add current position to path
    this.gestureTracker.path.push({
      pos: this.gestureTracker.currentPos.clone(),
      time: currentTime
    });

    // Analyze gesture if tracking for more than minimum time
    if (elapsed > 500 && this.gestureTracker.path.length > 10) {
      this.analyzeGesture();
    }

    // Timeout gesture tracking
    if (elapsed > 3000) {
      this.stopGestureTracking();
    }
  }

  updatePerformanceMetrics() {
    // Update interactions per second
    const currentInteractions = this.elementStates.size;
    this.performanceMetrics.interactionsPerSecond = 
      (currentInteractions - this.performanceMetrics.lastInteractionCount) * 60; // Assuming 60 FPS
    this.performanceMetrics.lastInteractionCount = currentInteractions;
  }

  // Event handlers
  handleMouseMove(event) {
    this.updateMousePosition(event);
    
    if (this.gestureTracker.isTracking) {
      this.gestureTracker.currentPos.set(this.mouse.x, this.mouse.y);
    }
  }

  handleMouseDown(event) {
    this.updateMousePosition(event);
    this.isInteracting = true;
    this.lastInteractionTime = performance.now();
    
    if (this.options.enableGestureRecognition && event.button === 0) {
      this.startGestureTracking();
    }
    
    if (this.hoveredElement) {
      this.handleElementInteractionStart(this.hoveredElement);
    }
  }

  handleMouseUp(event) {
    this.isInteracting = false;
    
    if (this.gestureTracker.isTracking) {
      this.stopGestureTracking();
    }
    
    if (this.hoveredElement) {
      this.handleElementInteractionEnd(this.hoveredElement);
    }
  }

  handleClick(event) {
    if (this.hoveredElement) {
      this.handleElementClick(this.hoveredElement);
    }
  }

  handleTouchStart(event) {
    event.preventDefault();
    if (event.touches.length > 0) {
      const touch = event.touches[0];
      this.updateMousePosition(touch);
      this.touchStartPos.set(this.mouse.x, this.mouse.y);
      this.handleMouseDown(touch);
    }
  }

  handleTouchMove(event) {
    event.preventDefault();
    if (event.touches.length > 0) {
      const touch = event.touches[0];
      this.updateMousePosition(touch);
      this.handleMouseMove(touch);
    }
  }

  handleTouchEnd(event) {
    if (event.changedTouches.length > 0) {
      const touch = event.changedTouches[0];
      this.updateMousePosition(touch);
      this.touchEndPos.set(this.mouse.x, this.mouse.y);
      this.handleMouseUp(touch);
      
      // Check for tap gesture
      const distance = this.touchStartPos.distanceTo(this.touchEndPos);
      if (distance < 0.1) { // Small movement threshold
        this.handleClick(touch);
      }
    }
  }

  handlePointerMove(event) {
    this.updateMousePosition(event);
  }

  handleKeyDown(event) {
    if (!this.options.enableAccessibility) return;

    switch (event.code) {
      case 'Tab':
        event.preventDefault();
        this.navigateFocus(event.shiftKey ? -1 : 1);
        break;
      case 'Enter':
      case 'Space':
        event.preventDefault();
        this.activateFocusedElement();
        break;
      case 'Escape':
        this.clearFocus();
        break;
    }
  }

  updateMousePosition(event) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.previousMouse.copy(this.mouse);
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  // Element interaction handlers
  handleElementHover(element, intersection) {
    console.log(`🎯 Element hovered: ${element.id}`);
    
    const state = this.elementStates.get(element.id);
    if (state) {
      state.isHovered = true;
    }

    // Visual feedback
    this.applyHoverEffect(element);
    
    // Accessibility announcement
    if (this.options.enableAccessibility) {
      this.announceToScreenReader(element.description);
    }
    
    // Trigger callback
    if (this.onElementHovered) {
      this.onElementHovered(element, intersection);
    }
    
    // Foundation event
    this.foundation.dispatchEvent('portal-element-hovered', {
      element: element,
      intersection: intersection
    });
  }

  handleElementHoverExit(element) {
    const state = this.elementStates.get(element.id);
    if (state) {
      state.isHovered = false;
    }

    // Remove hover effect
    this.removeHoverEffect(element);
  }

  handleElementClick(element) {
    console.log(`🖱️ Element clicked: ${element.id}`);
    
    const state = this.elementStates.get(element.id);
    if (state) {
      state.lastInteraction = performance.now();
      state.interactionCount++;
      state.energyLevel = Math.min(1, state.energyLevel + 0.3);
    }

    // Create energy pulse from interaction point
    this.createEnergyPulse(this.interactionCursor.position.clone(), element);
    
    // Apply activation effect
    this.applyActivationEffect(element);
    
    // Trigger callback
    if (this.onElementClicked) {
      this.onElementClicked(element);
    }
    
    // Foundation event
    this.foundation.dispatchEvent('portal-element-clicked', {
      element: element,
      state: state
    });
    
    // Accessibility feedback
    if (this.options.enableAccessibility) {
      this.announceToScreenReader(`Activated ${element.description}`);
    }
  }

  handleElementInteractionStart(element) {
    // Begin continuous interaction effects
    this.currentInteraction = {
      element: element,
      startTime: performance.now(),
      type: 'continuous'
    };
  }

  handleElementInteractionEnd(element) {
    if (this.currentInteraction && this.currentInteraction.element === element) {
      const duration = performance.now() - this.currentInteraction.startTime;
      
      // Long press detection
      if (duration > 500) {
        this.handleLongPress(element, duration);
      }
      
      this.currentInteraction = null;
    }
  }

  handleLongPress(element, duration) {
    console.log(`⏰ Long press detected on ${element.id}: ${duration}ms`);
    
    // Enhanced activation for long press
    const state = this.elementStates.get(element.id);
    if (state) {
      state.energyLevel = 1.0; // Maximum energy
    }
    
    // Special long press effects
    this.applyLongPressEffect(element, duration);
    
    // Foundation event
    this.foundation.dispatchEvent('portal-element-longpress', {
      element: element,
      duration: duration
    });
  }

  // Visual effect methods
  applyHoverEffect(element) {
    // Already handled in updateHoverEffect
  }

  removeHoverEffect(element) {
    // Restore original appearance
    if (element.originalMaterial && element.mesh.material !== element.originalMaterial) {
      element.mesh.material = element.originalMaterial;
    }
  }

  applyActivationEffect(element) {
    // Flash effect for activation
    const originalEmissive = element.mesh.material.emissive?.clone() || new THREE.Color(0x000000);
    const activationColor = new THREE.Color(0xFF6B35);
    
    if (element.mesh.material.emissive) {
      element.mesh.material.emissive.copy(activationColor);
      element.mesh.material.emissiveIntensity = 1.0;
      
      // Fade back to original over time
      setTimeout(() => {
        const fadeStep = () => {
          if (element.mesh.material.emissiveIntensity > 0) {
            element.mesh.material.emissiveIntensity *= 0.9;
            if (element.mesh.material.emissiveIntensity < 0.1) {
              element.mesh.material.emissive.copy(originalEmissive);
              element.mesh.material.emissiveIntensity = 0;
            } else {
              requestAnimationFrame(fadeStep);
            }
          }
        };
        fadeStep();
      }, 100);
    }
  }

  applyLongPressEffect(element, duration) {
    // Sustained glow effect for long press
    const intensity = Math.min(1, duration / 1000);
    const glowColor = new THREE.Color(0x6A5ACD);
    
    if (element.mesh.material.emissive) {
      element.mesh.material.emissive.copy(glowColor);
      element.mesh.material.emissiveIntensity = intensity;
    }
  }

  createEnergyPulse(origin, sourceElement = null) {
    if (!this.options.enableEnergyPulses || this.pulsePool.length === 0) return;

    const pulse = this.pulsePool.pop();
    pulse.active = true;
    pulse.startTime = performance.now() * 0.001;
    pulse.origin.copy(origin);
    pulse.mesh.position.copy(origin);
    pulse.mesh.visible = true;
    pulse.mesh.scale.setScalar(1);
    
    // Set pulse color based on source element
    if (sourceElement) {
      const state = this.elementStates.get(sourceElement.id);
      if (state && state.energyLevel > 0.5) {
        pulse.mesh.material.color.setHex(0xFF6B35); // High energy - orange
      } else {
        pulse.mesh.material.color.setHex(0x4ECDC4); // Normal - cyan
      }
    }
    
    this.energyPulses.push(pulse);
    
    // Trigger callback
    if (this.onEnergyPulse) {
      this.onEnergyPulse(origin, sourceElement);
    }
    
    console.log(`⚡ Energy pulse created from ${sourceElement?.id || 'unknown'}`);
  }

  // Gesture recognition
  startGestureTracking() {
    this.gestureTracker.isTracking = true;
    this.gestureTracker.startTime = performance.now();
    this.gestureTracker.startPos.copy(this.mouse);
    this.gestureTracker.currentPos.copy(this.mouse);
    this.gestureTracker.path = [];
  }

  stopGestureTracking() {
    if (!this.gestureTracker.isTracking) return;
    
    this.analyzeGesture();
    this.gestureTracker.isTracking = false;
    this.gestureTracker.path = [];
  }

  analyzeGesture() {
    if (this.gestureTracker.path.length < 5) return;

    const gesture = this.recognizeGesturePattern(this.gestureTracker.path);
    if (gesture) {
      this.handleGestureDetected(gesture);
    }
  }

  recognizeGesturePattern(path) {
    // Simplified gesture recognition
    const firstPoint = path[0].pos;
    const lastPoint = path[path.length - 1].pos;
    const totalDistance = this.calculatePathDistance(path);
    
    // Circle detection - check if path returns near start
    const returnDistance = firstPoint.distanceTo(lastPoint);
    if (returnDistance < 0.2 && totalDistance > 1.0) {
      return this.gesturePatterns.circle;
    }
    
    // Spiral detection - increasing distance from center
    if (this.detectSpiral(path)) {
      return this.gesturePatterns.spiral;
    }
    
    // Wave detection - oscillating pattern
    if (this.detectWave(path)) {
      return this.gesturePatterns.wave;
    }
    
    return null;
  }

  calculatePathDistance(path) {
    let distance = 0;
    for (let i = 1; i < path.length; i++) {
      distance += path[i].pos.distanceTo(path[i - 1].pos);
    }
    return distance;
  }

  detectSpiral(path) {
    // Simple spiral detection - distance from start should generally increase
    const start = path[0].pos;
    let increasingCount = 0;
    let lastDistance = 0;
    
    for (let i = 1; i < path.length; i++) {
      const distance = path[i].pos.distanceTo(start);
      if (distance > lastDistance) increasingCount++;
      lastDistance = distance;
    }
    
    return (increasingCount / path.length) > 0.6;
  }

  detectWave(path) {
    // Detect oscillating Y values
    let oscillations = 0;
    let direction = 0; // -1 down, 1 up, 0 flat
    
    for (let i = 1; i < path.length - 1; i++) {
      const prev = path[i - 1].pos.y;
      const curr = path[i].pos.y;
      const next = path[i + 1].pos.y;
      
      const newDirection = next > curr ? 1 : (next < curr ? -1 : 0);
      if (newDirection !== 0 && direction !== 0 && newDirection !== direction) {
        oscillations++;
      }
      if (newDirection !== 0) direction = newDirection;
    }
    
    return oscillations > 2;
  }

  handleGestureDetected(gesture) {
    console.log(`👋 Gesture detected: ${gesture.name} - ${gesture.action}`);
    
    // Execute gesture action
    switch (gesture.action) {
      case 'activate-portal':
        this.activatePortalSequence();
        break;
      case 'enhance-energy':
        this.enhancePortalEnergy();
        break;
      case 'stabilize-portal':
        this.stabilizePortal();
        break;
      case 'pulse-energy':
        this.pulsePortalEnergy();
        break;
    }
    
    // Trigger callback
    if (this.onGestureDetected) {
      this.onGestureDetected(gesture);
    }
    
    // Foundation event
    this.foundation.dispatchEvent('gesture-detected', {
      gesture: gesture,
      path: this.gestureTracker.path
    });
    
    // Accessibility announcement
    if (this.options.enableAccessibility) {
      this.announceToScreenReader(`Gesture recognized: ${gesture.name}`);
    }
  }

  // Gesture actions
  activatePortalSequence() {
    if (this.portalScene.setActivationState) {
      this.portalScene.setActivationState('charging');
    }
    this.createEnergyPulse(this.portalScene.getPortalCenter());
  }

  enhancePortalEnergy() {
    // Enhance all element energy levels
    this.elementStates.forEach((state, id) => {
      state.energyLevel = Math.min(1, state.energyLevel + 0.5);
    });
  }

  stabilizePortal() {
    // Reduce fluctuations in portal effects
    if (this.portalScene.energyRings) {
      // This would stabilize energy ring animations
    }
  }

  pulsePortalEnergy() {
    // Create multiple energy pulses
    const center = this.portalScene.getPortalCenter();
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        this.createEnergyPulse(center);
      }, i * 200);
    }
  }

  // Accessibility methods
  navigateFocus(direction) {
    if (this.focusableElements.length === 0) return;
    
    // Clear current focus
    if (this.currentFocusIndex >= 0) {
      this.focusableElements[this.currentFocusIndex].focused = false;
    }
    
    // Update focus index
    this.currentFocusIndex = (this.currentFocusIndex + direction + this.focusableElements.length) % this.focusableElements.length;
    
    // Set new focus
    const focusedItem = this.focusableElements[this.currentFocusIndex];
    focusedItem.focused = true;
    
    // Visual focus indicator
    this.showFocusIndicator(focusedItem.element);
    
    // Screen reader announcement
    this.announceToScreenReader(`Focused on ${focusedItem.element.description}`);
  }

  activateFocusedElement() {
    if (this.currentFocusIndex >= 0 && this.currentFocusIndex < this.focusableElements.length) {
      const focusedItem = this.focusableElements[this.currentFocusIndex];
      this.handleElementClick(focusedItem.element);
    }
  }

  clearFocus() {
    if (this.currentFocusIndex >= 0) {
      this.focusableElements[this.currentFocusIndex].focused = false;
    }
    this.currentFocusIndex = -1;
    this.hideFocusIndicator();
  }

  showFocusIndicator(element) {
    // Create or update focus indicator
    if (!this.focusIndicator) {
      const indicatorGeometry = new THREE.RingGeometry(0.2, 0.25, 16);
      const indicatorMaterial = new THREE.MeshBasicMaterial({
        color: 0xFFFF00,
        transparent: true,
        opacity: 0.8
      });
      this.focusIndicator = new THREE.Mesh(indicatorGeometry, indicatorMaterial);
      this.feedbackGroup.add(this.focusIndicator);
    }
    
    // Position indicator around focused element
    const boundingBox = element.boundingBox;
    const center = boundingBox.getCenter(new THREE.Vector3());
    const size = boundingBox.getSize(new THREE.Vector3()).length();
    
    this.focusIndicator.position.copy(center);
    this.focusIndicator.scale.setScalar(size * 0.5);
    this.focusIndicator.visible = true;
  }

  hideFocusIndicator() {
    if (this.focusIndicator) {
      this.focusIndicator.visible = false;
    }
  }

  announceToScreenReader(message) {
    if (this.ariaLiveRegion) {
      this.ariaLiveRegion.textContent = message;
    }
  }

  triggerProximitySound(level) {
    // This would integrate with an audio system
    console.log(`🔊 Proximity sound triggered: ${level}`);
  }

  // Quality management
  setQuality(newQuality) {
    if (QUALITY_SETTINGS[newQuality]) {
      this.options.quality = newQuality;
      this.quality = QUALITY_SETTINGS[newQuality];
      
      // Adjust max pulses based on quality
      const newMaxPulses = this.quality.effects?.maxParticles || 20;
      if (newMaxPulses !== this.maxPulses) {
        this.maxPulses = newMaxPulses;
        this.adjustPulsePool();
      }
      
      console.log(`🖱️ Portal Interactions quality updated: ${newQuality}`);
    }
  }

  adjustPulsePool() {
    // Add or remove pulse objects as needed
    while (this.pulsePool.length < this.maxPulses) {
      const pulseGeometry = new THREE.SphereGeometry(0.1, 16, 8);
      const pulseMesh = new THREE.Mesh(pulseGeometry, this.feedbackMaterials.energy.clone());
      pulseMesh.visible = false;
      this.feedbackGroup.add(pulseMesh);
      this.pulsePool.push({
        mesh: pulseMesh,
        active: false,
        startTime: 0,
        duration: 1.0,
        startRadius: 0.1,
        endRadius: 2.0,
        origin: new THREE.Vector3()
      });
    }
  }

  // Utility methods
  getInteractableElements() {
    return Array.from(this.interactableElements.values());
  }

  getElementState(elementId) {
    return this.elementStates.get(elementId);
  }

  getHoveredElement() {
    return this.hoveredElement;
  }

  getProximityLevel() {
    return this.proximityLevel;
  }

  getPerformanceMetrics() {
    return { ...this.performanceMetrics };
  }

  // Event system
  addEventListener(type, callback) {
    switch (type) {
      case 'element-hovered':
        this.onElementHovered = callback;
        break;
      case 'element-clicked':
        this.onElementClicked = callback;
        break;
      case 'proximity-changed':
        this.onProximityChanged = callback;
        break;
      case 'energy-pulse':
        this.onEnergyPulse = callback;
        break;
      case 'gesture-detected':
        this.onGestureDetected = callback;
        break;
    }
    
    return () => this.removeEventListener(type);
  }

  removeEventListener(type) {
    switch (type) {
      case 'element-hovered':
        this.onElementHovered = null;
        break;
      case 'element-clicked':
        this.onElementClicked = null;
        break;
      case 'proximity-changed':
        this.onProximityChanged = null;
        break;
      case 'energy-pulse':
        this.onEnergyPulse = null;
        break;
      case 'gesture-detected':
        this.onGestureDetected = null;
        break;
    }
  }

  // Debug methods
  getDebugInfo() {
    return {
      hoveredElement: this.hoveredElement?.id || 'none',
      isInteracting: this.isInteracting,
      proximityLevel: this.proximityLevel,
      activePulses: this.energyPulses.length,
      gestureTracking: this.gestureTracker.isTracking,
      currentFocus: this.currentFocusIndex,
      elementStates: Object.fromEntries(this.elementStates),
      performanceMetrics: this.performanceMetrics
    };
  }

  // Cleanup
  dispose() {
    console.log('🧹 Disposing Portal Interactions System...');
    
    // Remove event listeners
    const canvas = this.renderer.domElement;
    if (canvas) {
      canvas.removeEventListener('mousemove', this.boundMouseMove);
      canvas.removeEventListener('mousedown', this.boundMouseDown);
      canvas.removeEventListener('mouseup', this.boundMouseUp);
      canvas.removeEventListener('click', this.boundClick);
      canvas.removeEventListener('touchstart', this.boundTouchStart);
      canvas.removeEventListener('touchmove', this.boundTouchMove);
      canvas.removeEventListener('touchend', this.boundTouchEnd);
      
      if (this.boundPointerMove) {
        canvas.removeEventListener('pointermove', this.boundPointerMove);
      }
    }
    
    if (this.boundKeyDown) {
      document.removeEventListener('keydown', this.boundKeyDown);
    }
    
    // Dispose materials
    Object.values(this.feedbackMaterials).forEach(material => material.dispose());
    
    // Remove feedback group from scene
    if (this.scene && this.feedbackGroup) {
      this.scene.remove(this.feedbackGroup);
    }
    
    // Clean up accessibility elements
    if (this.ariaLiveRegion && this.ariaLiveRegion.parentNode) {
      this.ariaLiveRegion.parentNode.removeChild(this.ariaLiveRegion);
    }
    
    // Clear references
    this.interactableElements.clear();
    this.elementStates.clear();
    this.energyPulses = [];
    this.pulsePool = [];
    
    console.log('✅ Portal Interactions System disposed');
  }
}

export default PortalInteractions;