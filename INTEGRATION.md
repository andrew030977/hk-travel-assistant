# Frontend-Backend Integration Guide

This document explains how the Hong Kong Travel Assistant frontend and backend work together, and how to test the complete integration.

## Overview

The integration connects:
- **Frontend React App** (Port 3000) - User interface with chat
- **Backend Express API** (Port 3001) - AI processing and data management

## Architecture Flow

```
User Types Message → Frontend Chat → API Service → Backend Route → Mock AI → Response → Frontend Display
```

## Files Created for Integration

### Frontend Integration Files

#### 1. `frontend/src/services/api.ts`
**Purpose:** Handles all communication with the backend API

**Key Functions:**
- `sendMessage()` - Send chat messages to AI
- `generateItinerary()` - Create travel plans
- `submitFeedback()` - Send user reviews
- `healthCheck()` - Test server connection

**For Beginners:** This is like a translator between your React app and the backend server. Instead of your components talking directly to the server, they use these functions.

#### 2. `frontend/src/services/index.ts`
**Purpose:** Exports all API functions for easy importing

#### 3. Updated `frontend/src/components/Chat.tsx`
**Changes Made:**
- Removed `simulateAIResponse()` function
- Added real API call using `sendMessage()`
- Improved error handling for network issues
- Added proper timestamp handling

**For Beginners:** The chat component now talks to the real backend instead of using fake responses. When you type a message, it actually sends it to the AI server.

### Backend API Files (Already Created in Task 4)

#### 1. `backend/src/routes/chat.ts`
- Processes chat messages
- Returns AI responses with optional itineraries

#### 2. `backend/src/routes/itinerary.ts`
- Generates travel plans
- Manages itinerary data

#### 3. `backend/src/routes/feedback.ts`
- Handles user feedback
- Learns from user preferences

## How Integration Works

### 1. User Sends Message
```typescript
// User types in chat interface
const userMessage = "I want to visit Hong Kong for 3 days";

// Frontend calls API service
const response = await sendMessage({
  message: userMessage,
  sessionId: "user-123",
  context: { previousMessages: 5 }
});
```

### 2. Backend Processes Message
```typescript
// Backend receives request at /api/chat/message
// Validates data with Zod schemas
// Processes message with mock AI logic
// Returns structured response
```

### 3. Frontend Displays Response
```typescript
// Frontend receives response
// Creates new message bubble
// Displays itinerary if included
// Updates chat state
```

## Testing the Integration

### Method 1: Using the Test Script

1. **Start the backend:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Run the test script:**
   ```bash
   ./test-api.sh
   ```

This tests all API endpoints automatically.

### Method 2: Manual Testing with curl

#### Test Health Check:
```bash
curl http://localhost:3001/health
```
**Expected:** `{"status":"OK","timestamp":"...","service":"Hong Kong Travel Assistant API"}`

#### Test Chat Message:
```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"message":"I want to go sightseeing","sessionId":"test-123"}' \
  http://localhost:3001/api/chat/message
```
**Expected:** AI response with suggestions

#### Test Itinerary Generation:
```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"purpose":"sightseeing","duration":3,"preferences":{"budgetRange":"medium","avoidCrowds":false,"preferOutdoor":false,"groupSize":2},"sessionId":"test-123"}' \
  http://localhost:3001/api/itinerary/generate
```
**Expected:** Complete itinerary with activities

### Method 3: Full Application Testing

1. **Start both servers:**
   ```bash
   # Terminal 1: Backend
   cd backend && npm run dev
   
   # Terminal 2: Frontend  
   cd frontend && npm start
   ```

2. **Test in browser:**
   - Go to `http://localhost:3000`
   - Type messages in chat interface
   - Verify responses come from backend

## Expected Behavior

### Chat Messages
- **Input:** "I want to go sightseeing"
- **Expected:** AI asks about duration and budget
- **Backend:** Processes intent, returns contextual response

### Itinerary Generation
- **Input:** "I have 3 days"
- **Expected:** Complete 3-day itinerary with activities
- **Backend:** Generates structured itinerary with Hong Kong locations

### Error Handling
- **Network Error:** "Unable to connect to server"
- **Invalid Data:** Validation error with details
- **Server Error:** "Sorry, I encountered an error"

## Configuration

### Environment Variables

#### Frontend (`.env`)
```
REACT_APP_API_URL=http://localhost:3001/api
```

#### Backend (`.env`)
```
PORT=3001
FRONTEND_URL=http://localhost:3000
```

### CORS Configuration
The backend is configured to accept requests from `http://localhost:3000` (frontend).

## Troubleshooting

### Common Issues

#### 1. "Network Error" in Frontend
**Cause:** Backend server not running
**Solution:** Start backend with `npm run dev`

#### 2. "CORS Error" in Browser
**Cause:** Frontend URL not in CORS whitelist
**Solution:** Check backend CORS configuration

#### 3. "Validation Error" Responses
**Cause:** Frontend sending invalid data format
**Solution:** Check API service request format

#### 4. TypeScript Errors
**Cause:** Interface mismatch between frontend/backend
**Solution:** Ensure types match in both projects

### Debugging Tips

#### 1. Check Browser Network Tab
- Open Developer Tools → Network
- Send message in chat
- Look for API calls to `localhost:3001`

#### 2. Check Backend Logs
- Backend logs all requests/responses
- Look for error messages in terminal

#### 3. Test API Directly
- Use curl or Postman to test endpoints
- Isolate frontend vs backend issues

## Data Flow Example

Here's a complete example of how data flows through the system:

### 1. User Input
```
User types: "I want a 3-day food tour"
```

### 2. Frontend Processing
```typescript
// Chat.tsx
const response = await sendMessage({
  message: "I want a 3-day food tour",
  sessionId: "abc123",
  context: { previousMessages: 1 }
});
```

### 3. API Service
```typescript
// api.ts
const response = await api.post('/chat/message', {
  message: "I want a 3-day food tour",
  sessionId: "abc123",
  context: { previousMessages: 1 }
});
```

### 4. Backend Processing
```typescript
// chat.ts
// Validates request with Zod
// Analyzes message for "food tour" intent
// Generates appropriate response
// Returns structured data
```

### 5. Response Flow
```typescript
// Backend returns:
{
  response: "Great! I can create a food tour itinerary...",
  followUpQuestions: ["How many days?", "Budget range?"],
  sessionId: "abc123",
  timestamp: "2024-01-15T10:30:00Z"
}

// Frontend displays response in chat bubble
```

## Security Considerations

### Input Validation
- All user input validated with Zod schemas
- SQL injection prevention (when database added)
- XSS protection through React's built-in escaping

### Rate Limiting
- Backend includes rate limiting middleware
- Prevents API abuse
- Configurable limits per endpoint

### CORS Protection
- Only allows requests from approved origins
- Prevents unauthorized cross-origin requests

## Performance Optimization

### Frontend
- API responses cached in React state
- Debounced input to prevent excessive requests
- Loading states for better UX

### Backend
- Async/await for non-blocking operations
- Efficient data structures
- Request/response logging for monitoring

## Next Steps

### Immediate Improvements
1. **Add retry logic** for failed API calls
2. **Implement caching** for repeated requests
3. **Add loading indicators** for better UX
4. **Enhance error messages** with more context

### Future Enhancements
1. **Real AI Integration** - Replace mock responses with AWS Bedrock
2. **Database Integration** - Persistent storage for sessions/itineraries
3. **Authentication** - User accounts and personalization
4. **Real-time Updates** - WebSocket for live chat features

The integration is now complete and ready for testing! The frontend and backend work together seamlessly to provide a full chat experience with AI-powered travel planning.