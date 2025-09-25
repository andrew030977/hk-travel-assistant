/**
 * AI Service Selector
 * 
 * This file automatically chooses between AWS Bedrock and direct Anthropic API
 * based on configuration and availability.
 * 
 * For beginners: This is like a smart switch that automatically picks
 * the best AI service based on your setup and region.
 */

import { logger } from '../utils/logger';
import { bedrockService } from './bedrock';
import { anthropicService } from './anthropic';
import { 
  AIRequest, 
  AIResponse, 
  ConversationContext,
  ExtractedUserInfo
} from './types';

/**
 * AI Service Interface
 * 
 * Common interface that both Bedrock and Anthropic services implement
 */
export interface AIServiceInterface {
  sendMessage(request: AIRequest): Promise<AIResponse>;
  generateItinerary(
    userMessage: string,
    context: ConversationContext,
    extractedInfo: ExtractedUserInfo
  ): Promise<AIResponse>;
  chatResponse(
    userMessage: string,
    context: ConversationContext,
    extractedInfo: ExtractedUserInfo
  ): Promise<AIResponse>;
  extractUserInfo(
    userMessage: string,
    previousInfo: ExtractedUserInfo
  ): Promise<Partial<ExtractedUserInfo>>;
}

/**
 * AI Service Factory
 * 
 * Automatically selects the appropriate AI service based on configuration
 */
class AIServiceFactory {
  private selectedService: AIServiceInterface | null = null;
  private serviceType: 'bedrock' | 'anthropic' | null = null;

  /**
   * Get the appropriate AI service based on configuration
   */
  getService(): AIServiceInterface {
    if (this.selectedService) {
      return this.selectedService;
    }

    // Check configuration to determine which service to use
    const aiService = process.env.AI_SERVICE?.toLowerCase();
    const hasAnthropicKey = !!(process.env.ANTHROPIC_API_KEY);
    const hasAWSCredentials = !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);

    if (aiService === 'anthropic' || (!aiService && hasAnthropicKey)) {
      // Use Anthropic API
      if (!hasAnthropicKey) {
        throw new Error('Anthropic API key not configured. Set ANTHROPIC_API_KEY in your .env file.');
      }
      
      this.selectedService = anthropicService;
      this.serviceType = 'anthropic';
      logger.info('🤖 Using Anthropic API for AI services', {
        model: process.env.AI_MODEL_ID || process.env.CLAUDE_MODEL_ID || 'claude-3-5-sonnet-20241022',
        baseURL: process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com',
        customEndpoint: !!process.env.ANTHROPIC_BASE_URL
      });
      
    } else if (aiService === 'bedrock' || (!aiService && hasAWSCredentials)) {
      // Use AWS Bedrock
      if (!hasAWSCredentials) {
        throw new Error('AWS credentials not configured. Set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY in your .env file.');
      }
      
      this.selectedService = bedrockService;
      this.serviceType = 'bedrock';
      logger.info('🤖 Using AWS Bedrock for AI services', {
        region: process.env.AWS_REGION || 'us-east-1',
        model: process.env.AI_MODEL_ID || 'amazon.titan-text-express-v1'
      });
      
    } else {
      // No valid configuration found
      throw new Error(
        'No AI service configured. Please set either:\\n' +
        '1. ANTHROPIC_API_KEY for direct Anthropic API, or\\n' +
        '2. AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY for AWS Bedrock\\n' +
        'See setup guides for detailed instructions.'
      );
    }

    return this.selectedService;
  }

  /**
   * Get the type of service being used
   */
  getServiceType(): 'bedrock' | 'anthropic' | null {
    this.getService(); // Ensure service is initialized
    return this.serviceType;
  }

  /**
   * Test the AI service connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const service = this.getService();
      
      // Send a simple test message
      const testRequest: AIRequest = {
        type: 'chat',
        userMessage: 'Hello, this is a connection test.',
        context: {
          sessionId: 'test',
          messageHistory: [],
          extractedInfo: {}
        },
        requestId: 'connection-test',
        timestamp: new Date()
      };

      const response = await service.sendMessage(testRequest);
      
      if (response.content && response.content.length > 0) {
        logger.info('✅ AI service connection test successful', {
          serviceType: this.serviceType,
          responseLength: response.content.length,
          tokensUsed: response.tokensUsed.total
        });
        return true;
      } else {
        logger.warn('⚠️ AI service connection test returned empty response');
        return false;
      }
      
    } catch (error) {
      logger.error('❌ AI service connection test failed', {
        serviceType: this.serviceType,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      return false;
    }
  }

  /**
   * Get service information for debugging
   */
  getServiceInfo(): { type: string; model: string; configured: boolean; customEndpoint?: boolean } {
    try {
      const service = this.getService();
      return {
        type: this.serviceType || 'unknown',
        model: process.env.AI_MODEL_ID || process.env.CLAUDE_MODEL_ID || 'default',
        configured: true,
        customEndpoint: !!process.env.ANTHROPIC_BASE_URL
      };
    } catch (error) {
      return {
        type: 'none',
        model: 'none',
        configured: false
      };
    }
  }
}

// Create singleton instance
const aiServiceFactory = new AIServiceFactory();

/**
 * Get the configured AI service
 * 
 * For beginners: This function automatically gives you the right AI service
 * based on your configuration. You don't need to worry about which one to use.
 */
export function getAIService(): AIServiceInterface {
  return aiServiceFactory.getService();
}

/**
 * Test AI service connection
 */
export async function testAIConnection(): Promise<boolean> {
  return aiServiceFactory.testConnection();
}

/**
 * Get AI service information
 */
export function getAIServiceInfo(): { type: string; model: string; configured: boolean; customEndpoint?: boolean } {
  return aiServiceFactory.getServiceInfo();
}

/**
 * Export the factory for advanced usage
 */
export { aiServiceFactory };