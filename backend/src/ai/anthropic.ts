/**
 * Anthropic Claude API Integration
 * 
 * This file handles direct integration with Anthropic's Claude API.
 * It provides a simpler, more direct way to use Claude models without AWS Bedrock.
 * 
 * For beginners: This connects directly to Anthropic (the company that makes Claude)
 * instead of going through Amazon's AWS service. It's often simpler and works globally.
 */

import Anthropic from '@anthropic-ai/sdk';
import { logger } from '../utils/logger';
import { 
  AIRequest, 
  AIResponse, 
  AIError, 
  ConversationContext,
  ExtractedUserInfo
} from './types';
import { 
  buildItineraryPrompt, 
  buildChatPrompt, 
  buildExtractionPrompt,
  validatePromptLength 
} from './prompts';
import { Itinerary, TravelPurpose } from '../models';

/**
 * Anthropic Claude Service
 * 
 * This service handles all communication with Claude through Anthropic's direct API.
 * It's simpler than AWS Bedrock and works from anywhere in the world.
 */
class AnthropicService {
  private client: Anthropic | null = null;
  private modelId: string | null = null;

  private initializeClient() {
    if (this.client) return; // Already initialized

    // Initialize Anthropic client with custom base URL support
    const clientConfig: any = {
      apiKey: process.env.ANTHROPIC_API_KEY || '',
    };
    
    // Support custom API URL host
    if (process.env.ANTHROPIC_BASE_URL) {
      // Remove /v1 from the end if present, as Anthropic SDK adds it automatically
      let baseURL = process.env.ANTHROPIC_BASE_URL;
      if (baseURL.endsWith('/v1')) {
        baseURL = baseURL.slice(0, -3); // Remove the last '/v1'
      }
      clientConfig.baseURL = baseURL;
    }
    
    this.client = new Anthropic(clientConfig);
    
    // Use Claude 3.5 Sonnet (latest non-deprecated version)
    this.modelId = process.env.AI_MODEL_ID || process.env.CLAUDE_MODEL_ID || 'claude-3-5-sonnet-20240620';
    
    logger.info('Anthropic Claude service initialized', { 
      modelId: this.modelId,
      baseURL: process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com',
      hasApiKey: !!process.env.ANTHROPIC_API_KEY
    });
  }

  /**
   * Send a message to Claude and get a response
   * 
   * For beginners: This is like having a conversation with Claude directly.
   * You give it a message and context, and it gives you a smart response.
   */
  async sendMessage(request: AIRequest): Promise<AIResponse> {
    this.initializeClient(); // Ensure client is initialized
    const startTime = Date.now();
    
    try {
      logger.info('Sending request to Anthropic Claude', { 
        requestId: request.requestId,
        type: request.type,
        messageLength: request.userMessage.length
      });

      // Build the appropriate prompt based on request type
      const { systemPrompt, userPrompt } = this.buildPrompt(request);
      
      // Validate prompt length
      if (!validatePromptLength(systemPrompt, userPrompt)) {
        throw new Error('Prompt too long for model limits');
      }

      // Send request to Claude
      const response = await this.client!.messages.create({
        model: this.modelId!,
        max_tokens: parseInt(process.env.AI_MAX_TOKENS || '4000'),
        temperature: parseFloat(process.env.AI_TEMPERATURE || '0.7'),
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt
          }
        ]
      });
      
      // Parse the response from Claude
      const aiResponse = await this.parseClaudeResponse(response, request, startTime);
      
      logger.info('Received response from Anthropic Claude', {
        requestId: request.requestId,
        tokensUsed: aiResponse.tokensUsed.total,
        processingTime: aiResponse.processingTime,
        confidence: aiResponse.confidence
      });

      return aiResponse;

    } catch (error) {
      logger.error('Error calling Anthropic Claude', { 
        requestId: request.requestId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      
      throw this.handleAnthropicError(error, request.requestId);
    }
  }

  /**
   * Generate a travel itinerary using Claude
   */
  async generateItinerary(
    userMessage: string,
    context: ConversationContext,
    extractedInfo: ExtractedUserInfo
  ): Promise<AIResponse> {
    
    const request: AIRequest = {
      type: 'itinerary',
      userMessage,
      context,
      requestId: `itinerary-${Date.now()}`,
      timestamp: new Date()
    };

    const response = await this.sendMessage(request);
    
    // Try to parse the itinerary from Claude's response
    try {
      const itinerary = await this.parseItineraryFromResponse(response.content, extractedInfo);
      response.itinerary = itinerary;
    } catch (error) {
      logger.warn('Could not parse itinerary from Claude response', { 
        requestId: request.requestId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      // Continue without itinerary - the text response is still valuable
    }

    return response;
  }

  /**
   * Have a general conversation with Claude
   */
  async chatResponse(
    userMessage: string,
    context: ConversationContext,
    extractedInfo: ExtractedUserInfo
  ): Promise<AIResponse> {
    
    const request: AIRequest = {
      type: 'chat',
      userMessage,
      context,
      requestId: `chat-${Date.now()}`,
      timestamp: new Date()
    };

    return await this.sendMessage(request);
  }

  /**
   * Extract information from user messages using Claude
   */
  async extractUserInfo(
    userMessage: string,
    previousInfo: ExtractedUserInfo
  ): Promise<Partial<ExtractedUserInfo>> {
    
    try {
      const { systemPrompt, userPrompt } = buildExtractionPrompt(userMessage, previousInfo);
      
      this.initializeClient(); // Ensure client is initialized
      
      const response = await this.client!.messages.create({
        model: this.modelId!,
        max_tokens: 1000, // Shorter response for extraction
        temperature: 0.3, // More focused for extraction
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt
          }
        ]
      });

      // Parse the extracted information from the response
      const content = response.content[0]?.type === 'text' ? response.content[0].text : '';
      return this.parseExtractedInfo(content);

    } catch (error) {
      logger.warn('Could not extract user info with Claude', { 
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      return {}; // Return empty object if extraction fails
    }
  }

  /**
   * Check if the service is properly configured
   */
  isConfigured(): boolean {
    return !!process.env.ANTHROPIC_API_KEY;
  }

  /**
   * Private helper methods
   */

  /**
   * Build the appropriate prompt based on request type
   */
  private buildPrompt(request: AIRequest): { systemPrompt: string; userPrompt: string } {
    const extractedInfo = request.context.extractedInfo;
    
    switch (request.type) {
      case 'itinerary':
        return buildItineraryPrompt(request.userMessage, request.context, extractedInfo);
      
      case 'chat':
      case 'recommendation':
      case 'information':
      default:
        return buildChatPrompt(request.userMessage, request.context, extractedInfo);
    }
  }

  /**
   * Parse Claude's response into our standard format
   */
  private async parseClaudeResponse(
    response: any, 
    request: AIRequest, 
    startTime: number
  ): Promise<AIResponse> {
    
    if (!response.content || !response.content[0]) {
      throw new Error('Invalid response format from Claude');
    }

    const content = response.content[0].type === 'text' ? response.content[0].text : '';
    const usage = response.usage || {};

    return {
      content,
      confidence: this.calculateConfidence(content, response),
      requestId: request.requestId,
      modelUsed: this.modelId || 'claude-3-5-sonnet-20241022',
      tokensUsed: {
        input: usage.input_tokens || 0,
        output: usage.output_tokens || 0,
        total: (usage.input_tokens || 0) + (usage.output_tokens || 0)
      },
      processingTime: Date.now() - startTime,
      timestamp: new Date()
    };
  }

  /**
   * Calculate confidence score based on response quality
   */
  private calculateConfidence(content: string, response: any): number {
    // Simple confidence calculation based on response length and structure
    let confidence = 0.8; // Base confidence for Claude
    
    // Longer, more detailed responses tend to be more confident
    if (content.length > 500) confidence += 0.1;
    if (content.length > 1000) confidence += 0.05;
    
    // Responses with specific details tend to be more confident
    if (content.match(/\$\d+|\d+\s*(HKD|dollars?)/i)) confidence += 0.05; // Contains prices
    if (content.match(/\d+\s*(minutes?|hours?|days?)/i)) confidence += 0.05; // Contains timing
    if (content.match(/(MTR|Station|Line)/i)) confidence += 0.05; // Contains transport info
    
    return Math.min(confidence, 1.0);
  }

  /**
   * Parse itinerary information from Claude's response
   */
  private async parseItineraryFromResponse(
    content: string, 
    extractedInfo: ExtractedUserInfo
  ): Promise<Itinerary> {
    
    // This is a simplified parser - Claude's responses are usually well-structured
    const itinerary: Itinerary = {
      id: `itinerary-${Date.now()}`,
      title: this.extractTitle(content) || `${extractedInfo.duration || 3}-Day Hong Kong ${extractedInfo.travelPurpose || 'Adventure'}`,
      duration: extractedInfo.duration || 3,
      purpose: extractedInfo.travelPurpose || TravelPurpose.SIGHTSEEING,
      days: [],
      transportInfo: [],
      totalEstimatedCost: this.extractTotalCost(content),
      createdAt: new Date(),
      lastModified: new Date(),
      summary: this.extractSummary(content),
      tips: this.extractTips(content)
    };

    // Parse days from the response (simplified implementation)
    itinerary.days = this.parseDaysFromContent(content, extractedInfo);

    return itinerary;
  }

  /**
   * Extract title from Claude's response
   */
  private extractTitle(content: string): string | null {
    const titleMatch = content.match(/(?:title|itinerary):\s*(.+)/i) || 
                      content.match(/^#\s*(.+)/m) ||
                      content.match(/\*\*(.+?)\*\*/);
    return titleMatch ? titleMatch[1].trim() : null;
  }

  /**
   * Extract total cost from Claude's response
   */
  private extractTotalCost(content: string): number {
    const costMatch = content.match(/total.*?(?:cost|budget).*?(\d+)/i) ||
                     content.match(/HK\$(\d+)/i) ||
                     content.match(/(\d+)\s*HKD/i);
    return costMatch ? parseInt(costMatch[1]) : 0;
  }

  /**
   * Extract summary from Claude's response
   */
  private extractSummary(content: string): string {
    // Take the first paragraph as summary
    const paragraphs = content.split('\n\n');
    return paragraphs[0]?.substring(0, 200) + '...' || 'AI-generated Hong Kong itinerary';
  }

  /**
   * Extract tips from Claude's response
   */
  private extractTips(content: string): string[] {
    const tips: string[] = [];
    const tipMatches = content.match(/(?:tip|advice|recommendation):\s*(.+)/gi);
    
    if (tipMatches) {
      tips.push(...tipMatches.map(tip => tip.replace(/^(?:tip|advice|recommendation):\s*/i, '').trim()));
    }

    return tips.length > 0 ? tips : [
      'Get an Octopus Card for easy payment on transport',
      'Download the MTR app for real-time train information',
      'Try local street food from busy stalls for freshness'
    ];
  }

  /**
   * Parse days from Claude's response content (simplified)
   */
  private parseDaysFromContent(content: string, extractedInfo: ExtractedUserInfo): any[] {
    // This is a very simplified implementation
    // Claude usually provides well-structured responses that could be parsed more sophisticatedly
    
    const days = [];
    const duration = extractedInfo.duration || 3;
    
    for (let i = 1; i <= duration; i++) {
      days.push({
        day: i,
        activities: [], // Would parse activities from content in a real implementation
        estimatedCost: Math.floor(Math.random() * 500) + 200, // Placeholder
        totalTravelTime: 60,
        theme: `Day ${i} Activities`
      });
    }
    
    return days;
  }

  /**
   * Parse extracted information from Claude's response
   */
  private parseExtractedInfo(content: string): Partial<ExtractedUserInfo> {
    const info: Partial<ExtractedUserInfo> = {};
    
    // Simple regex-based extraction (Claude usually provides structured responses)
    const durationMatch = content.match(/duration:\s*(\d+)/i);
    if (durationMatch) info.duration = parseInt(durationMatch[1]);
    
    const budgetMatch = content.match(/budget:\s*(low|medium|high)/i);
    if (budgetMatch) info.budgetRange = budgetMatch[1].toLowerCase() as 'low' | 'medium' | 'high';
    
    const groupMatch = content.match(/group.*?size:\s*(\d+)/i);
    if (groupMatch) info.groupSize = parseInt(groupMatch[1]);
    
    return info;
  }

  /**
   * Handle errors from Anthropic API
   */
  private handleAnthropicError(error: any, requestId: string): AIError {
    let aiError: AIError = {
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred',
      retryable: false
    };

    if (error.status === 429) {
      aiError = {
        code: 'RATE_LIMIT',
        message: 'Too many requests. Please try again later.',
        retryable: true,
        retryAfter: 60
      };
    } else if (error.status === 401) {
      aiError = {
        code: 'INVALID_API_KEY',
        message: 'Invalid Anthropic API key',
        retryable: false
      };
    } else if (error.status === 400) {
      aiError = {
        code: 'INVALID_REQUEST',
        message: 'Invalid request format',
        retryable: false
      };
    } else if (error.status >= 500) {
      aiError = {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Anthropic service is temporarily unavailable',
        retryable: true,
        retryAfter: 30
      };
    } else if (error.message) {
      aiError.message = error.message;
    }

    aiError.details = {
      requestId,
      originalError: error.status || error.name || 'Unknown',
      timestamp: new Date().toISOString()
    };

    return aiError;
  }
}

// Export singleton instance
export const anthropicService = new AnthropicService();

// Export class for testing
export { AnthropicService };