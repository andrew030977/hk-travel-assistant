/**
 * Session Database Service
 * 
 * This service handles all database operations related to user sessions.
 * Sessions track individual conversations and store related data.
 * 
 * For beginners: Think of a session as a conversation thread.
 * Each time someone starts chatting, we create a session to keep track
 * of their messages, preferences, and any itineraries we create for them.
 */

import { prisma } from '../index';
import { logger } from '../../utils/logger';

/**
 * Create a new session
 * 
 * When a user starts a new conversation, we create a session to track it.
 * Each session has a unique ID that we use to group related messages.
 */
export async function createSession(sessionId: string) {
  try {
    const session = await prisma.session.create({
      data: {
        sessionId
      }
    });

    logger.info('Created new session', { sessionId });
    return session;
  } catch (error) {
    logger.error('Error creating session', {
      sessionId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Get session by ID
 * 
 * Retrieve a session and optionally include related data like messages.
 */
export async function getSession(sessionId: string, includeMessages = false) {
  try {
    const session = await prisma.session.findUnique({
      where: { sessionId },
      include: {
        messages: includeMessages ? {
          orderBy: { timestamp: 'asc' }
        } : false,
        itineraries: false,
        feedbacks: false
      }
    });

    return session;
  } catch (error) {
    logger.error('Error getting session', {
      sessionId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Get or create session
 * 
 * If a session exists, return it. If not, create a new one.
 * This is useful when we're not sure if a session already exists.
 */
export async function getOrCreateSession(sessionId: string) {
  try {
    let session = await prisma.session.findUnique({
      where: { sessionId }
    });
    
    if (!session) {
      session = await createSession(sessionId);
    }

    return session;
  } catch (error) {
    logger.error('Error getting or creating session', {
      sessionId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Delete old sessions
 * 
 * Clean up sessions older than a specified number of days.
 * This helps keep the database from growing too large.
 */
export async function deleteOldSessions(daysOld = 30) {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await prisma.session.deleteMany({
      where: {
        updatedAt: {
          lt: cutoffDate
        }
      }
    });

    logger.info('Deleted old sessions', {
      count: result.count,
      cutoffDate: cutoffDate.toISOString()
    });

    return result.count;
  } catch (error) {
    logger.error('Error deleting old sessions', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Get session statistics
 * 
 * Get information about a session like message count, creation date, etc.
 */
export async function getSessionStats(sessionId: string) {
  try {
    const session = await prisma.session.findUnique({
      where: { sessionId },
      include: {
        _count: {
          select: {
            messages: true,
            itineraries: true,
            feedbacks: true
          }
        }
      }
    });

    if (!session) {
      return null;
    }

    return {
      sessionId: session.sessionId,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      messageCount: session._count.messages,
      itineraryCount: session._count.itineraries,
      feedbackCount: session._count.feedbacks
    };
  } catch (error) {
    logger.error('Error getting session stats', {
      sessionId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}