/**
 * Message Database Service
 * 
 * This service handles all database operations for chat messages.
 * Messages are the individual texts exchanged between users and the AI assistant.
 * 
 * For beginners: Every time you send a message or the AI responds,
 * we save it to the database so we can remember the conversation history.
 */

import { prisma } from '../index';
import { logger } from '../../utils/logger';
import { ConversationMessage } from '../../ai/types';

/**
 * Save a message to the database
 * 
 * When someone sends a message or the AI responds, we store it here.
 * This lets us keep track of the entire conversation.
 */
export async function saveMessage(
  sessionId: string,
  role: 'user' | 'assistant',
  content: string,
  metadata?: {
    intent?: string;
    entities?: string[];
    confidence?: number;
    tokensUsed?: number;
    processingTime?: number;
  }
) {
  try {
    const message = await prisma.message.create({
      data: {
        sessionId,
        role,
        content,
        intent: metadata?.intent,
        entities: metadata?.entities || [],
        confidence: metadata?.confidence,
        tokensUsed: metadata?.tokensUsed,
        processingTime: metadata?.processingTime
      }
    });

    logger.info('Saved message', {
      sessionId,
      role,
      messageId: message.id,
      contentLength: content.length
    });

    return message;
  } catch (error) {
    logger.error('Error saving message', {
      sessionId,
      role,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Get conversation history for a session
 * 
 * Retrieve all messages in a conversation, ordered by time.
 * This is used to show chat history and provide context to the AI.
 */
export async function getConversationHistory(
  sessionId: string,
  limit = 50
): Promise<ConversationMessage[]> {
  try {
    const messages = await prisma.message.findMany({
      where: { sessionId },
      orderBy: { timestamp: 'asc' },
      take: limit
    });

    // Convert database messages to the format expected by the AI
    return messages.map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
      timestamp: msg.timestamp,
      metadata: {
        intent: msg.intent || undefined,
        entities: msg.entities,
        confidence: msg.confidence || undefined
      }
    }));
  } catch (error) {
    logger.error('Error getting conversation history', {
      sessionId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Get recent messages for context
 * 
 * Get the last few messages to provide context for the AI.
 * This helps the AI understand what the conversation is about.
 */
export async function getRecentMessages(
  sessionId: string,
  count = 10
): Promise<ConversationMessage[]> {
  try {
    const messages = await prisma.message.findMany({
      where: { sessionId },
      orderBy: { timestamp: 'desc' },
      take: count
    });

    // Reverse to get chronological order and convert format
    return messages.reverse().map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
      timestamp: msg.timestamp,
      metadata: {
        intent: msg.intent || undefined,
        entities: msg.entities,
        confidence: msg.confidence || undefined
      }
    }));
  } catch (error) {
    logger.error('Error getting recent messages', {
      sessionId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Delete messages for a session
 * 
 * Remove all messages for a specific session.
 * Useful for privacy or when cleaning up old data.
 */
export async function deleteSessionMessages(sessionId: string) {
  try {
    const result = await prisma.message.deleteMany({
      where: { sessionId }
    });

    logger.info('Deleted session messages', {
      sessionId,
      count: result.count
    });

    return result.count;
  } catch (error) {
    logger.error('Error deleting session messages', {
      sessionId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Get message statistics
 * 
 * Get information about messages like total count, average length, etc.
 */
export async function getMessageStats(sessionId?: string) {
  try {
    const whereClause = sessionId ? { sessionId } : {};
    
    const [totalMessages, userMessages, assistantMessages] = await Promise.all([
      prisma.message.count({ where: whereClause }),
      prisma.message.count({ where: { ...whereClause, role: 'user' } }),
      prisma.message.count({ where: { ...whereClause, role: 'assistant' } })
    ]);

    // Get average processing time for assistant messages
    const avgProcessingTime = await prisma.message.aggregate({
      where: { ...whereClause, role: 'assistant', processingTime: { not: null } },
      _avg: { processingTime: true }
    });

    // Get total tokens used
    const totalTokens = await prisma.message.aggregate({
      where: { ...whereClause, tokensUsed: { not: null } },
      _sum: { tokensUsed: true }
    });

    return {
      totalMessages,
      userMessages,
      assistantMessages,
      averageProcessingTime: avgProcessingTime._avg.processingTime || 0,
      totalTokensUsed: totalTokens._sum.tokensUsed || 0,
      sessionId: sessionId || 'all'
    };
  } catch (error) {
    logger.error('Error getting message stats', {
      sessionId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Search messages by content
 * 
 * Find messages that contain specific text.
 * Useful for finding past conversations about specific topics.
 */
export async function searchMessages(
  searchTerm: string,
  sessionId?: string,
  limit = 20
) {
  try {
    const whereClause = {
      content: {
        contains: searchTerm,
        mode: 'insensitive' as const
      },
      ...(sessionId && { sessionId })
    };

    const messages = await prisma.message.findMany({
      where: whereClause,
      orderBy: { timestamp: 'desc' },
      take: limit,
      include: {
        session: {
          select: { sessionId: true }
        }
      }
    });

    return messages.map(msg => ({
      id: msg.id,
      sessionId: msg.sessionId,
      role: msg.role,
      content: msg.content,
      timestamp: msg.timestamp,
      confidence: msg.confidence
    }));
  } catch (error) {
    logger.error('Error searching messages', {
      searchTerm,
      sessionId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}