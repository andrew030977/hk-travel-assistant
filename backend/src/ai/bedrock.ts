/**
 * AWS Bedrock Integration
 * 
 * This file handles all communication with AWS Bedrock's Claude AI model.
 * It provides functions to send messages to the AI and get intelligent responses.
 * 
 * For beginners: Think of this as the "translator" between our app and AWS's AI service.
 * It takes our questions, sends them to Claude (the AI), and brings back the answers.
 */

import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { logger } from '../utils/logger';
import { 
  AIRequest, 
  AIResponse, 
  AIError, 
  AIModelConfig, 
  DEFAULT_AI_CONFIG,
  AI_MODELS,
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
 * Bedrock Client Configuration
 * 
 * This sets up the connection to AWS Bedrock service.
 * It uses environment variables for AWS credentials and region.
 */
class BedrockService {
  private client: BedrockRuntimeClient;
  private config: AIModelConfig;

  constructor(config: AIModelConfig = DEFAULT_AI_CONFIG) {
    // Initialize AWS Bedrock client
    this.client = new BedrockRuntimeClient({
      region: process.env.AWS_REGION || 'us-east-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
      }
    });
    
    this.config = config;
    
    logger.info('Bedrock service initialized', { 
      region: process.env.AWS_REGION || 'us-east-1',
      modelId: config.modelId 
    });
  }

  /**
   * Send a message to Claude and get a response
   * 
   * For beginners: This is like having a conversation with a very smart AI.
   * You give it a message and some context, and it gives you a helpful response.
   */
  async sendMessage(request: AIRequest): Promise<AIResponse> {
    const startTime = Date.now();
    
    try {
      logger.info('Sending request to Bedrock', { 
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

      // Prepare the request for Claude
      const claudeRequest = this.prepareClaudeRequest(systemPrompt, userPrompt);
      
      // Send request to AWS Bedrock
      const command = new InvokeModelCommand({
        modelId: this.config.modelId,
        body: JSON.stringify(claudeRequest),
        contentType: 'application/json'
      });

      const response = await this.client.send(command);
      
      // Parse the response from Claude
      const aiResponse = await this.parseClaudeResponse(response, request, startTime);
      
      logger.info('Received response from Bedrock', {
        requestId: request.requestId,
        tokensUsed: aiResponse.tokensUsed.total,
        processingTime: aiResponse.processingTime,
        confidence: aiResponse.confidence
      });

      return aiResponse;

    } catch (error) {
      logger.error('Error calling Bedrock', { 
        requestId: request.requestId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      
      throw this.handleBedrockError(error, request.requestId);
    }
  }

  /**
   * Generate a travel itinerary using AI
   * 
   * For beginners: This asks the AI to create a detailed travel plan
   * based on what the user wants to do in Hong Kong.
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
    
    // Try to parse the itinerary from the AI response
    try {
      const itinerary = await this.parseItineraryFromResponse(response.content, extractedInfo);
      response.itinerary = itinerary;
    } catch (error) {
      logger.warn('Could not parse itinerary from AI response', { 
        requestId: request.requestId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      // Continue without itinerary - the text response is still valuable
    }

    return response;
  }

  /**
   * Have a general conversation with the AI
   * 
   * For beginners: This is for regular chat messages where the user
   * is asking questions or having a conversation about Hong Kong.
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
   * Extract information from user messages
   * 
   * For beginners: This helps the AI understand what the user wants
   * by analyzing their messages for important details like budget, interests, etc.
   */
  async extractUserInfo(
    userMessage: string,
    previousInfo: ExtractedUserInfo
  ): Promise<Partial<ExtractedUserInfo>> {
    
    try {
      const { systemPrompt, userPrompt } = buildExtractionPrompt(userMessage, previousInfo);
      
      const claudeRequest = this.prepareClaudeRequest(systemPrompt, userPrompt);
      
      const command = new InvokeModelCommand({
        modelId: AI_MODELS.CLAUDE_HAIKU, // Use faster model for extraction
        body: JSON.stringify(claudeRequest),
        contentType: 'application/json'
      });

      const response = await this.client.send(command);
      const parsed = await this.parseClaudeResponse(response, {
        type: 'information',
        userMessage,
        context: { sessionId: '', messageHistory: [], extractedInfo: previousInfo },
        requestId: `extract-${Date.now()}`,
        timestamp: new Date()
      }, Date.now());

      // Parse the extracted information from the response
      return this.parseExtractedInfo(parsed.content);

    } catch (error) {
      logger.warn('Could not extract user info', { 
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      return {}; // Return empty object if extraction fails
    }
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
   * Prepare the request in the appropriate format for different models
   */
  private prepareClaudeRequest(systemPrompt: string, userPrompt: string) {
    const modelId = this.config.modelId;
    
    // Claude models format
    if (modelId.includes('anthropic.claude')) {
      return {
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
        top_p: this.config.topP,
        stop_sequences: this.config.stopSequences,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt
          }
        ]
      };
    }
    
    // Amazon Titan models format
    if (modelId.includes('amazon.titan')) {
      return {
        inputText: `${systemPrompt}\n\nHuman: ${userPrompt}\n\nAssistant:`,
        textGenerationConfig: {
          maxTokenCount: this.config.maxTokens,
          temperature: this.config.temperature,
          topP: this.config.topP,
          stopSequences: this.config.stopSequences
        }
      };
    }
    
    // AI21 models format
    if (modelId.includes('ai21.j2')) {
      return {
        prompt: `${systemPrompt}\n\nHuman: ${userPrompt}\n\nAssistant:`,
        maxTokens: this.config.maxTokens,
        temperature: this.config.temperature,
        topP: this.config.topP,
        stopSequences: this.config.stopSequences
      };
    }
    
    // Cohere models format
    if (modelId.includes('cohere.command')) {
      return {
        prompt: `${systemPrompt}\n\nHuman: ${userPrompt}\n\nAssistant:`,
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
        p: this.config.topP,
        stop_sequences: this.config.stopSequences
      };
    }
    
    // Meta Llama models format
    if (modelId.includes('meta.llama')) {
      return {
        prompt: `${systemPrompt}\n\nHuman: ${userPrompt}\n\nAssistant:`,
        max_gen_len: this.config.maxTokens,
        temperature: this.config.temperature,
        top_p: this.config.topP
      };
    }
    
    // Default format (fallback)
    return {
      prompt: `${systemPrompt}\n\nHuman: ${userPrompt}\n\nAssistant:`,
      max_tokens: this.config.maxTokens,
      temperature: this.config.temperature,
      top_p: this.config.topP,
      stop_sequences: this.config.stopSequences
    };
  }

  /**
   * Parse AI model response into our standard format
   */
  private async parseClaudeResponse(
    response: any, 
    request: AIRequest, 
    startTime: number
  ): Promise<AIResponse> {
    
    if (!response.body) {
      throw new Error('No response body from Bedrock');
    }

    // Parse the response body
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    const modelId = this.config.modelId;
    
    let content: string;
    let usage: any = {};

    // Parse response based on model type
    if (modelId.includes('anthropic.claude')) {
      // Claude format
      if (!responseBody.content || !responseBody.content[0]) {
        throw new Error('Invalid response format from Claude');
      }
      content = responseBody.content[0].text;
      usage = responseBody.usage || {};
    } else if (modelId.includes('amazon.titan')) {
      // Titan format
      if (!responseBody.results || !responseBody.results[0]) {
        throw new Error('Invalid response format from Titan');
      }
      content = responseBody.results[0].outputText;
      usage = {
        input_tokens: responseBody.inputTextTokenCount || 0,
        output_tokens: responseBody.results[0].tokenCount || 0
      };
    } else if (modelId.includes('ai21.j2')) {
      // AI21 format
      if (!responseBody.completions || !responseBody.completions[0]) {
        throw new Error('Invalid response format from AI21');
      }
      content = responseBody.completions[0].data.text;
      usage = {
        input_tokens: responseBody.prompt?.tokens?.length || 0,
        output_tokens: responseBody.completions[0].data.tokens?.length || 0
      };
    } else if (modelId.includes('cohere.command')) {
      // Cohere format
      if (!responseBody.generations || !responseBody.generations[0]) {
        throw new Error('Invalid response format from Cohere');
      }
      content = responseBody.generations[0].text;
      usage = {
        input_tokens: responseBody.meta?.tokens?.input_tokens || 0,
        output_tokens: responseBody.meta?.tokens?.output_tokens || 0
      };
    } else if (modelId.includes('meta.llama')) {
      // Llama format
      if (!responseBody.generation) {
        throw new Error('Invalid response format from Llama');
      }
      content = responseBody.generation;
      usage = {
        input_tokens: responseBody.prompt_token_count || 0,
        output_tokens: responseBody.generation_token_count || 0
      };
    } else {
      // Default format
      content = responseBody.text || responseBody.completion || responseBody.generated_text || '';
      if (!content) {
        throw new Error('Could not extract text from AI response');
      }
    }

    return {
      content,
      confidence: this.calculateConfidence(content, responseBody),
      requestId: request.requestId,
      modelUsed: this.config.modelId,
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
  private calculateConfidence(content: string, responseBody: any): number {
    // Simple confidence calculation based on response length and structure
    let confidence = 0.7; // Base confidence
    
    // Longer, more detailed responses tend to be more confident
    if (content.length > 500) confidence += 0.1;
    if (content.length > 1000) confidence += 0.1;
    
    // Responses with specific details (numbers, names) tend to be more confident
    if (content.match(/\$\d+|\d+\s*(HKD|dollars?)/i)) confidence += 0.05; // Contains prices
    if (content.match(/\d+\s*(minutes?|hours?|days?)/i)) confidence += 0.05; // Contains timing
    if (content.match(/(MTR|Station|Line)/i)) confidence += 0.05; // Contains transport info
    
    return Math.min(confidence, 1.0);
  }

  /**
   * Parse itinerary information from AI response
   */
  private async parseItineraryFromResponse(
    content: string, 
    extractedInfo: ExtractedUserInfo
  ): Promise<Itinerary> {
    
    // This is a simplified parser - in a production app, you'd want more sophisticated parsing
    // For now, we'll create a basic itinerary structure based on the response
    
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
   * Extract title from AI response
   */
  private extractTitle(content: string): string | null {
    const titleMatch = content.match(/(?:title|itinerary):\s*(.+)/i);
    return titleMatch ? titleMatch[1].trim() : null;
  }

  /**
   * Extract total cost from AI response
   */
  private extractTotalCost(content: string): number {
    const costMatch = content.match(/total.*?(?:cost|budget).*?(\d+)/i);
    return costMatch ? parseInt(costMatch[1]) : 0;
  }

  /**
   * Extract summary from AI response
   */
  private extractSummary(content: string): string {
    // Take the first paragraph as summary
    const paragraphs = content.split('\n\n');
    return paragraphs[0]?.substring(0, 200) + '...' || 'AI-generated Hong Kong itinerary';
  }

  /**
   * Extract tips from AI response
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
   * Parse days from AI response content (simplified)
   */
  private parseDaysFromContent(content: string, extractedInfo: ExtractedUserInfo): any[] {
    // This is a very simplified implementation
    // In a production app, you'd want more sophisticated parsing
    
    const days = [];
    const duration = extractedInfo.duration || 3;
    
    for (let i = 1; i <= duration; i++) {
      days.push({
        day: i,
        activities: [], // Would parse activities from content
        estimatedCost: Math.floor(Math.random() * 500) + 200, // Placeholder
        totalTravelTime: 60,
        theme: `Day ${i} Activities`
      });
    }
    
    return days;
  }

  /**
   * Parse extracted information from AI response
   */
  private parseExtractedInfo(content: string): Partial<ExtractedUserInfo> {
    const info: Partial<ExtractedUserInfo> = {};
    
    // Simple regex-based extraction (would be more sophisticated in production)
    const durationMatch = content.match(/duration:\s*(\d+)/i);
    if (durationMatch) info.duration = parseInt(durationMatch[1]);
    
    const budgetMatch = content.match(/budget:\s*(low|medium|high)/i);
    if (budgetMatch) info.budgetRange = budgetMatch[1].toLowerCase() as 'low' | 'medium' | 'high';
    
    const groupMatch = content.match(/group.*?size:\s*(\d+)/i);
    if (groupMatch) info.groupSize = parseInt(groupMatch[1]);
    
    return info;
  }

  /**
   * Handle errors from Bedrock API
   */
  private handleBedrockError(error: any, requestId: string): AIError {
    let aiError: AIError = {
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred',
      retryable: false
    };

    if (error.name === 'ThrottlingException') {
      aiError = {
        code: 'RATE_LIMIT',
        message: 'Too many requests. Please try again later.',
        retryable: true,
        retryAfter: 60
      };
    } else if (error.name === 'ValidationException') {
      aiError = {
        code: 'INVALID_REQUEST',
        message: 'Invalid request format',
        retryable: false
      };
    } else if (error.name === 'ServiceUnavailableException') {
      aiError = {
        code: 'SERVICE_UNAVAILABLE',
        message: 'AI service is temporarily unavailable',
        retryable: true,
        retryAfter: 30
      };
    } else if (error.message) {
      aiError.message = error.message;
    }

    aiError.details = {
      requestId,
      originalError: error.name || 'Unknown',
      timestamp: new Date().toISOString()
    };

    return aiError;
  }
}

// Export singleton instance
export const bedrockService = new BedrockService();

// Export class for testing
export { BedrockService };