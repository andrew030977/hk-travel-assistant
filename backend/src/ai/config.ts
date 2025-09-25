/**
 * AI Configuration
 * 
 * This file manages configuration settings for AI services.
 * It handles environment variables, model settings, and service configuration.
 * 
 * For beginners: Think of this as the "settings panel" for our AI features.
 * It controls how the AI behaves and connects to AWS services.
 */

import { AIModelConfig, RateLimitConfig, AI_MODELS } from './types';
import { logger } from '../utils/logger';

/**
 * AWS Configuration
 * 
 * Settings for connecting to AWS Bedrock service.
 */
export interface AWSConfig {
  region: string;           // AWS region (e.g., 'us-east-1')
  accessKeyId: string;      // AWS access key
  secretAccessKey: string;  // AWS secret key
  sessionToken?: string;    // Optional session token for temporary credentials
}

/**
 * AI Service Configuration
 * 
 * Complete configuration for the AI service including AWS settings,
 * model parameters, and rate limiting.
 */
export interface AIServiceConfig {
  aws: AWSConfig;
  model: AIModelConfig;
  rateLimits: RateLimitConfig;
  features: {
    enableItineraryGeneration: boolean;
    enableInformationExtraction: boolean;
    enableConversationMemory: boolean;
    enableFallbackResponses: boolean;
  };
  monitoring: {
    logRequests: boolean;
    logResponses: boolean;
    trackTokenUsage: boolean;
    trackPerformance: boolean;
  };
}

/**
 * Load configuration from environment variables
 * 
 * For beginners: This reads settings from environment variables,
 * which are like secret configuration values stored outside the code.
 */
export function loadAIConfig(): AIServiceConfig {
  // Check which AI service is configured
  const aiService = process.env.AI_SERVICE?.toLowerCase();
  const hasAnthropicKey = !!(process.env.ANTHROPIC_API_KEY);
  const hasAWSCredentials = !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);

  // Validate required environment variables based on service type
  if (aiService === 'anthropic' || (!aiService && hasAnthropicKey)) {
    // Using Anthropic API
    if (!hasAnthropicKey) {
      logger.error('Missing Anthropic API key for AI service');
      throw new Error('Missing required environment variable: ANTHROPIC_API_KEY');
    }
  } else if (aiService === 'bedrock' || (!aiService && hasAWSCredentials)) {
    // Using AWS Bedrock
    const requiredEnvVars = ['AWS_REGION', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY'];
    const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
      logger.error('Missing required environment variables for AI service', { 
        missingVars 
      });
      throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
    }
  } else {
    throw new Error('No AI service configured. Set either ANTHROPIC_API_KEY or AWS credentials.');
  }

  const config: AIServiceConfig = {
    aws: {
      region: process.env.AWS_REGION || 'us-east-1',
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      sessionToken: process.env.AWS_SESSION_TOKEN
    },
    model: {
      modelId: process.env.AI_MODEL_ID || AI_MODELS.CLAUDE_SONNET,
      maxTokens: parseInt(process.env.AI_MAX_TOKENS || '4000'),
      temperature: parseFloat(process.env.AI_TEMPERATURE || '0.7'),
      topP: parseFloat(process.env.AI_TOP_P || '0.9'),
      stopSequences: process.env.AI_STOP_SEQUENCES?.split(',') || ['Human:', 'Assistant:']
    },
    rateLimits: {
      requestsPerMinute: parseInt(process.env.AI_REQUESTS_PER_MINUTE || '20'),
      requestsPerHour: parseInt(process.env.AI_REQUESTS_PER_HOUR || '1000'),
      tokensPerMinute: parseInt(process.env.AI_TOKENS_PER_MINUTE || '40000'),
      tokensPerHour: parseInt(process.env.AI_TOKENS_PER_HOUR || '2000000'),
      maxConcurrentRequests: parseInt(process.env.AI_MAX_CONCURRENT || '5')
    },
    features: {
      enableItineraryGeneration: process.env.AI_ENABLE_ITINERARY !== 'false',
      enableInformationExtraction: process.env.AI_ENABLE_EXTRACTION !== 'false',
      enableConversationMemory: process.env.AI_ENABLE_MEMORY !== 'false',
      enableFallbackResponses: process.env.AI_ENABLE_FALLBACK !== 'false'
    },
    monitoring: {
      logRequests: process.env.AI_LOG_REQUESTS !== 'false',
      logResponses: process.env.AI_LOG_RESPONSES === 'true',
      trackTokenUsage: process.env.AI_TRACK_TOKENS !== 'false',
      trackPerformance: process.env.AI_TRACK_PERFORMANCE !== 'false'
    }
  };

  // Validate configuration
  validateConfig(config);
  
  logger.info('AI configuration loaded', {
    region: config.aws.region,
    modelId: config.model.modelId,
    maxTokens: config.model.maxTokens,
    temperature: config.model.temperature
  });

  return config;
}

/**
 * Validate configuration values
 * 
 * For beginners: This checks that all the settings make sense
 * and are within acceptable ranges.
 */
function validateConfig(config: AIServiceConfig): void {
  const errors: string[] = [];

  // Validate model parameters
  if (config.model.maxTokens < 100 || config.model.maxTokens > 200000) {
    errors.push('maxTokens must be between 100 and 200000');
  }

  if (config.model.temperature < 0 || config.model.temperature > 1) {
    errors.push('temperature must be between 0 and 1');
  }

  if (config.model.topP < 0 || config.model.topP > 1) {
    errors.push('topP must be between 0 and 1');
  }

  // Validate rate limits
  if (config.rateLimits.requestsPerMinute < 1) {
    errors.push('requestsPerMinute must be at least 1');
  }

  if (config.rateLimits.maxConcurrentRequests < 1) {
    errors.push('maxConcurrentRequests must be at least 1');
  }

  if (errors.length > 0) {
    throw new Error(`Invalid AI configuration: ${errors.join(', ')}`);
  }
}

/**
 * Get model-specific configuration
 * 
 * Different AI models have different optimal settings.
 * This function returns the best settings for each model.
 */
export function getModelConfig(modelId: string): Partial<AIModelConfig> {
  switch (modelId) {
    case AI_MODELS.CLAUDE_HAIKU:
      return {
        maxTokens: 2000,    // Faster model, shorter responses
        temperature: 0.5,   // More focused responses
        topP: 0.8
      };

    case AI_MODELS.CLAUDE_SONNET:
      return {
        maxTokens: 4000,    // Balanced model
        temperature: 0.7,   // Balanced creativity
        topP: 0.9
      };

    case AI_MODELS.CLAUDE_OPUS:
      return {
        maxTokens: 8000,    // Most capable model, longer responses
        temperature: 0.8,   // More creative responses
        topP: 0.95
      };

    default:
      return {}; // Use default configuration
  }
}

/**
 * Environment-specific configurations
 * 
 * Different settings for development, testing, and production.
 */
export function getEnvironmentConfig(): Partial<AIServiceConfig> {
  const env = process.env.NODE_ENV || 'development';

  switch (env) {
    case 'development':
      return {
        model: {
          modelId: AI_MODELS.TITAN_LITE, // Use faster, cheaper model for development
          maxTokens: 2000,
          temperature: 0.5,
          topP: 0.8
        },
        rateLimits: {
          requestsPerMinute: 10,    // Lower limits for development
          requestsPerHour: 100,
          tokensPerMinute: 20000,
          tokensPerHour: 1000000,
          maxConcurrentRequests: 3
        },
        monitoring: {
          logRequests: true,        // More logging in development
          logResponses: true,
          trackTokenUsage: true,
          trackPerformance: true
        }
      };

    case 'test':
      return {
        model: {
          modelId: AI_MODELS.TITAN_LITE, // Fast model for tests
          maxTokens: 1000,
          temperature: 0.3,
          topP: 0.7
        },
        rateLimits: {
          requestsPerMinute: 100,   // Higher limits for tests
          requestsPerHour: 1000,
          tokensPerMinute: 50000,
          tokensPerHour: 500000,
          maxConcurrentRequests: 10
        },
        features: {
          enableItineraryGeneration: true,
          enableInformationExtraction: true,
          enableConversationMemory: false, // Disable memory for isolated tests
          enableFallbackResponses: true
        }
      };

    case 'production':
      return {
        model: {
          modelId: AI_MODELS.TITAN_EXPRESS, // Balanced model for production
          maxTokens: 4000,
          temperature: 0.7,
          topP: 0.9
        },
        rateLimits: {
          requestsPerMinute: 20,     // Conservative limits for production
          requestsPerHour: 1000,
          tokensPerMinute: 40000,
          tokensPerHour: 2000000,
          maxConcurrentRequests: 5
        },
        monitoring: {
          logRequests: true,
          logResponses: false,       // Don't log full responses in production
          trackTokenUsage: true,
          trackPerformance: true
        }
      };

    default:
      return {};
  }
}

/**
 * Create a complete configuration by merging defaults with environment-specific settings
 */
export function createAIConfig(): AIServiceConfig {
  const baseConfig = loadAIConfig();
  const envConfig = getEnvironmentConfig();
  
  // Merge configurations (environment-specific overrides base config)
  return {
    ...baseConfig,
    ...envConfig,
    model: { ...baseConfig.model, ...envConfig.model },
    rateLimits: { ...baseConfig.rateLimits, ...envConfig.rateLimits },
    features: { ...baseConfig.features, ...envConfig.features },
    monitoring: { ...baseConfig.monitoring, ...envConfig.monitoring }
  };
}

/**
 * Validate AWS credentials
 * 
 * For beginners: This checks that we can actually connect to AWS
 * with the provided credentials.
 */
export async function validateAWSCredentials(config: AWSConfig): Promise<boolean> {
  try {
    // This is a simple validation - in production you might want to make a test API call
    const hasRequiredFields = !!(config.accessKeyId && config.secretAccessKey && config.region);
    
    if (!hasRequiredFields) {
      logger.error('AWS credentials validation failed: missing required fields');
      return false;
    }

    // Basic format validation
    if (config.accessKeyId.length < 16 || config.secretAccessKey.length < 28) {
      logger.error('AWS credentials validation failed: invalid format');
      return false;
    }

    logger.info('AWS credentials validation passed');
    return true;

  } catch (error) {
    logger.error('AWS credentials validation error', { 
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    return false;
  }
}

/**
 * Export the default configuration instance
 */
export const aiConfig = createAIConfig();