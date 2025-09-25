import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { 
  TravelPurpose, 
  TravelPurposeSchema,
  UserPreferences, 
  UserPreferencesSchema,
  Itinerary, 
  Activity,
  createDefaultUserPreferences 
} from '../models';
import { logger } from '../utils/logger';
import { 
  getItinerary,
  getSessionItineraries,
  updateItinerary as updateItineraryInDb,
  deleteItinerary
} from '../db/services';

/**
 * Itinerary Routes
 * 
 * This file handles all itinerary-related API endpoints.
 * Users can generate new itineraries, retrieve existing ones, and get activity suggestions.
 * 
 * For beginners: Think of this as the "travel planner" part of our app.
 * It creates detailed day-by-day travel plans based on what users want to do.
 */

const router = Router();

/**
 * Request/Response Type Definitions
 * 
 * These define what data we expect when generating itineraries
 * and what we send back to users.
 */

// Schema for validating itinerary generation requests
const ItineraryRequestSchema = z.object({
  purpose: TravelPurposeSchema,
  duration: z.number()
    .int('Duration must be a whole number of days')
    .min(1, 'Duration must be at least 1 day')
    .max(14, 'Duration cannot exceed 14 days'),
  preferences: UserPreferencesSchema,
  feedback: z.array(z.object({
    activityId: z.string(),
    feedback: z.string(),
    rating: z.number().min(1).max(5).optional()
  })).optional(),
  sessionId: z.string().min(1, 'Session ID is required')
});

// TypeScript interfaces for our API
interface ItineraryRequest {
  purpose: TravelPurpose;
  duration: number;
  preferences: UserPreferences;
  feedback?: Array<{
    activityId: string;
    feedback: string;
    rating?: number;
  }>;
  sessionId: string;
}

interface ItineraryResponse {
  itinerary: Itinerary;
  alternatives: Activity[];
  confidence: number;
  generationTime: number;
}

/**
 * POST /api/itinerary/generate
 * 
 * Generate a new travel itinerary based on user preferences.
 * This is the main endpoint for creating personalized travel plans.
 * 
 * For beginners: This is like asking a travel agent to create a custom trip plan.
 * You tell them what you like, how long you're staying, and your budget,
 * and they create a detailed day-by-day itinerary for you.
 */
router.post('/generate', async (req: Request, res: Response) => {
  const startTime = Date.now();
  
  try {
    logger.info('Generating new itinerary', { 
      sessionId: req.body.sessionId,
      purpose: req.body.purpose,
      duration: req.body.duration
    });

    // Validate the incoming request data
    const validatedData = ItineraryRequestSchema.parse(req.body) as ItineraryRequest;
    const { purpose, duration, preferences, feedback, sessionId } = validatedData;

    // Generate the itinerary based on user preferences
    const itinerary = await generateItinerary(purpose, duration, preferences, feedback);
    
    // Get alternative activity suggestions
    const alternatives = await getAlternativeActivities(purpose, preferences);
    
    // Calculate confidence score (mock implementation)
    const confidence = calculateConfidenceScore(preferences, feedback);
    
    const generationTime = Date.now() - startTime;

    const response: ItineraryResponse = {
      itinerary,
      alternatives,
      confidence,
      generationTime
    };

    logger.info('Generated itinerary successfully', { 
      sessionId,
      itineraryId: itinerary.id,
      generationTime,
      confidence
    });

    res.json(response);

  } catch (error) {
    logger.error('Error generating itinerary', { error });
    
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Invalid request data',
        details: error.errors
      });
    }

    res.status(500).json({
      error: 'Failed to generate itinerary',
      message: 'Sorry, I couldn\'t create your itinerary. Please try again.'
    });
  }
});

/**
 * GET /api/itinerary/:id
 * 
 * Retrieve a specific itinerary by its ID from the database.
 * 
 * For beginners: This is like looking up a saved travel plan.
 * Each itinerary has a unique ID, and this endpoint finds it for you.
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    logger.info('Retrieving itinerary', { itineraryId: id });

    const itinerary = await getItinerary(id);

    if (!itinerary) {
      return res.status(404).json({
        error: 'Itinerary not found',
        message: 'The requested itinerary could not be found.'
      });
    }

    res.json({ itinerary });

  } catch (error) {
    logger.error('Error retrieving itinerary', { error });
    res.status(500).json({
      error: 'Failed to retrieve itinerary'
    });
  }
});

/**
 * PUT /api/itinerary/:id
 * 
 * Update an existing itinerary with user modifications.
 * Users can customize their itineraries after they're generated.
 * 
 * For beginners: This is like editing your travel plan.
 * Maybe you want to change a restaurant or add an extra activity.
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    logger.info('Updating itinerary', { itineraryId: id, updates });

    const updatedItinerary = await updateItineraryInDb(id, updates);

    res.json({ 
      itinerary: updatedItinerary,
      message: 'Itinerary updated successfully'
    });

  } catch (error) {
    logger.error('Error updating itinerary', { error });
    res.status(500).json({
      error: 'Failed to update itinerary'
    });
  }
});

/**
 * GET /api/itinerary/session/:sessionId
 * 
 * Get all itineraries for a specific session.
 */
router.get('/session/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    
    logger.info('Getting session itineraries', { sessionId });

    const itineraries = await getSessionItineraries(sessionId);

    res.json({ 
      itineraries,
      total: itineraries.length
    });

  } catch (error) {
    logger.error('Error getting session itineraries', { error });
    res.status(500).json({
      error: 'Failed to get session itineraries'
    });
  }
});

/**
 * DELETE /api/itinerary/:id
 * 
 * Delete an itinerary from the database.
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    logger.info('Deleting itinerary', { itineraryId: id });

    await deleteItinerary(id);

    res.json({ 
      message: 'Itinerary deleted successfully'
    });

  } catch (error) {
    logger.error('Error deleting itinerary', { error });
    res.status(500).json({
      error: 'Failed to delete itinerary'
    });
  }
});

/**
 * GET /api/itinerary/activities/suggestions
 * 
 * Get activity suggestions based on user preferences.
 * Useful for showing users what they might like to add to their itinerary.
 * 
 * For beginners: This is like getting recommendations for things to do.
 * Based on what you like, it suggests activities you might enjoy.
 */
router.get('/activities/suggestions', async (req: Request, res: Response) => {
  try {
    const { purpose, budget, interests } = req.query;
    
    logger.info('Getting activity suggestions', { purpose, budget, interests });

    const suggestions = await getActivitySuggestions({
      purpose: purpose as TravelPurpose,
      budget: budget as string,
      interests: interests ? (interests as string).split(',') : []
    });

    res.json({ 
      suggestions,
      total: suggestions.length
    });

  } catch (error) {
    logger.error('Error getting activity suggestions', { error });
    res.status(500).json({
      error: 'Failed to get activity suggestions'
    });
  }
});



/**
 * Generate Itinerary Function
 * 
 * Core logic for creating personalized itineraries.
 * This will be replaced with real AI logic later.
 * 
 * For beginners: This is the "brain" that creates your travel plan.
 * It takes your preferences and creates a detailed day-by-day schedule.
 */
async function generateItinerary(
  purpose: TravelPurpose,
  duration: number,
  preferences: UserPreferences,
  feedback?: ItineraryRequest['feedback']
): Promise<Itinerary> {
  
  // Simulate AI processing time
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Create base itinerary structure
  const itinerary: Itinerary = {
    id: uuidv4(),
    title: generateItineraryTitle(purpose, duration),
    duration,
    purpose,
    days: [],
    transportInfo: [],
    totalEstimatedCost: 0,
    createdAt: new Date(),
    lastModified: new Date(),
    summary: generateItinerarySummary(purpose, duration, preferences)
  };

  // Generate activities for each day
  let totalCost = 0;
  for (let day = 1; day <= duration; day++) {
    const dayActivities = await generateDayActivities(day, purpose, preferences);
    const dayCost = dayActivities.reduce((sum, activity) => sum + activity.estimatedCost, 0);
    const dayTravelTime = dayActivities.length * 15; // Estimate 15 min travel between activities
    
    itinerary.days.push({
      day,
      date: new Date(Date.now() + day * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      activities: dayActivities,
      estimatedCost: dayCost,
      totalTravelTime: dayTravelTime,
      theme: generateDayTheme(day, purpose)
    });
    
    totalCost += dayCost;
  }

  itinerary.totalEstimatedCost = totalCost;
  itinerary.tips = generateItineraryTips(purpose, preferences);

  return itinerary;
}

/**
 * Helper Functions
 * 
 * These smaller functions help create different parts of the itinerary.
 * Breaking the code into smaller pieces makes it easier to understand and maintain.
 */

function generateItineraryTitle(purpose: TravelPurpose, duration: number): string {
  const purposeNames = {
    [TravelPurpose.SIGHTSEEING]: 'Sightseeing Adventure',
    [TravelPurpose.FOOD_TOUR]: 'Culinary Journey',
    [TravelPurpose.BUSINESS]: 'Business Travel Guide',
    [TravelPurpose.SHOPPING]: 'Shopping Expedition',
    [TravelPurpose.CULTURE]: 'Cultural Discovery',
    [TravelPurpose.NIGHTLIFE]: 'Nightlife Experience'
  };

  return `${duration}-Day Hong Kong ${purposeNames[purpose]}`;
}

function generateItinerarySummary(purpose: TravelPurpose, duration: number, preferences: UserPreferences): string {
  const budgetText = preferences.budgetRange === 'high' ? 'premium' : 
                    preferences.budgetRange === 'low' ? 'budget-friendly' : 'well-balanced';
  
  return `A ${budgetText} ${duration}-day Hong Kong itinerary focused on ${purpose.replace('_', ' ')} experiences, designed for ${preferences.groupSize} ${preferences.groupSize === 1 ? 'person' : 'people'}.`;
}

function generateDayTheme(day: number, purpose: TravelPurpose): string {
  const themes = {
    [TravelPurpose.SIGHTSEEING]: ['Iconic Views', 'Cultural Heritage', 'Local Neighborhoods'],
    [TravelPurpose.FOOD_TOUR]: ['Street Food Adventure', 'Traditional Cuisine', 'Modern Dining'],
    [TravelPurpose.BUSINESS]: ['Business District', 'Networking Venues', 'Quick Sightseeing'],
    [TravelPurpose.SHOPPING]: ['Luxury Shopping', 'Local Markets', 'Unique Finds'],
    [TravelPurpose.CULTURE]: ['Historical Sites', 'Art & Museums', 'Traditional Crafts'],
    [TravelPurpose.NIGHTLIFE]: ['Evening Entertainment', 'Night Markets', 'Rooftop Bars']
  };

  const dayThemes = themes[purpose];
  return dayThemes[(day - 1) % dayThemes.length];
}

async function generateDayActivities(day: number, purpose: TravelPurpose, preferences: UserPreferences): Promise<Activity[]> {
  // This is a simplified version - real implementation would use AI
  const sampleActivities: Activity[] = [
    {
      id: uuidv4(),
      name: `Day ${day} Activity`,
      description: `A wonderful ${purpose} activity for day ${day} of your Hong Kong trip.`,
      location: {
        id: `location-${day}`,
        name: `Hong Kong Location ${day}`,
        coordinates: { lat: 22.2783 + (day * 0.01), lng: 114.1747 + (day * 0.01) },
        type: 'attraction',
        description: `Popular ${purpose} location`
      },
      duration: 120,
      estimatedCost: preferences.budgetRange === 'high' ? 200 : preferences.budgetRange === 'low' ? 50 : 100,
      category: purpose,
      tags: [purpose, 'recommended'],
      mtrAccess: {
        nearestStation: 'Central',
        line: 'Island Line',
        walkingTime: 10
      },
      openingHours: {
        open: '09:00',
        close: '18:00'
      },
      difficulty: 'easy'
    }
  ];

  return sampleActivities;
}

async function getAlternativeActivities(purpose: TravelPurpose, preferences: UserPreferences): Promise<Activity[]> {
  // Mock alternative activities
  return [
    {
      id: uuidv4(),
      name: 'Alternative Activity',
      description: 'An alternative option you might enjoy',
      location: {
        id: 'alt-location',
        name: 'Alternative Location',
        coordinates: { lat: 22.2783, lng: 114.1747 },
        type: 'attraction',
        description: 'Alternative location'
      },
      duration: 90,
      estimatedCost: 75,
      category: purpose,
      tags: ['alternative', purpose],
      mtrAccess: {
        nearestStation: 'Admiralty',
        line: 'Island Line',
        walkingTime: 5
      },
      openingHours: {
        open: '10:00',
        close: '19:00'
      },
      difficulty: 'easy'
    }
  ];
}

function calculateConfidenceScore(preferences: UserPreferences, feedback?: ItineraryRequest['feedback']): number {
  // Mock confidence calculation
  let confidence = 0.8; // Base confidence
  
  if (preferences.interests && preferences.interests.length > 0) {
    confidence += 0.1; // Boost for specific interests
  }
  
  if (feedback && feedback.length > 0) {
    confidence += 0.05; // Boost for user feedback
  }
  
  return Math.min(confidence, 1.0);
}

async function generateSampleItinerary(id: string): Promise<Itinerary | null> {
  // Generate a sample itinerary for testing
  return generateItinerary(
    TravelPurpose.SIGHTSEEING,
    3,
    createDefaultUserPreferences()
  );
}



async function getActivitySuggestions(params: { purpose: TravelPurpose; budget: string; interests: string[] }): Promise<Activity[]> {
  // Mock activity suggestions
  return [
    {
      id: uuidv4(),
      name: 'Suggested Activity',
      description: 'A great activity suggestion based on your preferences',
      location: {
        id: 'suggestion-location',
        name: 'Suggested Location',
        coordinates: { lat: 22.2783, lng: 114.1747 },
        type: 'attraction',
        description: 'Recommended location'
      },
      duration: 120,
      estimatedCost: 100,
      category: params.purpose,
      tags: ['suggested', ...params.interests],
      mtrAccess: {
        nearestStation: 'Central',
        line: 'Island Line',
        walkingTime: 8
      },
      openingHours: {
        open: '09:00',
        close: '18:00'
      },
      difficulty: 'easy'
    }
  ];
}

function generateItineraryTips(purpose: TravelPurpose, preferences: UserPreferences): string[] {
  const baseTips = [
    "Get an Octopus Card for easy payment on transport and at many shops",
    "Download the MTR app for real-time train information",
    "Learn basic Cantonese phrases - locals appreciate the effort"
  ];

  const purposeTips = {
    [TravelPurpose.SIGHTSEEING]: ["Visit popular attractions early to avoid crowds", "Bring a portable charger for photos"],
    [TravelPurpose.FOOD_TOUR]: ["Try street food from busy stalls for freshness", "Don't be afraid to point at menu items"],
    [TravelPurpose.BUSINESS]: ["Dress formally for business meetings", "Book restaurants in advance for client dinners"],
    [TravelPurpose.SHOPPING]: ["Bargain at street markets but not in malls", "Keep receipts for tax refunds"],
    [TravelPurpose.CULTURE]: ["Respect local customs at temples", "Many museums offer free admission on certain days"],
    [TravelPurpose.NIGHTLIFE]: ["Start early - many places close by 2 AM", "Try local bars in Lan Kwai Fong"]
  };

  return [...baseTips, ...purposeTips[purpose]];
}

export default router;