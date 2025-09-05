/**
 * Quality Settings Configuration
 * THE37thMOVE Cosmic Portal - WebGL Foundation
 * 
 * Device-specific quality profiles for optimal performance
 * Balances visual fidelity with performance requirements
 */

// Simple quality settings object for direct access
export const QUALITY_SETTINGS = {
  low: {
    antialias: false,
    shadows: false,
    shadowMapSize: 512,
    maxPixelRatio: 1.5,
    dynamicLights: 2,
    particleCount: 250,
    textureResolution: 512,
    postProcessing: false,
    bloom: false
  },
  medium: {
    antialias: true,
    shadows: true,
    shadowMapSize: 1024,
    maxPixelRatio: 2.0,
    dynamicLights: 4,
    particleCount: 500,
    textureResolution: 1024,
    postProcessing: true,
    bloom: true
  },
  high: {
    antialias: true,
    shadows: true,
    shadowMapSize: 2048,
    maxPixelRatio: 2.5,
    dynamicLights: 6,
    particleCount: 1000,
    textureResolution: 1024,
    postProcessing: true,
    bloom: true
  }
};

export class QualitySettings {
    constructor(deviceCapabilities) {
        this.deviceCapabilities = deviceCapabilities;
        this.qualityProfiles = this.initializeQualityProfiles();
        this.currentProfile = this.determineOptimalProfile();
        
        console.log(`🎛️ Quality Settings: Using '${this.currentProfile}' profile`);
    }
    
    initializeQualityProfiles() {
        return {
            // Minimal quality for low-end devices
            minimal: {
                name: 'Minimal',
                description: 'Basic cosmic portal with essential effects only',
                render: {
                    pixelRatio: 1.0,
                    antialias: false,
                    shadows: false,
                    shadowMapSize: 512,
                    maxLights: 2,
                    maxPixelRatio: 1.0
                },
                geometry: {
                    portalRings: 3,
                    ringSegments: 16,
                    particleCount: 100,
                    maxPolygons: 5000
                },
                materials: {
                    textureResolution: 256,
                    normalMaps: false,
                    specularMaps: false,
                    environmentMaps: false,
                    mipmaps: false
                },
                effects: {
                    postProcessing: false,
                    bloom: false,
                    godRays: false,
                    motionBlur: false,
                    screenSpaceReflections: false,
                    particleEffects: 'minimal'
                },
                animation: {
                    targetFPS: 30,
                    interpolationSteps: 2,
                    morphTargets: false,
                    skinnedMeshes: false
                }
            },
            
            // Low quality for budget mobile devices
            low: {
                name: 'Low',
                description: 'Optimized for mobile and older hardware',
                render: {
                    pixelRatio: Math.min(window.devicePixelRatio, 1.5),
                    antialias: false,
                    shadows: false,
                    shadowMapSize: 1024,
                    maxLights: 3,
                    maxPixelRatio: 1.5
                },
                geometry: {
                    portalRings: 4,
                    ringSegments: 24,
                    particleCount: 250,
                    maxPolygons: 10000
                },
                materials: {
                    textureResolution: 512,
                    normalMaps: false,
                    specularMaps: true,
                    environmentMaps: false,
                    mipmaps: true
                },
                effects: {
                    postProcessing: false,
                    bloom: false,
                    godRays: false,
                    motionBlur: false,
                    screenSpaceReflections: false,
                    particleEffects: 'basic'
                },
                animation: {
                    targetFPS: 30,
                    interpolationSteps: 4,
                    morphTargets: false,
                    skinnedMeshes: true
                }
            },
            
            // Medium quality for mid-range devices
            medium: {
                name: 'Medium',
                description: 'Balanced quality and performance',
                render: {
                    pixelRatio: Math.min(window.devicePixelRatio, 2.0),
                    antialias: true,
                    shadows: true,
                    shadowMapSize: 1024,
                    maxLights: 4,
                    maxPixelRatio: 2.0
                },
                geometry: {
                    portalRings: 5,
                    ringSegments: 32,
                    particleCount: 500,
                    maxPolygons: 25000
                },
                materials: {
                    textureResolution: 1024,
                    normalMaps: true,
                    specularMaps: true,
                    environmentMaps: true,
                    mipmaps: true
                },
                effects: {
                    postProcessing: true,
                    bloom: true,
                    godRays: false,
                    motionBlur: false,
                    screenSpaceReflections: false,
                    particleEffects: 'enhanced'
                },
                animation: {
                    targetFPS: 60,
                    interpolationSteps: 8,
                    morphTargets: true,
                    skinnedMeshes: true
                }
            },
            
            // High quality for powerful devices
            high: {
                name: 'High',
                description: 'Rich visual effects for capable hardware',
                render: {
                    pixelRatio: Math.min(window.devicePixelRatio, 2.5),
                    antialias: true,
                    shadows: true,
                    shadowMapSize: 2048,
                    maxLights: 6,
                    maxPixelRatio: 2.5
                },
                geometry: {
                    portalRings: 6,
                    ringSegments: 48,
                    particleCount: 1000,
                    maxPolygons: 50000
                },
                materials: {
                    textureResolution: 1024,
                    normalMaps: true,
                    specularMaps: true,
                    environmentMaps: true,
                    mipmaps: true
                },
                effects: {
                    postProcessing: true,
                    bloom: true,
                    godRays: true,
                    motionBlur: false,
                    screenSpaceReflections: true,
                    particleEffects: 'full'
                },
                animation: {
                    targetFPS: 60,
                    interpolationSteps: 16,
                    morphTargets: true,
                    skinnedMeshes: true
                }
            },
            
            // Ultra quality for high-end desktop
            ultra: {
                name: 'Ultra',
                description: 'Maximum quality for high-end systems',
                render: {
                    pixelRatio: Math.min(window.devicePixelRatio, 3.0),
                    antialias: true,
                    shadows: true,
                    shadowMapSize: 4096,
                    maxLights: 8,
                    maxPixelRatio: 3.0
                },
                geometry: {
                    portalRings: 8,
                    ringSegments: 64,
                    particleCount: 2000,
                    maxPolygons: 100000
                },
                materials: {
                    textureResolution: 2048,
                    normalMaps: true,
                    specularMaps: true,
                    environmentMaps: true,
                    mipmaps: true
                },
                effects: {
                    postProcessing: true,
                    bloom: true,
                    godRays: true,
                    motionBlur: true,
                    screenSpaceReflections: true,
                    particleEffects: 'premium'
                },
                animation: {
                    targetFPS: 60,
                    interpolationSteps: 32,
                    morphTargets: true,
                    skinnedMeshes: true
                }
            }
        };
    }
    
    determineOptimalProfile() {
        if (!this.deviceCapabilities) {
            console.warn('⚠️ No device capabilities provided, using medium quality');
            return 'medium';
        }
        
        const caps = this.deviceCapabilities;
        let qualityScore = 0;
        
        // Device type scoring (40 points max)
        if (caps.deviceType === 'desktop') qualityScore += 40;
        else if (caps.deviceType === 'tablet') qualityScore += 20;
        else qualityScore += 10; // mobile
        
        // Performance tier scoring (30 points max)
        if (caps.performanceTier === 'high') qualityScore += 30;
        else if (caps.performanceTier === 'medium') qualityScore += 20;
        else qualityScore += 10;
        
        // WebGL version scoring (15 points max)
        if (caps.webglVersion >= 2) qualityScore += 15;
        else if (caps.webglVersion >= 1) qualityScore += 10;
        
        // Memory scoring (10 points max)
        if (caps.estimatedMemory?.jsHeapSizeLimit > 2000000000) qualityScore += 10; // >2GB
        else if (caps.estimatedMemory?.jsHeapSizeLimit > 1000000000) qualityScore += 7; // >1GB
        else if (caps.estimatedMemory?.jsHeapSizeLimit > 500000000) qualityScore += 4; // >500MB
        
        // Hardware concurrency scoring (5 points max)
        if (caps.hardwareConcurrency >= 8) qualityScore += 5;
        else if (caps.hardwareConcurrency >= 4) qualityScore += 3;
        else if (caps.hardwareConcurrency >= 2) qualityScore += 1;
        
        // Additional considerations
        if (caps.maxTextureSize >= 4096) qualityScore += 5;
        else if (caps.maxTextureSize >= 2048) qualityScore += 3;
        
        if (caps.webglExtensions?.key?.floatTextures) qualityScore += 3;
        if (caps.webglExtensions?.key?.instancedArrays) qualityScore += 2;
        
        // Network-based adjustments
        if (caps.connectionType?.effectiveType === 'slow-2g' || 
            caps.connectionType?.effectiveType === '2g') {
            qualityScore -= 10;
        }
        
        if (caps.connectionType?.saveData) {
            qualityScore -= 5;
        }
        
        // Determine quality level based on total score
        console.log(`📊 Quality calculation: ${qualityScore} points for ${caps.deviceType} ${caps.performanceTier}`);
        
        if (qualityScore >= 85) return 'ultra';
        if (qualityScore >= 70) return 'high';
        if (qualityScore >= 50) return 'medium';
        if (qualityScore >= 30) return 'low';
        return 'minimal';
    }
    
    // Get current quality level
    getQualityLevel() {
        return this.currentProfile;
    }
    
    // Get current quality profile
    getProfile(qualityLevel = null) {
        const level = qualityLevel || this.currentProfile;
        return this.qualityProfiles[level] || this.qualityProfiles['medium'];
    }
    
    // Get render configuration
    getRenderConfig(qualityLevel = null) {
        return this.getProfile(qualityLevel).render;
    }
    
    // Get geometry configuration  
    getGeometryConfig(qualityLevel = null) {
        return this.getProfile(qualityLevel).geometry;
    }
    
    // Get materials configuration
    getMaterialsConfig(qualityLevel = null) {
        return this.getProfile(qualityLevel).materials;
    }
    
    // Get effects configuration
    getEffectsConfig(qualityLevel = null) {
        return this.getProfile(qualityLevel).effects;
    }
    
    // Get animation configuration
    getAnimationConfig(qualityLevel = null) {
        return this.getProfile(qualityLevel).animation;
    }
    
    // Feature support checks
    supportsPostProcessing(qualityLevel = null) {
        return this.getProfile(qualityLevel).effects.postProcessing;
    }
    
    supportsShadows(qualityLevel = null) {
        return this.getProfile(qualityLevel).render.shadows;
    }
    
    supportsBloom(qualityLevel = null) {
        return this.getProfile(qualityLevel).effects.bloom;
    }
    
    supportsGodRays(qualityLevel = null) {
        return this.getProfile(qualityLevel).effects.godRays;
    }
    
    supportsSSR(qualityLevel = null) {
        return this.getProfile(qualityLevel).effects.screenSpaceReflections;
    }
    
    // Dynamic quality adjustment
    setQualityLevel(newLevel) {
        if (this.qualityProfiles[newLevel]) {
            const oldLevel = this.currentProfile;
            this.currentProfile = newLevel;
            
            console.log(`🎛️ Quality changed: ${oldLevel} → ${newLevel}`);
            return true;
        } else {
            console.warn(`⚠️ Invalid quality level: ${newLevel}`);
            return false;
        }
    }
    
    // Get recommended settings for specific features
    getParticleSettings(qualityLevel = null) {
        const config = this.getGeometryConfig(qualityLevel);
        const effects = this.getEffectsConfig(qualityLevel);
        
        return {
            count: config.particleCount,
            size: effects.particleEffects === 'premium' ? 2.0 : 
                  effects.particleEffects === 'full' ? 1.5 :
                  effects.particleEffects === 'enhanced' ? 1.2 : 1.0,
            opacity: effects.particleEffects === 'minimal' ? 0.6 : 0.8,
            blending: effects.particleEffects === 'minimal' ? 'normal' : 'additive',
            texture: effects.particleEffects === 'premium' || effects.particleEffects === 'full'
        };
    }
    
    getPortalRingSettings(qualityLevel = null) {
        const config = this.getGeometryConfig(qualityLevel);
        const materials = this.getMaterialsConfig(qualityLevel);
        
        return {
            ringCount: config.portalRings,
            segments: config.ringSegments,
            textureResolution: materials.textureResolution,
            normalMaps: materials.normalMaps,
            specularMaps: materials.specularMaps,
            environmentMaps: materials.environmentMaps
        };
    }
    
    getLightingSettings(qualityLevel = null) {
        const render = this.getRenderConfig(qualityLevel);
        const effects = this.getEffectsConfig(qualityLevel);
        
        return {
            maxLights: render.maxLights,
            shadows: render.shadows,
            shadowMapSize: render.shadowMapSize,
            godRays: effects.godRays,
            volumetricFog: effects.particleEffects === 'premium' || effects.particleEffects === 'full'
        };
    }
    
    // Performance optimization helpers
    shouldReduceQuality(currentFPS, targetFPS) {
        const threshold = targetFPS * 0.85;
        return currentFPS < threshold;
    }
    
    shouldIncreaseQuality(currentFPS, targetFPS) {
        const threshold = targetFPS * 1.1;
        const profile = this.getProfile();
        
        // Don't increase if already at max
        if (this.currentProfile === 'ultra') return false;
        
        // Only increase if we have significant headroom
        return currentFPS > threshold;
    }
    
    getNextLowerQuality() {
        const levels = ['ultra', 'high', 'medium', 'low', 'minimal'];
        const currentIndex = levels.indexOf(this.currentProfile);
        
        if (currentIndex < levels.length - 1) {
            return levels[currentIndex + 1];
        }
        
        return this.currentProfile; // Already at lowest
    }
    
    getNextHigherQuality() {
        const levels = ['minimal', 'low', 'medium', 'high', 'ultra'];
        const currentIndex = levels.indexOf(this.currentProfile);
        
        if (currentIndex < levels.length - 1) {
            return levels[currentIndex + 1];
        }
        
        return this.currentProfile; // Already at highest
    }
    
    // Configuration export for Three.js integration
    getThreeJSConfig(qualityLevel = null) {
        const render = this.getRenderConfig(qualityLevel);
        const materials = this.getMaterialsConfig(qualityLevel);
        const effects = this.getEffectsConfig(qualityLevel);
        
        return {
            renderer: {
                antialias: render.antialias,
                pixelRatio: render.pixelRatio,
                shadowMap: {
                    enabled: render.shadows,
                    type: render.shadows ? 'PCFSoftShadowMap' : null,
                    size: render.shadowMapSize
                }
            },
            materials: {
                textureFilter: materials.mipmaps ? 'trilinear' : 'linear',
                anisotropy: materials.mipmaps ? 4 : 1,
                precision: effects.postProcessing ? 'highp' : 'mediump'
            },
            postProcessing: {
                enabled: effects.postProcessing,
                bloom: effects.bloom,
                fxaa: render.antialias && effects.postProcessing
            }
        };
    }
    
    // Debug and reporting
    generateQualityReport() {
        return {
            timestamp: new Date().toISOString(),
            deviceCapabilities: this.deviceCapabilities,
            currentProfile: this.currentProfile,
            profileConfig: this.getProfile(),
            allProfiles: Object.keys(this.qualityProfiles),
            recommendations: {
                particles: this.getParticleSettings(),
                portal: this.getPortalRingSettings(),
                lighting: this.getLightingSettings()
            }
        };
    }
    
    logCurrentSettings() {
        const profile = this.getProfile();
        
        console.group('🎛️ Quality Settings Report');
        console.log('Profile:', profile.name);
        console.log('Description:', profile.description);
        console.log('Target FPS:', profile.animation.targetFPS);
        console.log('Pixel Ratio:', profile.render.pixelRatio);
        console.log('Shadows:', profile.render.shadows);
        console.log('Post Processing:', profile.effects.postProcessing);
        console.log('Particle Count:', profile.geometry.particleCount);
        console.log('Portal Rings:', profile.geometry.portalRings);
        console.log('Texture Resolution:', profile.materials.textureResolution);
        console.groupEnd();
    }
    
    // Static utility methods
    static getAvailableQualityLevels() {
        return ['minimal', 'low', 'medium', 'high', 'ultra'];
    }
    
    static validateQualityLevel(level) {
        return this.getAvailableQualityLevels().includes(level);
    }
}

export default QualitySettings;