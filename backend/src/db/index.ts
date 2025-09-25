/**
 * Database Configuration and Connection
 * 
 * This file sets up the database connection using Prisma ORM.
 * Prisma is a modern database toolkit that makes it easy to work with databases.
 * 
 * For beginners: Think of this as the "bridge" between your app and the database.
 * It handles all the complex database operations so you can focus on your app logic.
 */

import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

/**
 * Global Prisma Client Instance
 * 
 * We create a single instance of PrismaClient that's shared across the entire app.
 * This is more efficient than creating new connections for every database operation.
 */
declare global {
  // This prevents multiple instances in development due to hot reloading
  var __prisma: PrismaClient | undefined;
}

/**
 * Create Prisma Client with Configuration
 * 
 * The Prisma client handles all database operations like creating, reading,
 * updating, and deleting data. It's type-safe, meaning it helps prevent errors.
 */
export const prisma = globalThis.__prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' 
    ? ['query', 'info', 'warn', 'error']
    : ['error'],
});

// Store the client globally in development to prevent multiple instances
if (process.env.NODE_ENV !== 'production') {
  globalThis.__prisma = prisma;
}

/**
 * Database Connection Health Check
 * 
 * This function tests if we can connect to the database.
 * Useful for startup checks and health monitoring.
 */
export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    logger.info('✅ Database connection successful');
    return true;
  } catch (error) {
    logger.error('❌ Database connection failed', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    return false;
  }
}

/**
 * Graceful Database Disconnect
 * 
 * This function properly closes the database connection.
 * Important for clean shutdowns and preventing connection leaks.
 */
export async function disconnectDatabase(): Promise<void> {
  try {
    await prisma.$disconnect();
    logger.info('Database disconnected successfully');
  } catch (error) {
    logger.error('Error disconnecting from database', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * Database Statistics
 * 
 * Get basic statistics about the database for monitoring.
 */
export async function getDatabaseStats() {
  try {
    const [
      sessionCount,
      messageCount,
      itineraryCount,
      activityCount,
      feedbackCount
    ] = await Promise.all([
      prisma.session.count(),
      prisma.message.count(),
      prisma.itinerary.count(),
      prisma.activity.count(),
      prisma.feedback.count()
    ]);

    return {
      sessions: sessionCount,
      messages: messageCount,
      itineraries: itineraryCount,
      activities: activityCount,
      feedbacks: feedbackCount,
      timestamp: new Date()
    };
  } catch (error) {
    logger.error('Error getting database statistics', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    return null;
  }
}

// Export the Prisma client as the default export
export default prisma;