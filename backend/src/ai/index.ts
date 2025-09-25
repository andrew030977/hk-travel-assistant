/**
 * AI Integration Index
 * 
 * This file exports all AI-related functionality for the Hong Kong Travel Assistant.
 * It provides a clean interface for other parts of the application to use AI services.
 * 
 * For beginners: Think of this as the "AI department" of our app.
 * Instead of different parts of the app talking directly to AWS,
 * they use these functions which handle all the complex AI stuff.
 */

export * from './bedrock';
export * from './anthropic';
export * from './service';
export * from './prompts';
export * from './types';
export * from './config';