# API Routes Documentation

This folder contains all the API endpoints for the Hong Kong Travel Assistant backend. Each file handles a different aspect of the application's functionality.

## What are API Routes?

Think of API routes as different "doors" into our application. Each door leads to a specific service:

- **Chat routes** - Handle conversations with the AI assistant
- **Itinerary routes** - Create and manage travel plans
- **Feedback routes** - Process user reviews and suggestions

For beginners: An API route is like a specific address where your app can send requests to get or send information. It's like having different phone numbers for different departments in a company.

## Files Overview

### 1. `chat.ts` - Chat and Conversation Handling

**What it does:** Processes user messages and generates AI responses for the chat interface.

**Simple explanation:** This is like the "brain" of your AI travel assistant. When you type a message in the chat, it comes here to be processed and you get a smart response back.

**Key endpoints:**

#### `POST /api/chat/message`
- **Purpose:** Send a message to the AI assistant
- **What you send:** Your message, session ID, and optional context
- **What you get back:** AI response, possibly with an itinerary
- **Example use:** User types "I want to visit Hong Kong for 3 days"

#### `GET /api/chat/history/:sessionId`
- **Purpose:** Get previous chat messages for a session
- **What you send:** Session ID in the URL
- **What you get back:** List of previous messages
- **Example use:** User refreshes page and wants to see chat history

**Key features:**
- **Message validation** - Ensures messages are properly formatted
- **Smart responses** - Analyzes user intent and responds appropriately
- **Itinerary generation** - Can create travel plans based on conversation
- **Session management** - Keeps track of individual user conversations

### 2. `itinerary.ts` - Travel Plan Management

**What it does:** Creates, retrieves, and manages personalized travel itineraries.

**Simple explanation:** This is like having a personal travel agent that creates detailed day-by-day plans for your Hong Kong trip based on what you like.

**Key endpoints:**

#### `POST /api/itinerary/generate`
- **Purpose:** Create a new personalized itinerary
- **What you send:** Travel purpose, duration, preferences, optional feedback
- **What you get back:** Complete itinerary with activities, costs, and alternatives
- **Example use:** Generate a 3-day sightseeing itinerary for a family

#### `GET /api/itinerary/:id`
- **Purpose:** Retrieve a specific itinerary
- **What you send:** Itinerary ID in the URL
- **What you get back:** Complete itinerary details
- **Example use:** User wants to view a previously created itinerary

#### `PUT /api/itinerary/:id`
- **Purpose:** Update an existing itinerary
- **What you send:** Itinerary ID and changes to make
- **What you get back:** Updated itinerary
- **Example use:** User wants to replace a restaurant with a different one

#### `GET /api/itinerary/activities/suggestions`
- **Purpose:** Get activity suggestions based on preferences
- **What you send:** Query parameters (purpose, budget, interests)
- **What you get back:** List of suggested activities
- **Example use:** Show user additional activities they might like

**Key features:**
- **Personalization** - Creates itineraries based on user preferences
- **Cost calculation** - Estimates total trip costs
- **Alternative suggestions** - Provides backup options
- **Detailed information** - Includes transportation, timing, and tips

### 3. `feedback.ts` - User Reviews and Learning

**What it does:** Handles user feedback on activities and uses it to improve recommendations.

**Simple explanation:** This is like a review system that learns from what you like and don't like, helping the AI make better suggestions for you and other users.

**Key endpoints:**

#### `POST /api/feedback`
- **Purpose:** Submit feedback on an activity
- **What you send:** Activity ID, feedback text, optional rating
- **What you get back:** Confirmation and possibly updated suggestions
- **Example use:** User says "This restaurant was too expensive"

#### `GET /api/feedback/activity/:activityId`
- **Purpose:** Get all feedback for a specific activity
- **What you send:** Activity ID in the URL
- **What you get back:** List of reviews and average rating
- **Example use:** Show user reviews before recommending an activity

#### `GET /api/feedback/session/:sessionId`
- **Purpose:** Get all feedback from a specific user
- **What you send:** Session ID in the URL
- **What you get back:** User's feedback history
- **Example use:** Show user their review history

#### `PUT /api/feedback/:feedbackId`
- **Purpose:** Update existing feedback
- **What you send:** Feedback ID and updated content
- **What you get back:** Updated feedback
- **Example use:** User wants to change their review

#### `DELETE /api/feedback/:feedbackId`
- **Purpose:** Delete feedback
- **What you send:** Feedback ID in the URL
- **What you get back:** Confirmation of deletion
- **Example use:** User wants to remove an old review

**Key features:**
- **Sentiment analysis** - Understands if feedback is positive or negative
- **Intent recognition** - Figures out what the user really wants
- **Alternative suggestions** - Provides better options based on feedback
- **Learning system** - Improves recommendations over time

### 4. `index.ts` - Route Organization

**What it does:** Exports all routes so the main server can use them.

**Simple explanation:** This is like a directory that tells the server where to find each type of route. It keeps everything organized.

## How the Routes Work Together

1. **User starts chatting** → `chat.ts` processes messages
2. **AI suggests creating itinerary** → `itinerary.ts` generates travel plan
3. **User provides feedback** → `feedback.ts` learns preferences
4. **Future recommendations improve** → All routes work together for better experience

## Data Flow Example

Here's how a typical user interaction flows through the API:

1. **User:** "I want a 3-day food tour of Hong Kong"
2. **Chat route:** Processes message, identifies food tour intent
3. **Itinerary route:** Generates food-focused itinerary
4. **User:** "This restaurant is too expensive"
5. **Feedback route:** Processes feedback, suggests cheaper alternatives
6. **Future requests:** Use feedback to recommend budget-friendly options

## Request/Response Format

All routes use JSON format for data exchange:

### Typical Request:
```json
{
  "message": "I want to go sightseeing",
  "sessionId": "user-123-session",
  "context": {
    "previousMessages": 5
  }
}
```

### Typical Response:
```json
{
  "response": "Great! I can help you create a sightseeing itinerary...",
  "sessionId": "user-123-session",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## Error Handling

All routes include comprehensive error handling:

- **400 Bad Request** - Invalid data sent by user
- **404 Not Found** - Requested resource doesn't exist
- **500 Internal Server Error** - Something went wrong on our end

### Error Response Format:
```json
{
  "error": "Invalid request data",
  "details": ["Message cannot be empty"],
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## Type Safety with TypeScript

All routes use TypeScript interfaces and Zod validation:

- **TypeScript interfaces** - Define the structure of data
- **Zod schemas** - Validate incoming data at runtime
- **Type checking** - Catch errors during development

This ensures that:
- Data is always in the expected format
- Errors are caught early
- Code is easier to maintain and understand

## Testing the Routes

You can test the routes using tools like:

- **Postman** - GUI tool for testing APIs
- **curl** - Command line tool for HTTP requests
- **Frontend application** - Your React app making requests

### Example curl command:
```bash
curl -X POST http://localhost:3001/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello", "sessionId": "test-123"}'
```

## Security Features

All routes include security measures:

- **Input validation** - Prevents malicious data
- **Rate limiting** - Prevents abuse
- **CORS protection** - Controls which websites can access the API
- **Helmet middleware** - Adds security headers

## Performance Considerations

The routes are designed for performance:

- **Async/await** - Non-blocking operations
- **Efficient data structures** - Fast processing
- **Caching ready** - Can be enhanced with Redis later
- **Pagination** - Handles large datasets efficiently

## Future Enhancements

When connecting to real services, we'll add:

1. **Database integration** - Replace mock data with real storage
2. **AI integration** - Connect to AWS Bedrock for real AI responses
3. **Authentication** - Add user accounts and security
4. **Caching** - Improve performance with Redis
5. **Monitoring** - Add logging and analytics
6. **Rate limiting** - Prevent abuse and manage costs

## Common Issues and Solutions

**Problem:** "Route not found" error
**Solution:** Check that the route is properly imported in `index.ts`

**Problem:** Validation errors
**Solution:** Ensure request data matches the expected schema

**Problem:** TypeScript errors
**Solution:** Check that all interfaces are properly imported

**Problem:** Server won't start
**Solution:** Verify all dependencies are installed and routes export correctly

This API foundation provides a solid base for the Hong Kong Travel Assistant, with room to grow as we add more features and real AI integration!