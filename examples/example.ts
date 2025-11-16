/**
 * @thieenlabs/logger - Comprehensive Showcase
 * 
 * This example demonstrates all the powerful features of our logging library
 * in real-world scenarios. Perfect for understanding how to integrate and use
 * the logger in your applications.
 * 
 * 🌟 Features showcased:
 * ✅ Basic & Advanced Configuration
 * ✅ Multiple Output Destinations (Console, File, Custom)
 * ✅ Child Loggers with Context Inheritance
 * ✅ Production-Ready Error Handling
 * ✅ Real-World Integration Patterns
 */

import { Logger, LogLevel, LogData } from '../src';
import { safeStringify, formatTimestamp } from '../src/utils';
import path from 'path';

// 🎨 Beautiful console separators
const separator = (title: string) => {
  console.log('\n' + '═'.repeat(60));
  console.log(`🚀 ${title}`);
  console.log('═'.repeat(60));
};

const subsection = (title: string) => {
  console.log(`\n📌 ${title}`);
  console.log('─'.repeat(40));
};

separator('LOGGER COMPREHENSIVE SHOWCASE');

// ═══════════════════════════════════════════════════════════════
// 🟢 1. QUICK START - Get up and running in seconds
// ═══════════════════════════════════════════════════════════════

subsection('Quick Start - Zero Configuration');

// Simplest possible usage
const quickLogger = new Logger();
quickLogger.info('🎉 Hello World! Logger is ready to use');
quickLogger.warn('⚠️ This is a warning message');
quickLogger.error('❌ This is an error message');

// ═══════════════════════════════════════════════════════════════
// 🟡 2. SMART CONFIGURATION - Powerful yet simple
// ═══════════════════════════════════════════════════════════════

subsection('Smart Configuration');

const configuredLogger = new Logger({
  level: LogLevel.DEBUG,
  colors: true,
  timestamp: true,
  meta: {
    app: 'my-awesome-app',
    version: '2.1.0',
    environment: 'production'
  }
});

configuredLogger.debug('🐛 Debug information for developers');
configuredLogger.info('ℹ️ Application configured successfully');

// ═══════════════════════════════════════════════════════════════
// 🔵 3. MULTIPLE DESTINATIONS - Log everywhere you need
// ═══════════════════════════════════════════════════════════════

subsection('Multiple Output Destinations');

// File + Console logging
const fileLogger = new Logger({
  file: path.join(process.cwd(), 'logs', 'app.log'),
  meta: { module: 'file-demo' }
});

fileLogger.info('📁 This message goes to both console AND file');
fileLogger.error('💾 Perfect for production logging');

// File-only logging (great for sensitive data)
const auditLogger = new Logger({
  file: path.join(process.cwd(), 'logs', 'audit.log'),
  console: false, // Only to file
  meta: { type: 'audit' }
});

auditLogger.info('🔒 Sensitive audit log - file only');

// ═══════════════════════════════════════════════════════════════
// 🟣 4. CUSTOM INTEGRATIONS - Connect to anything
// ═══════════════════════════════════════════════════════════════

subsection('Custom Integrations & Callbacks');

// Database integration simulation
const databaseCallback = async (logData: LogData) => {
  console.log('💾 [DATABASE] Saving log entry...');
  // await database.logs.create(logData); // Your DB integration
  console.log(`   ✓ Saved: ${logData.levelName} - ${logData.formattedMessage}`);
};

// Analytics tracking
const analyticsCallback = (logData: LogData) => {
  if (logData.level >= LogLevel.ERROR) {
    console.log('📊 [ANALYTICS] Error tracked for monitoring');
  }
};

// Slack notification for critical errors
const slackNotifier = async (logData: LogData) => {
  if (logData.level >= LogLevel.ERROR) {
    console.log('📱 [SLACK] Critical error alert sent to team');
    // await slack.send(`🚨 ${logData.formattedMessage}`);
  }
};

// Multi-integration logger
const productionLogger = new Logger({
  level: LogLevel.INFO,
  meta: { service: 'user-management', datacenter: 'us-east-1' },
  onLog: [databaseCallback, analyticsCallback, slackNotifier]
});

productionLogger.info('👤 User registration completed');
productionLogger.error('🚨 Payment processing failed - immediate attention needed');

// ═══════════════════════════════════════════════════════════════
// 🟠 5. MICROSERVICES PATTERN - Perfect for distributed systems
// ═══════════════════════════════════════════════════════════════

subsection('Microservices & Child Loggers');

// Main application logger
const appLogger = new Logger({
  meta: {
    app: 'ecommerce-platform',
    version: '3.2.1',
    deployment: 'production',
    cluster: 'us-east-1a'
  }
});

// Service-specific loggers (inherit parent context)
const userService = appLogger.child({
  service: 'user-management',
  port: 3001
});

const orderService = appLogger.child({
  service: 'order-processing',
  port: 3002
});

const paymentService = appLogger.child({
  service: 'payment-gateway',
  port: 3003
});

// Demonstrate inherited context
userService.info('🔐 User authentication successful', { 
  userId: 'usr_12345',
  loginMethod: 'oauth2'
});

orderService.warn('📦 High order volume detected', {
  currentOrders: 1250,
  threshold: 1000
});

paymentService.error('💳 Payment gateway timeout', {
  gateway: 'stripe',
  amount: 299.99,
  currency: 'USD',
  retryAttempt: 3
});

// Request-specific logger (nested context)
const requestLogger = userService.child({
  requestId: 'req_abc123',
  sessionId: 'sess_xyz789',
  userAgent: 'Mozilla/5.0...'
});

requestLogger.info('🌐 Processing user profile update');
requestLogger.debug('📝 Validating input data', {
  fields: ['email', 'phone', 'preferences']
});

// ═══════════════════════════════════════════════════════════════
// 🔴 6. PRODUCTION PATTERNS - Battle-tested approaches
// ═══════════════════════════════════════════════════════════════

subsection('Production-Ready Error Handling');

// Robust error handling example
const robustLogger = new Logger({
  meta: { service: 'critical-service' },
  onLog: [
    // Good callback
    (_logData) => {
      console.log('✅ [MONITORING] Log processed successfully');
    },
    
    // Callback that might fail
    () => {
      throw new Error('Simulated callback failure');
    },
    
    // Another good callback (should still work)
    (_logData) => {
      console.log('✅ [BACKUP] Fallback logging system active');
    }
  ]
});

robustLogger.error('🛡️ System demonstrates graceful error handling');

// Complex object logging with circular reference protection
const complexData = {
  user: { id: 123, name: 'John Doe' },
  metadata: { timestamp: new Date(), location: 'New York' },
  settings: { theme: 'dark', notifications: true }
} as Record<string, unknown>;

// Add circular reference
complexData.self = complexData;

robustLogger.info('🔄 Complex object with circular references', complexData);

// ═══════════════════════════════════════════════════════════════
// 🎯 7. REAL-WORLD SCENARIOS - Practical examples
// ═══════════════════════════════════════════════════════════════

subsection('Real-World Usage Scenarios');

// API Request logging
const apiLogger = appLogger.child({ component: 'api-gateway' });

const simulateApiRequest = () => {
  const requestId = `req_${Date.now()}`;
  const reqLogger = apiLogger.child({ requestId });
  
  reqLogger.info('🌐 Incoming API request', {
    method: 'POST',
    endpoint: '/api/v1/orders',
    userAgent: 'mobile-app/2.1.0',
    ip: '192.168.1.100'
  });
  
  reqLogger.debug('📊 Request validation completed');
  reqLogger.info('✅ Order created successfully', {
    orderId: 'ord_789xyz',
    amount: 149.99,
    processingTime: '245ms'
  });
};

simulateApiRequest();

// Background job logging
const jobLogger = appLogger.child({ component: 'job-processor' });

const simulateBackgroundJob = () => {
  const jobId = `job_${Date.now()}`;
  const bgLogger = jobLogger.child({ jobId, jobType: 'email-campaign' });
  
  bgLogger.info('🔄 Background job started');
  bgLogger.debug('📧 Processing email batch', { batchSize: 1000 });
  bgLogger.warn('⚠️ Some emails bounced', { 
    successful: 987, 
    bounced: 13 
  });
  bgLogger.info('✅ Email campaign completed');
};

simulateBackgroundJob();

// ═══════════════════════════════════════════════════════════════
// 🛠️ 8. UTILITY FUNCTIONS - Advanced usage
// ═══════════════════════════════════════════════════════════════

subsection('Utility Functions & Advanced Features');

// Custom formatting with utilities
const customLogger = new Logger({
  meta: { formatter: 'custom' },
  onLog: (logData) => {
    const customTimestamp = formatTimestamp();
    const safeData = safeStringify(logData.args[0]);
    
    console.log('🎨 [CUSTOM FORMAT]', {
      time: customTimestamp,
      level: logData.levelName,
      message: logData.message,
      data: safeData,
      context: logData.meta
    });
  }
});

customLogger.info('Custom formatted log', {
  feature: 'advanced-formatting',
  complexity: 'high',
  performance: 'optimized'
});

// Dynamic log level adjustment
const dynamicLogger = new Logger({ level: LogLevel.INFO });

dynamicLogger.debug('🤐 This debug message is hidden');
dynamicLogger.info('ℹ️ This info message is visible');

console.log('\n🔧 Changing log level to DEBUG...');
dynamicLogger.setLevel(LogLevel.DEBUG);

dynamicLogger.debug('👁️ Now debug messages are visible!');
console.log(`📊 Current log level: ${LogLevel[dynamicLogger.getLevel()]}`);

// File operations
const fileOpsLogger = new Logger({
  file: path.join(process.cwd(), 'logs', 'operations.log')
});

console.log('📁 File logging enabled - check logs directory');
console.log('🗑️ Clearing old logs...');
fileOpsLogger.clearLogFile();
console.log('✅ Log file cleared');

fileOpsLogger.info('📝 This message will be written to file');
fileOpsLogger.warn('⚠️ File operations working perfectly');

// ═══════════════════════════════════════════════════════════════
// 🎉 FINAL DEMONSTRATION - Everything together
// ═══════════════════════════════════════════════════════════════

separator('COMPLETE INTEGRATION EXAMPLE');

// Ultimate logger combining all features
const ultimateLogger = new Logger({
  level: LogLevel.DEBUG,
  file: path.join(process.cwd(), 'logs', 'ultimate.log'),
  meta: {
    app: 'ultimate-demo',
    version: '1.0.0',
    environment: 'showcase',
    features: ['file-logging', 'callbacks', 'child-loggers', 'error-handling']
  },
  onLog: [
    // Analytics
    (logData) => {
      if (logData.level >= LogLevel.WARN) {
        console.log(`📈 [METRICS] ${logData.levelName} event tracked`);
      }
    },
    
    // Monitoring
    (logData) => {
      console.log(`👀 [MONITOR] Log captured: ${logData.formattedMessage.slice(0, 50)}...`);
    }
  ]
});

// Create specialized loggers for different domains
const authLogger = ultimateLogger.child({ domain: 'authentication' });
const dbLogger = ultimateLogger.child({ domain: 'database' });
const cacheLogger = ultimateLogger.child({ domain: 'cache' });

// Simulate a complete user session
subsection('Complete User Session Simulation');

authLogger.info('🔐 User session started', { sessionId: 'sess_demo123' });

const sessionLogger = authLogger.child({ 
  sessionId: 'sess_demo123',
  userId: 'user_demo456' 
});

sessionLogger.debug('🔍 Validating user permissions');
dbLogger.info('💾 User data retrieved from database');
cacheLogger.debug('⚡ Caching user preferences');

sessionLogger.info('✅ User dashboard loaded successfully', {
  loadTime: '180ms',
  components: ['navbar', 'sidebar', 'dashboard', 'notifications']
});

sessionLogger.warn('⚠️ User approaching session timeout', {
  timeRemaining: '5 minutes',
  lastActivity: '25 minutes ago'
});

authLogger.info('👋 User session ended gracefully');

// ═══════════════════════════════════════════════════════════════
// 🏆 SHOWCASE COMPLETE
// ═══════════════════════════════════════════════════════════════

separator('SHOWCASE COMPLETE');

console.log(`
🎊 Congratulations! You've seen all the amazing features of @thieenlabs/logger

✨ What you've learned:
   • Zero-config quick start for immediate productivity
   • Powerful configuration options for any use case  
   • Multiple output destinations (console, file, custom)
   • Child loggers for perfect context inheritance
   • Production-ready error handling and resilience
   • Real-world integration patterns
   • Advanced utilities for custom formatting
   • Complete microservices logging architecture

🚀 Ready to integrate? 
   npm install @thieenlabs/logger

📚 Need help?
   • Check the README.md for detailed documentation
   • Explore individual example files for specific use cases
   • Visit our GitHub repository for latest updates

💡 Pro Tips:
   • Use child loggers for request/session tracking
   • Combine multiple callbacks for comprehensive logging
   • Set appropriate log levels for different environments
   • Always handle errors gracefully with try-catch blocks

Happy logging! 🎯
`);

// Wait for all async operations to complete
setTimeout(() => {
  process.exit(0);
}, 1000);