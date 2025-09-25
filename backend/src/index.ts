import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { logger } from './utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { getAIServiceInfo, testAIConnection } from './ai/service';
import { checkDatabaseConnection } from './db';

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Hong Kong Travel Assistant API'
  });
});

// Import API routes
import { chatRoutes, itineraryRoutes, feedbackRoutes } from './routes';

// API routes
app.use('/api/chat', chatRoutes);
app.use('/api/itinerary', itineraryRoutes);
app.use('/api/feedback', feedbackRoutes);

// API info endpoint
app.get('/api', (req, res) => {
  res.json({ 
    message: 'Hong Kong Travel Assistant API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      chat: {
        message: 'POST /api/chat/message',
        history: 'GET /api/chat/history/:sessionId'
      },
      itinerary: {
        generate: 'POST /api/itinerary/generate',
        get: 'GET /api/itinerary/:id',
        update: 'PUT /api/itinerary/:id',
        suggestions: 'GET /api/itinerary/activities/suggestions'
      },
      feedback: {
        submit: 'POST /api/feedback',
        activity: 'GET /api/feedback/activity/:activityId',
        session: 'GET /api/feedback/session/:sessionId',
        update: 'PUT /api/feedback/:feedbackId',
        delete: 'DELETE /api/feedback/:feedbackId'
      }
    }
  });
});

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.originalUrl 
  });
});

app.listen(PORT, async () => {
  logger.info(`🚀 Hong Kong Travel Assistant API running on port ${PORT}`);
  logger.info(`📍 Health check: http://localhost:${PORT}/health`);
  
  // Test database connection on startup
  try {
    const dbConnected = await checkDatabaseConnection();
    if (dbConnected) {
      logger.info('✅ Database connection successful');
    } else {
      logger.warn('⚠️  Database connection failed - some features may not work');
      logger.warn('   Check your DATABASE_URL in .env file');
    }
  } catch (error) {
    logger.warn('⚠️  Database connection error', { 
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    logger.warn('   The server will start but database features may not work');
  }
  
  // Test AI service configuration on startup
  try {
    const serviceInfo = getAIServiceInfo();
    
    if (serviceInfo.configured) {
      logger.info('🤖 AI service configured', {
        type: serviceInfo.type,
        model: serviceInfo.model,
        customEndpoint: serviceInfo.customEndpoint
      });
      
      // Test the connection
      const connectionTest = await testAIConnection();
      if (connectionTest) {
        logger.info('✅ AI service ready and tested successfully');
      } else {
        logger.warn('⚠️  AI service configured but connection test failed');
      }
    } else {
      logger.warn('⚠️  AI service not configured - using fallback responses');
      logger.warn('   Set ANTHROPIC_API_KEY or AWS credentials in .env file to enable AI features');
      logger.warn('   See setup guides for detailed instructions');
    }
  } catch (error) {
    logger.warn('⚠️  AI service configuration error', { 
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    logger.warn('   The server will start but AI features may not work');
  }
});

export default app;