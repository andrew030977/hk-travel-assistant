import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { Activity } from '../models';
import { logger } from '../utils/logger';
import { 
  saveFeedback as saveFeedbackToDb,
  getActivityFeedback as getActivityFeedbackFromDb,
  getSessionFeedback as getSessionFeedbackFromDb,
  updateFeedback as updateFeedbackInDb,
  deleteFeedback as deleteFeedbackFromDb,
  getFeedbackStats,
  getTopRatedActivities,
  CreateFeedbackData
} from '../db/services';

/**
 * Feedback Routes
 * 
 * This file handles user feedback on activities and itineraries.
 * Users can rate activities, provide comments, and get updated suggestions.
 * 
 * For beginners: Think of this as the "review system" of our app.
 * Users can tell us what they liked or didn't like, and we use that
 * information to make better recommendations in the future.
 */

const router = Router();

/**
 * Request/Response Type Definitions
 * 
 * These define the structure of feedback data coming in and going out.
 */

// Schema for validating feedback submissions
const FeedbackRequestSchema = z.object({
  activityId: z.string()
    .min(1, 'Activity ID is required'),
  feedback: z.string()
    .min(1, 'Feedback cannot be empty')
    .max(1000, 'Feedback too long'),
  rating: z.number()
    .min(1, 'Rating must be between 1 and 5')
    .max(5, 'Rating must be between 1 and 5')
    .optional(),
  sessionId: z.string()
    .min(1, 'Session ID is required'),
  itineraryId: z.string().optional(),
  feedbackType: z.enum(['like', 'dislike', 'suggestion', 'complaint']).optional()
});

// TypeScript interfaces for our API
interface FeedbackRequest {
  activityId: string;
  feedback: string;
  rating?: number;
  sessionId: string;
  itineraryId?: string;
  feedbackType?: 'like' | 'dislike' | 'suggestion' | 'complaint';
}

interface FeedbackResponse {
  acknowledged: boolean;
  feedbackId: string;
  updatedSuggestions?: Activity[];
  message: string;
  timestamp: string;
}

/**
 * POST /api/feedback
 * 
 * Submit feedback on an activity or itinerary.
 * This helps improve future recommendations for the user and others.
 * 
 * For beginners: This is like leaving a review for a restaurant or hotel.
 * Your feedback helps the AI learn what you like and make better suggestions.
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    logger.info('Received feedback submission', { 
      sessionId: req.body.sessionId,
      activityId: req.body.activityId,
      hasRating: !!req.body.rating
    });

    // Validate the incoming request data
    const validatedData = FeedbackRequestSchema.parse(req.body) as FeedbackRequest;
    const { activityId, feedback, rating, sessionId, itineraryId, feedbackType } = validatedData;

    // Save feedback to database
    const savedFeedback = await saveFeedbackToDb({
      sessionId,
      activityId,
      rating: rating || 3, // Default to neutral if no rating
      comment: feedback,
      category: 'activity'
    });

    // Process the feedback and generate response
    const response: FeedbackResponse = {
      acknowledged: true,
      feedbackId: savedFeedback.id,
      message: 'Thank you for your feedback! We\'ll use it to improve your recommendations.',
      timestamp: new Date().toISOString()
    };

    logger.info('Processed feedback successfully', { 
      sessionId,
      feedbackId: response.feedbackId
    });

    res.json(response);

  } catch (error) {
    logger.error('Error processing feedback', { error });
    
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Invalid feedback data',
        details: error.errors
      });
    }

    res.status(500).json({
      error: 'Failed to process feedback',
      message: 'Sorry, we couldn\'t save your feedback. Please try again.'
    });
  }
});

/**
 * GET /api/feedback/activity/:activityId
 * 
 * Get all feedback for a specific activity.
 * Useful for showing user reviews and ratings.
 * 
 * For beginners: This is like reading reviews for a restaurant before you go.
 * You can see what other people thought about an activity.
 */
router.get('/activity/:activityId', async (req: Request, res: Response) => {
  try {
    const { activityId } = req.params;
    const { limit = '10', offset = '0' } = req.query;
    
    logger.info('Retrieving activity feedback', { 
      activityId,
      limit: Number(limit),
      offset: Number(offset)
    });

    const feedbackData = await getActivityFeedbackFromDb(activityId);

    res.json({
      feedback: feedbackData.feedback,
      averageRating: feedbackData.averageRating,
      totalCount: feedbackData.totalCount,
      activityId
    });

  } catch (error) {
    logger.error('Error retrieving activity feedback', { error });
    res.status(500).json({
      error: 'Failed to retrieve feedback'
    });
  }
});

/**
 * GET /api/feedback/session/:sessionId
 * 
 * Get all feedback submitted by a specific user session.
 * Useful for showing users their feedback history.
 * 
 * For beginners: This is like looking at all the reviews you've written.
 * You can see your feedback history and how it influenced your recommendations.
 */
router.get('/session/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    
    logger.info('Retrieving session feedback', { sessionId });

    const feedback = await getSessionFeedbackFromDb(sessionId);

    res.json({
      feedback,
      sessionId,
      total: feedback.length
    });

  } catch (error) {
    logger.error('Error retrieving session feedback', { error });
    res.status(500).json({
      error: 'Failed to retrieve feedback history'
    });
  }
});

/**
 * PUT /api/feedback/:feedbackId
 * 
 * Update existing feedback.
 * Users can edit their reviews if they change their mind.
 * 
 * For beginners: This is like editing a review you wrote earlier.
 * Maybe you visited the place again and want to update your opinion.
 */
router.put('/:feedbackId', async (req: Request, res: Response) => {
  try {
    const { feedbackId } = req.params;
    const updates = req.body;
    
    logger.info('Updating feedback', { feedbackId });

    // Validate the update data
    const validatedUpdates = FeedbackRequestSchema.partial().parse(updates);
    
    const updatedFeedback = await updateFeedbackInDb(feedbackId, {
      rating: validatedUpdates.rating,
      comment: validatedUpdates.feedback
    });

    res.json({
      feedback: updatedFeedback,
      message: 'Feedback updated successfully'
    });

  } catch (error) {
    logger.error('Error updating feedback', { error });
    
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Invalid update data',
        details: error.errors
      });
    }

    res.status(500).json({
      error: 'Failed to update feedback'
    });
  }
});

/**
 * DELETE /api/feedback/:feedbackId
 * 
 * Delete feedback.
 * Users can remove their reviews if they want to.
 * 
 * For beginners: This is like deleting a review you wrote.
 * Sometimes you might want to remove old feedback.
 */
router.delete('/:feedbackId', async (req: Request, res: Response) => {
  try {
    const { feedbackId } = req.params;
    
    logger.info('Deleting feedback', { feedbackId });

    await deleteFeedbackFromDb(feedbackId);

    res.json({
      message: 'Feedback deleted successfully'
    });

  } catch (error) {
    logger.error('Error deleting feedback', { error });
    res.status(500).json({
      error: 'Failed to delete feedback'
    });
  }
});

/**
 * GET /api/feedback/stats
 * 
 * Get overall feedback statistics.
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    logger.info('Getting feedback statistics');

    const stats = await getFeedbackStats();

    res.json(stats);

  } catch (error) {
    logger.error('Error getting feedback stats', { error });
    res.status(500).json({
      error: 'Failed to get feedback statistics'
    });
  }
});

/**
 * GET /api/feedback/top-rated
 * 
 * Get top-rated activities based on user feedback.
 */
router.get('/top-rated', async (req: Request, res: Response) => {
  try {
    const { limit = '10' } = req.query;
    
    logger.info('Getting top-rated activities', { limit: Number(limit) });

    const topActivities = await getTopRatedActivities(Number(limit));

    res.json({
      activities: topActivities,
      total: topActivities.length
    });

  } catch (error) {
    logger.error('Error getting top-rated activities', { error });
    res.status(500).json({
      error: 'Failed to get top-rated activities'
    });
  }
});

/**
 * Process Feedback Function
 * 
 * Core logic for handling user feedback and generating updated suggestions.
 * This analyzes the feedback and determines how to improve recommendations.
 * 
 * For beginners: This is the "learning" part of the AI.
 * It takes your feedback and figures out how to make better suggestions next time.
 */
async function processFeedback(feedbackData: FeedbackRequest): Promise<FeedbackResponse> {
  const { activityId, feedback, rating, sessionId, feedbackType } = feedbackData;
  
  // Generate a unique feedback ID
  const feedbackId = uuidv4();
  const timestamp = new Date().toISOString();

  // Analyze the feedback to determine sentiment and intent
  const sentiment = analyzeFeedbackSentiment(feedback);
  const intent = determineFeedbackIntent(feedback, feedbackType);

  // Generate updated suggestions based on feedback
  let updatedSuggestions: Activity[] | undefined;
  
  if (sentiment === 'negative' || intent === 'request_alternative') {
    updatedSuggestions = await generateAlternativeSuggestions(activityId, feedback, sessionId);
  }

  // Create response message based on feedback type
  const message = generateFeedbackResponseMessage(sentiment, intent, !!updatedSuggestions);

  // TODO: In a real app, this would save to database
  await saveFeedbackToDb({
    sessionId,
    activityId,
    rating: rating || 3, // Default to neutral if no rating
    comment: feedback,
    category: 'activity'
  });

  return {
    acknowledged: true,
    feedbackId,
    updatedSuggestions,
    message,
    timestamp
  };
}

/**
 * Helper Functions
 * 
 * These smaller functions help process different aspects of user feedback.
 */

function analyzeFeedbackSentiment(feedback: string): 'positive' | 'negative' | 'neutral' {
  const lowerFeedback = feedback.toLowerCase();
  
  // Simple keyword-based sentiment analysis (would use AI in real app)
  const positiveWords = ['love', 'great', 'amazing', 'excellent', 'wonderful', 'perfect', 'fantastic'];
  const negativeWords = ['hate', 'terrible', 'awful', 'boring', 'disappointing', 'waste', 'bad'];
  
  const positiveCount = positiveWords.filter(word => lowerFeedback.includes(word)).length;
  const negativeCount = negativeWords.filter(word => lowerFeedback.includes(word)).length;
  
  if (positiveCount > negativeCount) return 'positive';
  if (negativeCount > positiveCount) return 'negative';
  return 'neutral';
}

function determineFeedbackIntent(feedback: string, feedbackType?: string): string {
  if (feedbackType) return feedbackType;
  
  const lowerFeedback = feedback.toLowerCase();
  
  if (lowerFeedback.includes('suggest') || lowerFeedback.includes('recommend') || lowerFeedback.includes('instead')) {
    return 'request_alternative';
  }
  
  if (lowerFeedback.includes('too expensive') || lowerFeedback.includes('cheaper')) {
    return 'budget_concern';
  }
  
  if (lowerFeedback.includes('too crowded') || lowerFeedback.includes('busy')) {
    return 'crowd_concern';
  }
  
  return 'general_feedback';
}

async function generateAlternativeSuggestions(
  activityId: string, 
  feedback: string, 
  sessionId: string
): Promise<Activity[]> {
  
  // Mock alternative suggestions based on feedback
  // In a real app, this would use AI to find better alternatives
  
  const alternatives: Activity[] = [
    {
      id: uuidv4(),
      name: 'Alternative Activity Based on Your Feedback',
      description: 'We found this alternative that might better match your preferences based on your feedback.',
      location: {
        id: 'alternative-location',
        name: 'Alternative Location',
        coordinates: { lat: 22.2783, lng: 114.1747 },
        type: 'attraction',
        description: 'A location that addresses your concerns'
      },
      duration: 90,
      estimatedCost: 50, // Lower cost if budget was a concern
      category: 'attraction',
      tags: ['alternative', 'recommended', 'less-crowded'],
      mtrAccess: {
        nearestStation: 'Central',
        line: 'Island Line',
        walkingTime: 5
      },
      openingHours: {
        open: '09:00',
        close: '18:00'
      },
      difficulty: 'easy',
      tips: ['Based on your feedback, this might be a better fit for your preferences']
    }
  ];

  return alternatives;
}

function generateFeedbackResponseMessage(
  sentiment: string, 
  intent: string, 
  hasAlternatives: boolean
): string {
  
  if (sentiment === 'positive') {
    return "Thank you for the positive feedback! I'm glad you enjoyed this activity. I'll use this to recommend similar experiences.";
  }
  
  if (sentiment === 'negative' && hasAlternatives) {
    return "Thank you for your feedback. I understand this wasn't quite right for you. I've found some alternative suggestions that might be a better fit.";
  }
  
  if (intent === 'budget_concern') {
    return "I understand budget is a concern. I'll focus on more affordable options for your future recommendations.";
  }
  
  if (intent === 'crowd_concern') {
    return "I see you prefer less crowded places. I'll prioritize quieter, off-the-beaten-path experiences for you.";
  }
  
  return "Thank you for your feedback! This helps me provide better recommendations tailored to your preferences.";
}

async function saveFeedback(feedbackData: any): Promise<void> {
  // TODO: Save to database
  // For now, just log it
  logger.info('Saving feedback', { feedbackId: feedbackData.id });
}

async function getActivityFeedback(activityId: string, limit: number, offset: number) {
  // Mock feedback data
  return {
    activityId,
    feedback: [
      {
        id: uuidv4(),
        feedback: "Great activity! Really enjoyed the views.",
        rating: 5,
        timestamp: new Date().toISOString(),
        sentiment: 'positive'
      },
      {
        id: uuidv4(),
        feedback: "A bit crowded but still worth it.",
        rating: 4,
        timestamp: new Date().toISOString(),
        sentiment: 'neutral'
      }
    ],
    total: 2,
    averageRating: 4.5,
    limit,
    offset
  };
}

async function getSessionFeedback(sessionId: string) {
  // Mock session feedback
  return {
    sessionId,
    feedback: [
      {
        id: uuidv4(),
        activityId: 'activity-1',
        feedback: "Loved this place!",
        rating: 5,
        timestamp: new Date().toISOString()
      }
    ],
    total: 1
  };
}

async function updateFeedback(feedbackId: string, updates: any) {
  // Mock update
  return {
    id: feedbackId,
    ...updates,
    updatedAt: new Date().toISOString()
  };
}

async function deleteFeedback(feedbackId: string): Promise<void> {
  // Mock delete
  logger.info('Feedback deleted', { feedbackId });
}

export default router;