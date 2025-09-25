/**
 * Database Services Index
 * 
 * This file exports all database services from one convenient location.
 * It makes it easy to import database functions throughout the application.
 * 
 * For beginners: Think of this as a "table of contents" for all database operations.
 * Instead of remembering where each function is, you can import them all from here.
 */

// Session management
export * from './sessionService';

// Message and conversation history
export * from './messageService';

// Itinerary and travel plan storage
export * from './itineraryService';

// User feedback and ratings
export * from './feedbackService';

// Re-export the main database connection
export { prisma, checkDatabaseConnection, disconnectDatabase, getDatabaseStats } from '../index';