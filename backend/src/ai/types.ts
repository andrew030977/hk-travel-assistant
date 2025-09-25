/**
 * AI Types and Interfaces
 * 
 * This file defines the types and interfaces used for AI interactions.
 * It ensures type safety when working with AI models and responses.
 * 
 * For beginners: These are like contracts that define what data
 * we send to the AI and what we expect to get back.
 */

import { Itinerary, UserPreferences, TravelPurpose } from '../models';

/**
 * AI Model Configuration
 * 
 * Settings for how we want the AI to behave and respond.
 */
export interface AIModelConfig {
  modelId: string;           // Which AI model to use (e.g., "anthropic.claude-3-sonnet-20240229-v1:0")
  maxTokens: number;         // Maximum length of AI response
  temperature: number;       // How creative/random the AI should be (0-1)
  topP: number;             // Controls diversity of responses (0-1)
  stopSequences?: string[]; // Words that tell the AI to stop generating
}

/**
 * Conversation Context
 * 
 * Information about the current conversation that helps the AI
 * understand what the user wants and provide better responses.
 */
export interface ConversationContext {
  sessionId: string;                    // Unique ID for this conversation
  messageHistory: ConversationMessage[]; // Previous messages in the conversation
  userPreferences?: UserPreferences;    // What the user likes/dislikes
  currentItinerary?: Itinerary;        // Travel plan being discussed
  travelPurpose?: TravelPurpose;       // Why the user is visiting Hong Kong
  tripDuration?: number;               // How many days they're staying
  extractedInfo: ExtractedUserInfo;    // Information we've learned about the user
}

/**
 * Conversation Message
 * 
 * A single message in the conversation between user and AI.
 */
export interface ConversationMessage {
  role: 'user' | 'assistant';  // Who sent the message
  content: string;             // What was said
  timestamp: Date;             // When it was sent
  metadata?: {                 // Extra information about the message
    intent?: string;           // What the user was trying to do
    entities?: string[];       // Important things mentioned (places, dates, etc.)
    confidence?: number;       // How sure we are about the intent (0-1)
  };
}

/**
 * Extracted User Information
 * 
 * Information we've learned about the user from their messages.
 * This helps us provide more personalized recommendations.
 */
export interface ExtractedUserInfo {
  travelPurpose?: TravelPurpose;       // Why they're visiting
  duration?: number;                   // How many days
  budgetRange?: 'low' | 'medium' | 'high'; // How much they want to spend
  groupSize?: number;                  // How many people
  interests?: string[];                // What they like to do
  dietaryRestrictions?: string[];      // Food limitations
  mobilityRequirements?: string;       // Accessibility needs
  avoidCrowds?: boolean;              // Prefer quiet places
  preferOutdoor?: boolean;            // Like outdoor activities
  timePreferences?: {                 // When they like to do things
    morning?: boolean;
    afternoon?: boolean;
    evening?: boolean;
  };
}

/**
 * AI Request Types
 * 
 * Different types of requests we can make to the AI.
 */
export type AIRequestType = 
  | 'chat'              // General conversation
  | 'itinerary'         // Generate travel plan
  | 'recommendation'    // Suggest activities
  | 'modification'      // Change existing plan
  | 'information';      // Answer questions about Hong Kong

/**
 * AI Request
 * 
 * A complete request to the AI model with all necessary information.
 */
export interface AIRequest {
  type: AIRequestType;              // What kind of request this is
  userMessage: string;              // What the user said
  context: ConversationContext;     // Current conversation state
  systemPrompt?: string;            // Instructions for how the AI should behave
  requestId: string;                // Unique ID for this request
  timestamp: Date;                  // When the request was made
}

/**
 * AI Response
 * 
 * What we get back from the AI model.
 */
export interface AIResponse {
  content: string;                  // The AI's response text
  itinerary?: Itinerary;           // Travel plan if generated
  extractedInfo?: Partial<ExtractedUserInfo>; // New info learned about user
  followUpQuestions?: string[];     // Questions to ask the user next
  confidence: number;               // How confident the AI is (0-1)
  requestId: string;                // Matches the request ID
  modelUsed: string;                // Which AI model was used
  tokensUsed: {                     // How much AI processing was used
    input: number;                  // Tokens in the request
    output: number;                 // Tokens in the response
    total: number;                  // Total tokens used
  };
  processingTime: number;           // How long it took (milliseconds)
  timestamp: Date;                  // When the response was generated
}

/**
 * AI Error Types
 * 
 * Different types of errors that can happen when using AI.
 */
export interface AIError {
  code: string;                     // Error code (e.g., 'RATE_LIMIT', 'INVALID_REQUEST')
  message: string;                  // Human-readable error message
  details?: any;                    // Additional error information
  retryable: boolean;               // Whether we can try the request again
  retryAfter?: number;              // How long to wait before retrying (seconds)
}

/**
 * Prompt Template
 * 
 * A reusable template for creating AI prompts.
 */
export interface PromptTemplate {
  name: string;                     // Name of the template
  description: string;              // What this template is for
  systemPrompt: string;             // Base instructions for the AI
  userPromptTemplate: string;       // Template for user messages
  variables: string[];              // Variables that can be replaced in the template
  examples?: {                      // Example conversations
    user: string;
    assistant: string;
  }[];
}

/**
 * Default AI Model Configuration
 * 
 * Standard settings that work well for travel planning with various models.
 */
export const DEFAULT_AI_CONFIG: AIModelConfig = {
  modelId: 'amazon.titan-text-express-v1',  // Amazon Titan model (widely available)
  maxTokens: 4000,        // Allow for detailed responses
  temperature: 0.7,       // Balanced creativity and consistency
  topP: 0.9,             // Good diversity in responses
  stopSequences: ['Human:', 'Assistant:', 'User:'] // Stop at conversation markers
};

/**
 * AI Model Options
 * 
 * Different AI models available for different use cases and regions.
 */
export const AI_MODELS = {
  // Claude models (US/EU/UK/AU/JP regions only)
  CLAUDE_HAIKU: 'anthropic.claude-3-haiku-20240307-v1:0',
  CLAUDE_SONNET: 'anthropic.claude-3-sonnet-20240229-v1:0',
  CLAUDE_OPUS: 'anthropic.claude-3-opus-20240229-v1:0',
  
  // Amazon Titan models (available in most regions)
  TITAN_EXPRESS: 'amazon.titan-text-express-v1',
  TITAN_LITE: 'amazon.titan-text-lite-v1',
  
  // AI21 Labs models (available in most regions)
  JURASSIC_ULTRA: 'ai21.j2-ultra-v1',
  JURASSIC_MID: 'ai21.j2-mid-v1',
  
  // Cohere models (available in most regions)
  COMMAND: 'cohere.command-text-v14',
  COMMAND_LIGHT: 'cohere.command-light-text-v14',
  
  // Meta models (available in most regions)
  LLAMA2_13B: 'meta.llama2-13b-chat-v1',
  LLAMA2_70B: 'meta.llama2-70b-chat-v1'
} as const;

/**
 * Rate Limiting Configuration
 * 
 * Settings to prevent overusing the AI service and manage costs.
 */
export interface RateLimitConfig {
  requestsPerMinute: number;        // Max requests per minute
  requestsPerHour: number;          // Max requests per hour
  tokensPerMinute: number;          // Max tokens per minute
  tokensPerHour: number;            // Max tokens per hour
  maxConcurrentRequests: number;    // Max simultaneous requests
}

/**
 * Default Rate Limiting
 * 
 * Conservative limits to prevent unexpected costs.
 */
export const DEFAULT_RATE_LIMITS: RateLimitConfig = {
  requestsPerMinute: 20,
  requestsPerHour: 1000,
  tokensPerMinute: 40000,
  tokensPerHour: 2000000,
  maxConcurrentRequests: 5
};