/**
 * Feedback Database Service
 * 
 * This service handles all database operations for user feedback.
 * Feedback includes ratings, comments, and suggestions about activities or itineraries.
 * 
 * For beginners: When users rate activities or leave comments about their experience,
 * we store that feedback to improve future recommendations.
 */

import { prisma } from '../index';
import { logger } from '../../utils/logger';

/**
 * Interface for creating feedback
 */
export interface CreateFeedbackData {
  sessionId: string;
  activityId?: string;
  rating: number;
  comment?: string;
  category?: 'activity' | 'itinerary' | 'general';
}

/**
 * Save user feedback
 * 
 * When users rate activities or leave comments, we store it here.
 * This helps us understand what users like and improve recommendations.
 */
export async function saveFeedback(feedbackData: CreateFeedbackData) {
  try {
    const feedback = await prisma.feedback.create({
      data: {
        sessionId: feedbackData.sessionId,
        activityId: feedbackData.activityId,
        rating: feedbackData.rating,
        comment: feedbackData.comment,
        category: feedbackData.category || 'general'
      }
    });

    logger.info('Saved feedback', {
      feedbackId: feedback.id,
      sessionId: feedbackData.sessionId,
      rating: feedbackData.rating,
      category: feedbackData.category
    });

    return feedback;
  } catch (error) {
    logger.error('Error saving feedback', {
      sessionId: feedbackData.sessionId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Get feedback for a specific activity
 * 
 * Retrieve all feedback for a particular activity to see how users rated it.
 */
export async function getActivityFeedback(activityId: string) {
  try {
    const feedback = await prisma.feedback.findMany({
      where: { activityId },
      orderBy: { createdAt: 'desc' },
      include: {
        session: {
          select: { sessionId: true }
        }
      }
    });

    // Calculate average rating
    const ratings = feedback.map(f => f.rating);
    const averageRating = ratings.length > 0 
      ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length 
      : 0;

    return {
      feedback: feedback.map(f => ({
        id: f.id,
        rating: f.rating,
        comment: f.comment,
        createdAt: f.createdAt,
        sessionId: f.session.sessionId
      })),
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
      totalCount: feedback.length
    };
  } catch (error) {
    logger.error('Error getting activity feedback', {
      activityId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Get feedback for a session
 * 
 * Retrieve all feedback left by a specific user session.
 */
export async function getSessionFeedback(sessionId: string) {
  try {
    const feedback = await prisma.feedback.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'desc' },
      include: {
        activity: {
          select: {
            id: true,
            name: true,
            category: true
          }
        }
      }
    });

    return feedback.map(f => ({
      id: f.id,
      rating: f.rating,
      comment: f.comment,
      category: f.category,
      createdAt: f.createdAt,
      activity: f.activity ? {
        id: f.activity.id,
        name: f.activity.name,
        category: f.activity.category
      } : null
    }));
  } catch (error) {
    logger.error('Error getting session feedback', {
      sessionId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Update feedback
 * 
 * Allow users to modify their previously submitted feedback.
 */
export async function updateFeedback(
  feedbackId: string,
  updates: Partial<Pick<CreateFeedbackData, 'rating' | 'comment'>>
) {
  try {
    const updatedFeedback = await prisma.feedback.update({
      where: { id: feedbackId },
      data: updates
    });

    logger.info('Updated feedback', {
      feedbackId,
      updates: Object.keys(updates)
    });

    return updatedFeedback;
  } catch (error) {
    logger.error('Error updating feedback', {
      feedbackId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Delete feedback
 * 
 * Remove feedback from the database.
 */
export async function deleteFeedback(feedbackId: string) {
  try {
    await prisma.feedback.delete({
      where: { id: feedbackId }
    });

    logger.info('Deleted feedback', { feedbackId });
    return true;
  } catch (error) {
    logger.error('Error deleting feedback', {
      feedbackId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Get feedback statistics
 * 
 * Get overall statistics about feedback to understand user satisfaction.
 */
export async function getFeedbackStats() {
  try {
    const [
      totalFeedback,
      averageRating,
      ratingDistribution,
      categoryStats
    ] = await Promise.all([
      // Total feedback count
      prisma.feedback.count(),
      
      // Average rating
      prisma.feedback.aggregate({
        _avg: { rating: true }
      }),
      
      // Rating distribution (1-5 stars)
      Promise.all([1, 2, 3, 4, 5].map(rating =>
        prisma.feedback.count({ where: { rating } })
      )),
      
      // Feedback by category
      prisma.feedback.groupBy({
        by: ['category'],
        _count: { category: true },
        _avg: { rating: true }
      })
    ]);

    return {
      totalFeedback,
      averageRating: Math.round((averageRating._avg.rating || 0) * 10) / 10,
      ratingDistribution: {
        1: ratingDistribution[0],
        2: ratingDistribution[1],
        3: ratingDistribution[2],
        4: ratingDistribution[3],
        5: ratingDistribution[4]
      },
      categoryStats: categoryStats.map(stat => ({
        category: stat.category,
        count: stat._count.category,
        averageRating: Math.round((stat._avg.rating || 0) * 10) / 10
      }))
    };
  } catch (error) {
    logger.error('Error getting feedback stats', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Get top-rated activities
 * 
 * Find activities with the highest average ratings.
 */
export async function getTopRatedActivities(limit = 10) {
  try {
    const topActivities = await prisma.activity.findMany({
      include: {
        feedbacks: {
          select: { rating: true }
        },
        location: {
          select: { name: true, mtrStation: true }
        }
      },
      take: limit * 3 // Get more to filter out those with too few ratings
    });

    // Calculate average ratings and filter
    const activitiesWithRatings = topActivities
      .map(activity => {
        const ratings = activity.feedbacks.map(f => f.rating);
        const averageRating = ratings.length > 0 
          ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length 
          : 0;
        
        return {
          id: activity.id,
          name: activity.name,
          category: activity.category,
          location: activity.location.name,
          mtrStation: activity.location.mtrStation,
          averageRating: Math.round(averageRating * 10) / 10,
          ratingCount: ratings.length,
          estimatedCost: activity.estimatedCost
        };
      })
      .filter(activity => activity.ratingCount >= 3) // At least 3 ratings
      .sort((a, b) => b.averageRating - a.averageRating)
      .slice(0, limit);

    return activitiesWithRatings;
  } catch (error) {
    logger.error('Error getting top-rated activities', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}