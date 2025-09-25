# Chat Interface Components

This folder contains the React components for the Hong Kong Travel Assistant chat interface. The chat interface allows users to have conversations with an AI assistant that helps plan their Hong Kong trip.

## Files Overview

### `Chat.tsx` - Main Chat Interface Component

**What it does:** This is the main chat component that handles the entire conversation experience.

**Simple explanation:** Think of this as a messaging app like WhatsApp or iMessage, but instead of chatting with friends, you're chatting with an AI travel assistant. The AI understands what you want to do in Hong Kong and creates personalized travel plans for you.

**Key parts:**

#### 1. **State Management**
```typescript
const [chatState, setChatState] = useState<ChatState>({
  messages: [...],
  isLoading: false,
  sessionId: uuidv4()
});
```
- **What it does:** Keeps track of all messages, loading status, and session information
- **For beginners:** This is like the app's memory - it remembers all your messages and the current conversation state

#### 2. **Message Handling**
```typescript
const handleSendMessage = async () => {
  // Add user message
  // Send to AI (simulated for now)
  // Add AI response
};
```
- **What it does:** Processes when you send a message and gets a response from the AI
- **For beginners:** This is like pressing "send" in a messaging app - it takes your message, sends it to the AI, and shows you the response

#### 3. **Auto-scrolling**
```typescript
const scrollToBottom = () => {
  messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
};
```
- **What it does:** Automatically scrolls to show the newest message
- **For beginners:** Just like in messaging apps, when new messages arrive, the chat automatically scrolls down so you can see them

#### 4. **AI Response Simulation**
```typescript
const simulateAIResponse = async (userInput: string) => {
  // Analyze what user said
  // Return appropriate response
  // Sometimes include itinerary data
};
```
- **What it does:** Creates realistic AI responses for testing (will be replaced with real AI later)
- **For beginners:** This is a "fake AI" that gives smart responses based on keywords in your message, helping us test the interface before connecting to the real AI

### `MessageBubble` Component

**What it does:** Displays individual chat messages with different styles for you and the AI.

**Simple explanation:** This is like a single message bubble in a chat app. Your messages appear on the right in blue, and the AI's messages appear on the left in white.

**Key features:**
- Different colors for user vs AI messages
- Shows timestamps
- Displays special content like itineraries
- Shows user/bot icons

### `ItineraryPreview` Component

**What it does:** Shows a compact preview of travel itineraries within chat messages.

**Simple explanation:** When the AI creates a travel plan for you, this component shows a nice-looking card with the highlights - like how many days, total cost, and main activities.

**Key features:**
- Shows duration, cost, and travel purpose
- Lists main activities for each day
- Compact design that fits in chat messages
- Uses icons and colors to make information easy to read

## How the Components Work Together

1. **User types a message** → `Chat` component handles input
2. **Message is sent** → Added to chat history and displayed with `MessageBubble`
3. **AI processes request** → Currently simulated, will connect to backend later
4. **AI responds** → Response displayed with `MessageBubble`
5. **If itinerary is included** → `ItineraryPreview` shows the travel plan
6. **Chat scrolls automatically** → User sees the new messages

## Material-UI Components Used

The interface uses Google's Material Design through Material-UI:

- **`Box`**: Layout container (like a div but with built-in styling)
- **`Paper`**: Card-like surfaces with shadows
- **`TextField`**: Input field for typing messages
- **`Button`** & **`IconButton`**: Clickable buttons
- **`Typography`**: Text with consistent styling
- **`CircularProgress`**: Loading spinner
- **`Alert`**: Error and success messages
- **`Chip`**: Small labels for tags and info
- **`Card`** & **`CardContent`**: Structured content containers

## TypeScript Integration

The components use TypeScript interfaces from `../types/index.ts`:

- **`ChatMessage`**: Structure of individual messages
- **`ChatState`**: Overall chat state management
- **`Itinerary`**: Travel plan data structure
- **`Activity`**: Individual activity information

This ensures type safety - the code will catch errors if we try to use data incorrectly.

## Responsive Design

The interface adapts to different screen sizes:

- **Desktop**: Full-width chat with side panels
- **Tablet**: Optimized layout for medium screens
- **Mobile**: Stacked layout that works on phones

## Accessibility Features

The interface includes accessibility features:

- **Keyboard navigation**: Can use Tab and Enter keys
- **Screen reader support**: Proper labels and descriptions
- **High contrast**: Good color contrast for readability
- **Focus indicators**: Clear visual feedback when navigating

## Future Enhancements

When the backend is ready, we'll add:

1. **Real AI integration**: Replace simulated responses with actual AI
2. **Message persistence**: Save chat history
3. **File uploads**: Allow users to share photos or documents
4. **Voice input**: Speak instead of typing
5. **Map integration**: Show locations on interactive maps
6. **Offline support**: Work without internet connection

## Testing the Interface

To test the chat interface:

1. **Start the development server**: `npm start`
2. **Open the app**: Go to `http://localhost:3000`
3. **Try different messages**:
   - "I want to go sightseeing" → Gets travel purpose
   - "I have 3 days" → Generates sample itinerary
   - "I love food" → Asks about food preferences
   - General questions → Gets helpful responses

## Common Issues and Solutions

**Problem**: Messages don't scroll to bottom
**Solution**: Check that `messagesEndRef` is properly attached

**Problem**: TypeScript errors about missing types
**Solution**: Make sure all imports from `../types` are correct

**Problem**: Material-UI components not styling correctly
**Solution**: Verify that `@mui/material` is installed and theme is applied

**Problem**: Simulated responses not working
**Solution**: Check the `simulateAIResponse` function for keyword matching

## Code Style Guidelines

- **Use TypeScript**: Always define types for props and state
- **Component naming**: Use PascalCase for components
- **Function naming**: Use camelCase for functions
- **Comments**: Explain complex logic and component purposes
- **Responsive design**: Use Material-UI's `sx` prop for styling
- **Error handling**: Always handle loading and error states

This chat interface provides a solid foundation for the Hong Kong Travel Assistant, with room to grow as we add more features!