/**
 * Vercel Integration Layer
 * THE37thMOVE Cosmic Portal - WebGL Foundation
 * 
 * Seamlessly integrates WebGL cosmic portal with existing Vercel/Supabase architecture
 * Preserves AI gallery system while adding 3D portal navigation
 */

import { supabase } from '../../src/services/supabaseClient.js';

export class VercelIntegration {
    constructor(webglFoundation, options = {}) {
        this.webglFoundation = webglFoundation;
        this.options = {
            preserveExistingRoutes: true,
            enableAnalytics: true,
            enableErrorTracking: true,
            trackPerformanceMetrics: true,
            ...options
        };
        
        // Integration state
        this.isInitialized = false;
        this.sessionToken = null;
        this.analyticsData = {
            portalInteractions: 0,
            averageFrameRate: 0,
            qualityAdjustments: 0,
            errorCount: 0
        };
        
        // API endpoints
        this.apiEndpoints = {
            conversation: '/api/conversation',
            analytics: '/api/portal-analytics',
            errorTracking: '/api/portal-errors'
        };
        
        this.init();
    }
    
    async init() {
        try {
            console.log('🔗 Vercel Integration: Initializing connection to existing systems...');
            
            // Get or create session token
            await this.initializeSession();
            
            // Set up analytics tracking
            if (this.options.enableAnalytics) {
                this.setupAnalyticsTracking();
            }
            
            // Set up error tracking
            if (this.options.enableErrorTracking) {
                this.setupErrorTracking();
            }
            
            // Set up performance monitoring integration
            if (this.options.trackPerformanceMetrics) {
                this.setupPerformanceTracking();
            }
            
            // Preserve existing API functionality
            if (this.options.preserveExistingRoutes) {
                this.preserveExistingRoutes();
            }
            
            this.isInitialized = true;
            console.log('✅ Vercel Integration: Successfully connected to existing architecture');
            
        } catch (error) {
            console.error('❌ Vercel Integration: Failed to initialize', error);
            throw error;
        }
    }
    
    async initializeSession() {
        try {
            // Try to get existing session from localStorage
            this.sessionToken = localStorage.getItem('portal_session_token');
            
            if (!this.sessionToken) {
                // Generate new session token
                this.sessionToken = `portal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                localStorage.setItem('portal_session_token', this.sessionToken);
            }
            
            // Update or create session in Supabase
            await this.updateSessionInDatabase();
            
            console.log('🎟️ Session initialized:', this.sessionToken);
            
        } catch (error) {
            console.error('❌ Session initialization failed:', error);
            // Fall back to local session without database
            this.sessionToken = `local_${Date.now()}`;
        }
    }
    
    async updateSessionInDatabase() {
        try {
            // Check if session exists
            const { data: existingSession } = await supabase
                .from('user_sessions')
                .select('*')
                .eq('session_token', this.sessionToken)
                .single();
            
            if (existingSession) {
                // Update existing session
                await supabase
                    .from('user_sessions')
                    .update({
                        last_active: new Date().toISOString(),
                        portal_interactions: (existingSession.portal_interactions || 0) + 1
                    })
                    .eq('session_token', this.sessionToken);
            } else {
                // Create new session
                await supabase
                    .from('user_sessions')
                    .insert({
                        session_token: this.sessionToken,
                        first_visit: new Date().toISOString(),
                        last_active: new Date().toISOString(),
                        total_conversations: 0,
                        portal_interactions: 1,
                        device_type: this.webglFoundation.getDeviceCapabilities().deviceType,
                        quality_level: this.webglFoundation.getQualityLevel()
                    });
            }
            
        } catch (error) {
            console.warn('⚠️ Database session update failed:', error);
        }
    }
    
    setupAnalyticsTracking() {
        console.log('📊 Setting up portal analytics tracking...');
        
        // Track portal interactions
        this.webglFoundation.addUpdateCallback(() => {
            this.analyticsData.portalInteractions++;
        });
        
        // Track frame rate
        if (this.webglFoundation.performanceMonitor) {
            const monitor = this.webglFoundation.performanceMonitor;
            
            setInterval(() => {
                this.analyticsData.averageFrameRate = monitor.getAverageFPS();
            }, 5000);
        }
        
        // Track quality adjustments
        this.webglFoundation.container.addEventListener('webgl-qualityChanged', (event) => {
            this.analyticsData.qualityAdjustments++;
            this.trackQualityChange(event.detail);
        });
        
        // Send analytics periodically
        setInterval(() => {
            this.sendAnalytics();
        }, 30000); // Every 30 seconds
    }
    
    setupErrorTracking() {
        console.log('🚨 Setting up error tracking...');
        
        // Global error handler
        window.addEventListener('error', (event) => {
            if (event.filename && event.filename.includes('webgl')) {
                this.trackError('webgl_error', {
                    message: event.message,
                    filename: event.filename,
                    lineno: event.lineno,
                    colno: event.colno,
                    stack: event.error?.stack
                });
            }
        });
        
        // WebGL-specific error tracking
        this.webglFoundation.container.addEventListener('webgl-error', (event) => {
            this.trackError('webgl_runtime_error', event.detail);
        });
        
        // Performance issues
        if (this.webglFoundation.performanceMonitor) {
            this.webglFoundation.performanceMonitor.options.onPerformanceIssue = (issue) => {
                this.trackError('performance_issue', issue);
            };
        }
    }
    
    setupPerformanceTracking() {
        console.log('⚡ Setting up performance metrics tracking...');
        
        // Track WebGL initialization time
        const initStart = performance.now();
        this.webglFoundation.container.addEventListener('webgl-assetsLoaded', () => {
            const initTime = performance.now() - initStart;
            this.trackMetric('initialization_time', initTime);
        });
        
        // Track memory usage
        setInterval(() => {
            if ('memory' in performance) {
                this.trackMetric('memory_usage', {
                    used: performance.memory.usedJSHeapSize,
                    total: performance.memory.totalJSHeapSize,
                    limit: performance.memory.jsHeapSizeLimit
                });
            }
        }, 60000); // Every minute
    }
    
    preserveExistingRoutes() {
        console.log('🛡️ Preserving existing API routes...');
        
        // Ensure conversation API remains accessible
        this.validateApiEndpoint('/api/conversation');
        
        // Add portal-specific enhancements to existing functionality
        this.enhanceConversationAPI();
    }
    
    async validateApiEndpoint(endpoint) {
        try {
            const response = await fetch(endpoint, {
                method: 'OPTIONS',
                headers: {
                    'X-Portal-Integration': 'true'
                }
            });
            
            if (response.ok) {
                console.log(`✅ API endpoint validated: ${endpoint}`);
            } else {
                console.warn(`⚠️ API endpoint may have issues: ${endpoint}`);
            }
        } catch (error) {
            console.warn(`⚠️ Could not validate API endpoint: ${endpoint}`, error);
        }
    }
    
    enhanceConversationAPI() {
        // Add portal context to conversation requests
        const originalFetch = window.fetch;
        
        window.fetch = function(...args) {
            const [url, options] = args;
            
            // Enhance conversation API calls with portal context
            if (url.includes('/api/conversation')) {
                const enhancedOptions = {
                    ...options,
                    headers: {
                        ...options?.headers,
                        'X-Portal-Session': this.sessionToken,
                        'X-Portal-Quality': this.webglFoundation.getQualityLevel(),
                        'X-Portal-Device': this.webglFoundation.getDeviceCapabilities().deviceType
                    }
                };
                
                return originalFetch(url, enhancedOptions);
            }
            
            return originalFetch(...args);
        }.bind(this);
    }
    
    // Analytics methods
    async sendAnalytics() {
        if (!this.options.enableAnalytics) return;
        
        try {
            const analyticsPayload = {
                session_token: this.sessionToken,
                timestamp: new Date().toISOString(),
                metrics: {
                    ...this.analyticsData,
                    current_quality: this.webglFoundation.getQualityLevel(),
                    device_capabilities: this.webglFoundation.getDeviceCapabilities(),
                    performance_stats: this.webglFoundation.performanceMonitor?.getStats()
                }
            };
            
            // Send to Supabase
            await supabase
                .from('portal_analytics')
                .insert(analyticsPayload);
                
            console.log('📈 Analytics sent successfully');
            
        } catch (error) {
            console.warn('⚠️ Analytics sending failed:', error);
        }
    }
    
    trackQualityChange(qualityChangeData) {
        const eventData = {
            session_token: this.sessionToken,
            timestamp: new Date().toISOString(),
            event_type: 'quality_change',
            data: qualityChangeData
        };
        
        // Store locally and batch send
        this.queueAnalyticsEvent(eventData);
    }
    
    trackError(errorType, errorData) {
        this.analyticsData.errorCount++;
        
        const errorEvent = {
            session_token: this.sessionToken,
            timestamp: new Date().toISOString(),
            error_type: errorType,
            error_data: errorData,
            device_info: this.webglFoundation.getDeviceCapabilities(),
            quality_level: this.webglFoundation.getQualityLevel()
        };
        
        // Send immediately for errors
        this.sendErrorReport(errorEvent);
    }
    
    trackMetric(metricName, metricValue) {
        const metricEvent = {
            session_token: this.sessionToken,
            timestamp: new Date().toISOString(),
            metric_name: metricName,
            metric_value: metricValue
        };
        
        this.queueAnalyticsEvent(metricEvent);
    }
    
    async sendErrorReport(errorEvent) {
        try {
            await supabase
                .from('portal_errors')
                .insert(errorEvent);
                
            console.log('🚨 Error report sent');
        } catch (error) {
            console.error('❌ Error reporting failed:', error);
        }
    }
    
    queueAnalyticsEvent(event) {
        // Get existing queue
        let queue = JSON.parse(localStorage.getItem('portal_analytics_queue') || '[]');
        
        // Add new event
        queue.push(event);
        
        // Limit queue size
        if (queue.length > 100) {
            queue = queue.slice(-100);
        }
        
        // Store updated queue
        localStorage.setItem('portal_analytics_queue', JSON.stringify(queue));
    }
    
    async flushAnalyticsQueue() {
        try {
            const queue = JSON.parse(localStorage.getItem('portal_analytics_queue') || '[]');
            
            if (queue.length === 0) return;
            
            // Send queued events
            await supabase
                .from('portal_events')
                .insert(queue);
            
            // Clear queue
            localStorage.removeItem('portal_analytics_queue');
            
            console.log(`📊 Flushed ${queue.length} queued analytics events`);
            
        } catch (error) {
            console.warn('⚠️ Analytics queue flush failed:', error);
        }
    }
    
    // Portal-specific API methods
    async sendPortalInteraction(interactionType, interactionData) {
        try {
            const interactionEvent = {
                session_token: this.sessionToken,
                interaction_type: interactionType,
                interaction_data: interactionData,
                timestamp: new Date().toISOString(),
                quality_level: this.webglFoundation.getQualityLevel()
            };
            
            await supabase
                .from('portal_interactions')
                .insert(interactionEvent);
                
            console.log(`🎯 Portal interaction tracked: ${interactionType}`);
            
        } catch (error) {
            console.warn('⚠️ Portal interaction tracking failed:', error);
        }
    }
    
    async getPortalConfiguration() {
        try {
            const { data: config } = await supabase
                .from('portal_config')
                .select('*')
                .eq('active', true)
                .single();
            
            return config || {};
        } catch (error) {
            console.warn('⚠️ Portal configuration fetch failed:', error);
            return {};
        }
    }
    
    async updatePortalPreferences(preferences) {
        try {
            await supabase
                .from('user_portal_preferences')
                .upsert({
                    session_token: this.sessionToken,
                    preferences: preferences,
                    updated_at: new Date().toISOString()
                });
                
            console.log('✅ Portal preferences updated');
            
        } catch (error) {
            console.warn('⚠️ Portal preferences update failed:', error);
        }
    }
    
    // Integration with existing AI gallery system
    async getGalleryIntegrationData() {
        try {
            const { data: artworks } = await supabase
                .from('gallery_items')
                .select('id, title, image_url, personality_id')
                .eq('active', true)
                .limit(20);
            
            const { data: personalities } = await supabase
                .from('artwork_personalities')
                .select('id, personality_data')
                .in('id', artworks?.map(a => a.personality_id) || []);
            
            return {
                artworks: artworks || [],
                personalities: personalities || []
            };
        } catch (error) {
            console.warn('⚠️ Gallery integration data fetch failed:', error);
            return { artworks: [], personalities: [] };
        }
    }
    
    // Utility methods
    getSessionToken() {
        return this.sessionToken;
    }
    
    isIntegrationActive() {
        return this.isInitialized;
    }
    
    getAnalyticsData() {
        return { ...this.analyticsData };
    }
    
    // Cleanup methods
    async dispose() {
        // Flush any remaining analytics
        await this.flushAnalyticsQueue();
        
        // Send final session update
        try {
            await supabase
                .from('user_sessions')
                .update({
                    last_active: new Date().toISOString(),
                    session_ended: new Date().toISOString()
                })
                .eq('session_token', this.sessionToken);
        } catch (error) {
            console.warn('⚠️ Final session update failed:', error);
        }
        
        console.log('🧹 Vercel integration disposed');
    }
    
    // Static utility methods
    static async checkVercelEnvironment() {
        try {
            // Check if we're running in Vercel environment
            const isVercel = process.env.VERCEL === '1' || 
                           window.location.hostname.includes('vercel.app') ||
                           window.location.hostname.includes('.vercel.app');
            
            return {
                isVercel,
                environment: process.env.NODE_ENV || 'development',
                region: process.env.VERCEL_REGION || 'unknown'
            };
        } catch (error) {
            return {
                isVercel: false,
                environment: 'development',
                region: 'unknown'
            };
        }
    }
    
    static async testSupabaseConnection() {
        try {
            const { data, error } = await supabase
                .from('user_sessions')
                .select('count')
                .limit(1);
            
            return { connected: !error, error };
        } catch (error) {
            return { connected: false, error };
        }
    }
}

export default VercelIntegration;