# Manual Testing Guide

## Quick Integration Test

### Step 1: Start the Servers

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```
*Expected: Server starts on port 3001*

**Terminal 2 (Frontend):**
```bash
cd frontend
npm start
```
*Expected: React app opens on port 3000*

### Step 2: Test Health Check

**In Terminal 3:**
```bash
curl http://localhost:3001/health
```
*Expected Response:*
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "Hong Kong Travel Assistant API"
}
```

### Step 3: Test Chat API

```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"message":"I want to go sightseeing","sessionId":"test-123"}' \
  http://localhost:3001/api/chat/message
```
*Expected: AI response with suggestions*

### Step 4: Test Frontend Chat

1. **Open browser:** http://localhost:3000
2. **Type message:** "I want to go sightseeing"
3. **Expected:** AI response appears in chat
4. **Type message:** "I have 3 days"
5. **Expected:** Itinerary preview appears

### Step 5: Test Error Handling

**Send invalid data:**
```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"message":123,"sessionId":"test"}' \
  http://localhost:3001/api/chat/message
```
*Expected: Validation error with details*

## Success Indicators

✅ **Backend Health Check** - Returns status OK  
✅ **Chat API Response** - Returns structured AI response  
✅ **Frontend Chat** - Messages appear in interface  
✅ **Itinerary Generation** - Preview cards display correctly  
✅ **Error Handling** - Invalid requests return proper errors  
✅ **Loading States** - "Thinking..." appears during requests  
✅ **Auto-scroll** - Chat scrolls to show new messages  

## Troubleshooting

### Backend Won't Start
- Check if port 3001 is available
- Verify all dependencies installed: `npm install`
- Check for TypeScript errors: `npm run build`

### Frontend Won't Connect
- Verify backend is running on port 3001
- Check browser console for CORS errors
- Ensure API_URL is correct in environment

### API Calls Fail
- Check network tab in browser dev tools
- Verify request format matches API expectations
- Check backend logs for error details

### Type Errors
- Run `npm run build` in both frontend and backend
- Check that interfaces match between projects
- Verify all imports are correct

## Expected User Experience

1. **User opens app** → Sees welcome message
2. **User types message** → Loading indicator appears
3. **AI processes request** → Response appears in chat
4. **User requests itinerary** → Detailed travel plan displays
5. **User provides feedback** → System learns and improves

The integration is working correctly when all these steps complete successfully!