import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { TravelPurpose, Itinerary, Activity, UserPreferences, createDefaultUserPreferences } from '../models';
import { logger } from '../utils/logger';
import { getAIService } from '../ai/service';
import { ConversationContext, ExtractedUserInfo } from '../ai/types';
import { 
  getOrCreateSession, 
  saveMessage, 
  getRecentMessages,
  saveItinerary 
} from '../db/services';

/**
 * Chat Routes
 * 
 * This file handles all chat-related API endpoints for the Hong Kong Travel Assistant.
 * Users send messages here and get AI responses back.
 * 
 * For beginners: Think of this as the "brain" that processes what users say
 * and figures out how to respond. It's like having a conversation with a smart assistant.
 */

const router = Router();

/**
 * Request/Response Type Definitions
 * 
 * These define the structure of data coming in and going out of our API.
 * Zod schemas validate the data to make sure it's in the right format.
 */

// Schema for validating incoming chat messages
const ChatRequestSchema = z.object({
  message: z.string()
    .min(1, 'Message cannot be empty')
    .max(1000, 'Message too long'),
  sessionId: z.string()
    .min(1, 'Session ID is required'),
  context: z.object({
    previousMessages: z.number().optional(),
    currentItinerary: z.string().optional(),
    userPreferences: z.any().optional() // Will be validated separately
  }).optional()
});

// TypeScript interfaces for our API
interface ChatRequest {
  message: string;
  sessionId: string;
  context?: {
    previousMessages?: number;
    currentItinerary?: string;
    userPreferences?: UserPreferences;
  };
}

interface ChatResponse {
  response: string;
  itinerary?: Itinerary;
  followUpQuestions?: string[];
  sessionId: string;
  timestamp: string;
}

/**
 * POST /api/chat/message
 * 
 * Main chat endpoint where users send messages and get AI responses.
 * This is where the conversation happens!
 * 
 * For beginners: This is like sending a text message to the AI assistant.
 * You send your message, and it sends back a helpful response.
 */
router.post('/message', async (req: Request, res: Response) => {
  try {
    logger.info('Received chat message', { 
      sessionId: req.body.sessionId,
      messageLength: req.body.message?.length 
    });

    // Validate the incoming request data
    const validatedData = ChatRequestSchema.parse(req.body) as ChatRequest;
    const { message, sessionId, context } = validatedData;

    // Process the user's message and generate a response
    const response = await processUserMessage(message, sessionId, context);

    logger.info('Generated chat response', { 
      sessionId,
      hasItinerary: !!response.itinerary,
      responseLength: response.response.length
    });

    res.json(response);

  } catch (error) {
    logger.error('Error processing chat message', { error });
    
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Invalid request data',
        details: error.errors
      });
    }

    res.status(500).json({
      error: 'Failed to process message',
      message: 'Sorry, I encountered an error. Please try again.'
    });
  }
});

/**
 * GET /api/chat/history/:sessionId
 * 
 * Retrieve chat history for a specific session.
 * Useful for when users refresh the page or come back later.
 * 
 * For beginners: This is like looking at your message history in a chat app.
 * It shows all the previous messages in your conversation.
 */
router.get('/history/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    
    logger.info('Retrieving chat history', { sessionId });

    // Get conversation history from database
    const messages = await getRecentMessages(sessionId, 50);
    
    const history = {
      sessionId,
      messages: messages.map(msg => ({
        id: uuidv4(), // Generate ID for frontend compatibility
        content: msg.content,
        sender: msg.role,
        timestamp: msg.timestamp.toISOString(),
        type: 'text',
        confidence: msg.metadata?.confidence
      })),
      totalMessages: messages.length
    };

    res.json(history);

  } catch (error) {
    logger.error('Error retrieving chat history', { error });
    res.status(500).json({
      error: 'Failed to retrieve chat history'
    });
  }
});

/**
 * Process User Message Function
 * 
 * This is the core logic that uses AWS Bedrock AI to analyze what the user said 
 * and generate intelligent, personalized responses about Hong Kong travel.
 * 
 * For beginners: This is where the real AI magic happens! Instead of pre-written responses,
 * we now send the user's message to Claude (AWS's AI) and get back smart, personalized answers.
 */
async function processUserMessage(
  message: string, 
  sessionId: string, 
  context?: ChatRequest['context']
): Promise<ChatResponse> {
  
  const timestamp = new Date().toISOString();

  try {
    // Ensure session exists in database
    await getOrCreateSession(sessionId);

    // Build conversation context for the AI
    const conversationContext: ConversationContext = {
      sessionId,
      messageHistory: await getRecentMessages(sessionId, 10),
      userPreferences: context?.userPreferences,
      extractedInfo: await getOrCreateExtractedInfo(sessionId)
    };

    // Save user message to database
    await saveMessage(sessionId, 'user', message);

    // Get the configured AI service
    const aiService = getAIService();
    
    // First, extract any new information from the user's message
    const newInfo = await aiService.extractUserInfo(
      message, 
      conversationContext.extractedInfo
    );

    // Update extracted information
    conversationContext.extractedInfo = {
      ...conversationContext.extractedInfo,
      ...newInfo
    };

    // Determine if this should generate an itinerary or just chat
    const shouldGenerateItinerary = await shouldCreateItinerary(message, conversationContext.extractedInfo);

    let aiResponse;
    
    if (shouldGenerateItinerary) {
      // Generate a detailed itinerary using AI
      logger.info('Generating itinerary with AI', { sessionId, extractedInfo: conversationContext.extractedInfo });
      aiResponse = await aiService.generateItinerary(message, conversationContext, conversationContext.extractedInfo);
    } else {
      // Have a general conversation
      logger.info('Processing chat message with AI', { sessionId });
      aiResponse = await aiService.chatResponse(message, conversationContext, conversationContext.extractedInfo);
    }

    // Save AI response to database
    await saveMessage(sessionId, 'assistant', aiResponse.content, {
      confidence: aiResponse.confidence,
      tokensUsed: aiResponse.tokensUsed.total,
      processingTime: aiResponse.processingTime
    });

    // Save itinerary if one was generated
    if (aiResponse.itinerary) {
      await saveItinerary(sessionId, aiResponse.itinerary);
    }

    return {
      response: aiResponse.content,
      itinerary: aiResponse.itinerary,
      followUpQuestions: aiResponse.followUpQuestions,
      sessionId,
      timestamp
    };

  } catch (error) {
    logger.error('Error processing message with AI', { 
      sessionId, 
      error: error instanceof Error ? error.message : 'Unknown error'
    });

    // Fallback to a helpful error response
    return {
      response: "I apologize, but I'm having trouble processing your request right now. Let me help you with some general Hong Kong travel information instead. What would you like to know about visiting Hong Kong?",
      followUpQuestions: [
        "What type of activities interest you most?",
        "How many days are you planning to visit?",
        "What's your budget range for the trip?"
      ],
      sessionId,
      timestamp
    };
  }
}

/**
 * Helper Functions for AI Integration
 * 
 * These functions support the AI processing by managing user information,
 * conversation context, and decision-making logic.
 */

/**
 * Get or create extracted user information for a session
 * 
 * For beginners: This keeps track of what we've learned about each user
 * so we can provide more personalized recommendations over time.
 */
async function getOrCreateExtractedInfo(sessionId: string): Promise<ExtractedUserInfo> {
  // TODO: Load from database/session storage
  // For now, return empty info that will be populated by AI
  return {
    travelPurpose: undefined,
    duration: undefined,
    budgetRange: undefined,
    groupSize: undefined,
    interests: [],
    dietaryRestrictions: [],
    avoidCrowds: undefined,
    preferOutdoor: undefined
  };
}

/**
 * Determine if we should generate an itinerary based on user message and context
 * 
 * For beginners: This decides whether the user is ready for a detailed travel plan
 * or if they're still in the "asking questions" phase.
 */
async function shouldCreateItinerary(message: string, extractedInfo: ExtractedUserInfo): Promise<boolean> {
  const messageLower = message.toLowerCase();
  
  // Strong indicators that user wants an itinerary
  const itineraryKeywords = [
    'itinerary', 'plan', 'schedule', 'create', 'generate', 'make me',
    'day by day', 'what should i do', 'help me plan'
  ];
  
  const hasItineraryKeyword = itineraryKeywords.some(keyword => messageLower.includes(keyword));
  
  // Check if we have enough information to create an itinerary
  const hasBasicInfo = !!(extractedInfo.duration && extractedInfo.travelPurpose);
  
  // User explicitly asks for itinerary OR we have enough info and they mention duration
  return hasItineraryKeyword || (hasBasicInfo && !!messageLower.match(/\d+\s*days?/));
}

/**
 * Save conversation context to session storage
 * 
 * For beginners: This remembers what we've learned about the user
 * so future conversations can be more personalized.
 */
async function saveConversationContext(sessionId: string, context: ConversationContext): Promise<void> {
  // TODO: Implement session storage (database, Redis, etc.)
  logger.info('Saving conversation context', { 
    sessionId, 
    extractedInfo: context.extractedInfo 
  });
}

/**
 * Generate Sample Itinerary Function (Fallback)
 * 
 * Creates a basic itinerary as a fallback when AI is unavailable.
 * This ensures the app still works even if there are AI service issues.
 * 
 * For beginners: This is a backup plan in case the AI doesn't work.
 * It creates a simple travel plan so users still get something useful.
 */
async function generateSampleItinerary(sessionId: string): Promise<Itinerary> {
  const sampleItinerary: Itinerary = {
    id: uuidv4(),
    title: "3-Day Hong Kong Highlights",
    duration: 3,
    purpose: TravelPurpose.SIGHTSEEING,
    days: [
      {
        day: 1,
        date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Tomorrow
        activities: [
          {
            id: uuidv4(),
            name: "Victoria Peak",
            description: "Take the historic Peak Tram to Hong Kong's most famous viewpoint for breathtaking panoramic views of the city skyline and Victoria Harbour.",
            location: {
              id: 'victoria-peak',
              name: 'Victoria Peak',
              coordinates: { lat: 22.2783, lng: 114.1747 },
              type: 'attraction',
              description: 'Iconic mountain peak with city views',
              mtrStation: 'Central Station',
              address: 'Victoria Peak, Hong Kong'
            },
            duration: 180, // 3 hours
            estimatedCost: 65, // Peak Tram + Sky Terrace
            category: 'attraction',
            tags: ['iconic-view', 'tourist-hotspot', 'family-friendly'],
            mtrAccess: {
              nearestStation: 'Central',
              line: 'Island Line',
              walkingTime: 10
            },
            openingHours: {
              open: '07:00',
              close: '24:00'
            },
            userRating: 4.5,
            difficulty: 'easy',
            bestTimeToVisit: 'sunset',
            tips: ['Book Peak Tram tickets online to skip the queue', 'Visit during sunset for the best views']
          }
        ],
        estimatedCost: 300,
        totalTravelTime: 60,
        theme: 'Iconic Hong Kong Views'
      },
      {
        day: 2,
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Day after tomorrow
        activities: [
          {
            id: uuidv4(),
            name: "Star Ferry & Tsim Sha Tsui Promenade",
            description: "Take the historic Star Ferry across Victoria Harbour and stroll along the Tsim Sha Tsui Promenade for stunning harbor views.",
            location: {
              id: 'tsim-sha-tsui-pier',
              name: 'Tsim Sha Tsui Star Ferry Pier',
              coordinates: { lat: 22.2940, lng: 114.1685 },
              type: 'transport',
              description: 'Historic ferry terminal with harbor views',
              mtrStation: 'Tsim Sha Tsui',
              address: 'Tsim Sha Tsui, Kowloon, Hong Kong'
            },
            duration: 120, // 2 hours
            estimatedCost: 3, // Ferry fare
            category: 'transport',
            tags: ['iconic-view', 'budget-friendly', 'historic'],
            mtrAccess: {
              nearestStation: 'Tsim Sha Tsui',
              line: 'Tsuen Wan Line',
              walkingTime: 5
            },
            openingHours: {
              open: '06:30',
              close: '23:30'
            },
            userRating: 4.3,
            difficulty: 'easy',
            bestTimeToVisit: 'evening',
            tips: ['Perfect for photos of Hong Kong Island skyline', 'Time your visit for the Symphony of Lights show at 8pm']
          }
        ],
        estimatedCost: 250,
        totalTravelTime: 45,
        theme: 'Harbor Views & Local Transport'
      },
      {
        day: 3,
        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Three days from now
        activities: [
          {
            id: uuidv4(),
            name: "Temple Street Night Market",
            description: "Experience Hong Kong's most famous night market with street food, fortune tellers, and local shopping in a vibrant atmosphere.",
            location: {
              id: 'temple-street',
              name: 'Temple Street Night Market',
              coordinates: { lat: 22.3193, lng: 114.1694 },
              type: 'attraction',
              description: 'Bustling night market with food and shopping',
              mtrStation: 'Yau Ma Tei',
              address: 'Temple Street, Yau Ma Tei, Kowloon'
            },
            duration: 150, // 2.5 hours
            estimatedCost: 200, // Food and shopping
            category: 'shopping',
            tags: ['local-experience', 'night-activity', 'street-food'],
            mtrAccess: {
              nearestStation: 'Yau Ma Tei',
              line: 'Tsuen Wan Line',
              walkingTime: 3
            },
            openingHours: {
              open: '18:00',
              close: '24:00'
            },
            userRating: 4.2,
            difficulty: 'easy',
            bestTimeToVisit: 'night',
            tips: ['Come hungry for street food', 'Bargain for better prices', 'Try the famous curry fish balls']
          }
        ],
        estimatedCost: 400,
        totalTravelTime: 30,
        theme: 'Local Culture & Night Life'
      }
    ],
    transportInfo: [
      {
        from: 'Central Station',
        to: 'Victoria Peak',
        method: 'bus',
        duration: 15,
        cost: 10,
        instructions: ['Take Bus 15C from Central to Peak Tram Terminal', 'Board the Peak Tram to the summit']
      },
      {
        from: 'Central',
        to: 'Tsim Sha Tsui',
        method: 'mtr',
        duration: 8,
        cost: 12,
        instructions: ['Take Island Line to Admiralty', 'Transfer to Tsuen Wan Line', 'Exit at Tsim Sha Tsui']
      }
    ],
    totalEstimatedCost: 950,
    createdAt: new Date(),
    lastModified: new Date(),
    summary: "A perfect 3-day introduction to Hong Kong featuring iconic views, cultural experiences, and local flavors. This itinerary covers must-see attractions while providing authentic local experiences.",
    tips: [
      "Get an Octopus Card for easy payment on all transport",
      "Download the MTR app for real-time train information",
      "Try local street food but choose busy stalls for freshness",
      "Learn basic Cantonese greetings - locals appreciate the effort"
    ]
  };

  return sampleItinerary;
}

export default router;