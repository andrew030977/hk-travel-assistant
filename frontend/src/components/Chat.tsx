import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  Card,
  CardContent,
  Divider,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Send as SendIcon,
  Person as PersonIcon,
  SmartToy as BotIcon,
  AccessTime as TimeIcon,
  AttachMoney as MoneyIcon,
  LocationOn as LocationIcon
} from '@mui/icons-material';
import { ChatMessage, ChatState, Itinerary } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { sendMessage, getChatHistory } from '../services/api';

/**
 * Chat Interface Component
 * 
 * This is the main chat interface where users interact with the Hong Kong Travel Assistant.
 * It handles sending messages, displaying responses, and showing itineraries.
 * 
 * For beginners: Think of this as a messaging app like WhatsApp, but instead of chatting
 * with friends, you're chatting with an AI that helps plan your Hong Kong trip.
 */

interface ChatProps {
  onItineraryGenerated?: (itinerary: Itinerary) => void;
}

const Chat: React.FC<ChatProps> = ({ onItineraryGenerated }) => {
  // State management for the chat
  const [chatState, setChatState] = useState<ChatState>({
    messages: [],
    isLoading: false,
    sessionId: uuidv4()
  });

  const [inputMessage, setInputMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  
  // Reference to scroll to bottom of messages
  const messagesEndRef = useRef<HTMLDivElement>(null);

  /**
   * Load chat history when component mounts
   * 
   * For beginners: When you open the chat, this loads your previous
   * conversation history from the database so you can see what you talked about before.
   * This is like opening WhatsApp and seeing your old messages.
   */
  const loadChatHistory = async () => {
    try {
      setIsLoadingHistory(true);
      setError(null);
      
      // Fetch chat history from database via API
      const history = await getChatHistory(chatState.sessionId);
      
      if (history.messages && history.messages.length > 0) {
        // Convert database messages to frontend format
        const formattedMessages: ChatMessage[] = history.messages.map((msg: any) => ({
          id: msg.id,
          content: msg.content,
          sender: msg.sender as 'user' | 'assistant',
          timestamp: new Date(msg.timestamp),
          type: msg.type || 'text',
          // If message has itinerary data, include it
          itinerary: msg.itinerary ? {
            ...msg.itinerary,
            createdAt: new Date(msg.itinerary.createdAt),
            lastModified: new Date(msg.itinerary.lastModified)
          } : undefined
        }));
        
        setChatState(prev => ({
          ...prev,
          messages: formattedMessages
        }));
        
        console.log(`✅ Loaded ${formattedMessages.length} messages from database`);
      } else {
        // If no history exists, show welcome message
        const welcomeMessage: ChatMessage = {
          id: uuidv4(),
          content: "Hello! I'm your Hong Kong Travel Assistant. I can help you create a personalized itinerary for your trip to Hong Kong. What kind of experience are you looking for? I can suggest activities for sightseeing, food tours, business trips, shopping, culture, or nightlife!",
          sender: 'assistant',
          timestamp: new Date(),
          type: 'text'
        };
        
        setChatState(prev => ({
          ...prev,
          messages: [welcomeMessage]
        }));
        
        console.log('📝 No chat history found, showing welcome message');
      }
    } catch (error: any) {
      console.error('❌ Error loading chat history:', error);
      setError(`Failed to load chat history: ${error.message}`);
      
      // Show welcome message on error as fallback
      const welcomeMessage: ChatMessage = {
        id: uuidv4(),
        content: "Hello! I'm your Hong Kong Travel Assistant. I can help you create a personalized itinerary for your trip to Hong Kong. (Note: Chat history couldn't be loaded, but you can still chat with me!)",
        sender: 'assistant',
        timestamp: new Date(),
        type: 'text'
      };
      
      setChatState(prev => ({
        ...prev,
        messages: [welcomeMessage]
      }));
    } finally {
      setIsLoadingHistory(false);
    }
  };

  /**
   * Scroll to bottom when new messages are added
   * This ensures users always see the latest message
   */
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Load chat history when component mounts
  useEffect(() => {
    loadChatHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [chatState.messages]);

  /**
   * Handle sending a message
   * This function is called when user clicks send or presses Enter
   */
  const handleSendMessage = async () => {
    if (!inputMessage.trim() || chatState.isLoading) {
      return;
    }

    const userMessage: ChatMessage = {
      id: uuidv4(),
      content: inputMessage.trim(),
      sender: 'user',
      timestamp: new Date(),
      type: 'text'
    };

    // Add user message to chat and clear input
    setChatState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isLoading: true
    }));
    
    setInputMessage('');
    setError(null);

    try {
      // Call the backend API to send message and get AI response
      console.log(`🚀 Sending message to AI: "${userMessage.content.substring(0, 50)}..."`);
      
      const response = await sendMessage({
        message: userMessage.content,
        sessionId: chatState.sessionId,
        context: {
          previousMessages: chatState.messages.length,
          currentItinerary: chatState.currentItinerary?.id
        }
      });
      
      // Create assistant message from API response
      const assistantMessage: ChatMessage = {
        id: uuidv4(),
        content: response.response,
        sender: 'assistant',
        timestamp: new Date(response.timestamp),
        type: response.itinerary ? 'itinerary' : 'text',
        itinerary: response.itinerary ? {
          ...response.itinerary,
          createdAt: new Date(response.itinerary.createdAt),
          lastModified: new Date(response.itinerary.lastModified)
        } : undefined
      };

      setChatState(prev => ({
        ...prev,
        messages: [...prev.messages, assistantMessage],
        isLoading: false,
        currentItinerary: response.itinerary || prev.currentItinerary
      }));

      // Log successful response
      console.log(`✅ Received AI response: ${response.itinerary ? 'with itinerary' : 'text only'}`);

      // Notify parent component if itinerary was generated
      if (response.itinerary && onItineraryGenerated) {
        onItineraryGenerated({
          ...response.itinerary,
          createdAt: new Date(response.itinerary.createdAt),
          lastModified: new Date(response.itinerary.lastModified)
        });
      }

    } catch (err: any) {
      const errorMessage = err.message || 'Sorry, I encountered an error. Please try again.';
      setError(errorMessage);
      setChatState(prev => ({
        ...prev,
        isLoading: false
      }));
    }
  };

  /**
   * Handle Enter key press in input field
   */
  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };



  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Chat Header */}
      <Paper elevation={1} sx={{ p: 2, borderRadius: 0 }}>
        <Typography variant="h6" component="h1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <BotIcon color="primary" />
          Hong Kong Travel Assistant
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Get personalized travel recommendations for Hong Kong
        </Typography>
      </Paper>

      {/* Messages Area */}
      <Box sx={{ 
        flex: 1, 
        overflow: 'auto', 
        p: 2, 
        backgroundColor: '#f5f5f5',
        display: 'flex',
        flexDirection: 'column',
        gap: 2
      }}>
        {/* Loading chat history */}
        {isLoadingHistory && (
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            py: 4,
            backgroundColor: 'rgba(255,255,255,0.8)',
            borderRadius: 2,
            mx: 2
          }}>
            <CircularProgress size={24} color="primary" />
            <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
              Loading your chat history from database...
            </Typography>
          </Box>
        )}
        
        {/* Chat messages */}
        {!isLoadingHistory && chatState.messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        
        {/* Loading indicator */}
        {chatState.isLoading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, alignSelf: 'flex-start' }}>
            <CircularProgress size={20} />
            <Typography variant="body2" color="text.secondary">
              Thinking...
            </Typography>
          </Box>
        )}
        
        {/* Error message */}
        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        
        <div ref={messagesEndRef} />
      </Box>

      {/* Input Area */}
      <Paper elevation={3} sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            placeholder="Ask me about Hong Kong travel plans..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={chatState.isLoading}
            variant="outlined"
            size="small"
          />
          <Tooltip title="Send message">
            <IconButton
              color="primary"
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || chatState.isLoading}
              sx={{ mb: 0.5 }}
            >
              <SendIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Paper>
    </Box>
  );
};

/**
 * Message Bubble Component
 * 
 * Displays individual chat messages with different styles for user and assistant.
 * Also handles special message types like itineraries.
 * 
 * For beginners: This is like a single message bubble in a chat app.
 * It changes appearance based on who sent it (you or the AI).
 */
interface MessageBubbleProps {
  message: ChatMessage;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === 'user';
  
  return (
    <Box sx={{ 
      display: 'flex', 
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      mb: 1
    }}>
      <Box sx={{ 
        maxWidth: '70%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start'
      }}>
        {/* Message content */}
        <Paper
          elevation={1}
          sx={{
            p: 2,
            backgroundColor: isUser ? 'primary.main' : 'white',
            color: isUser ? 'primary.contrastText' : 'text.primary',
            borderRadius: 2,
            borderBottomRightRadius: isUser ? 0.5 : 2,
            borderBottomLeftRadius: isUser ? 2 : 0.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 1 }}>
            {!isUser && <BotIcon fontSize="small" />}
            {isUser && <PersonIcon fontSize="small" />}
            <Typography variant="body1">
              {message.content}
            </Typography>
          </Box>
          
          {/* Display itinerary if present */}
          {message.itinerary && (
            <ItineraryPreview itinerary={message.itinerary} />
          )}
        </Paper>
        
        {/* Timestamp */}
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, px: 1 }}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Typography>
      </Box>
    </Box>
  );
};

/**
 * Itinerary Preview Component
 * 
 * Shows a compact preview of an itinerary within a chat message.
 * Displays key information like duration, cost, and main activities.
 * 
 * For beginners: This is like a preview card that shows the highlights
 * of your travel plan without taking up too much space.
 */
interface ItineraryPreviewProps {
  itinerary: Itinerary;
}

const ItineraryPreview: React.FC<ItineraryPreviewProps> = ({ itinerary }) => {
  return (
    <Card sx={{ mt: 2, backgroundColor: 'rgba(255,255,255,0.1)' }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Typography variant="h6" gutterBottom sx={{ color: 'inherit' }}>
          {itinerary.title}
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          <Chip 
            icon={<TimeIcon />} 
            label={`${itinerary.duration} days`} 
            size="small" 
            variant="outlined"
            sx={{ color: 'inherit', borderColor: 'currentColor' }}
          />
          <Chip 
            icon={<MoneyIcon />} 
            label={`HK$${itinerary.totalEstimatedCost}`} 
            size="small" 
            variant="outlined"
            sx={{ color: 'inherit', borderColor: 'currentColor' }}
          />
          <Chip 
            label={itinerary.purpose} 
            size="small" 
            variant="outlined"
            sx={{ color: 'inherit', borderColor: 'currentColor' }}
          />
        </Box>

        {itinerary.summary && (
          <Typography variant="body2" sx={{ mb: 2, color: 'inherit', opacity: 0.9 }}>
            {itinerary.summary}
          </Typography>
        )}

        <Divider sx={{ my: 1, borderColor: 'currentColor', opacity: 0.3 }} />
        
        <Typography variant="subtitle2" sx={{ mb: 1, color: 'inherit' }}>
          Highlights:
        </Typography>
        
        {itinerary.days.slice(0, 2).map((day) => (
          <Box key={day.day} sx={{ mb: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 'medium', color: 'inherit' }}>
              Day {day.day}:
            </Typography>
            {day.activities.slice(0, 2).map((activity) => (
              <Box key={activity.id} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: 1 }}>
                <LocationIcon fontSize="small" sx={{ opacity: 0.7 }} />
                <Typography variant="body2" sx={{ color: 'inherit', opacity: 0.9 }}>
                  {activity.name}
                </Typography>
              </Box>
            ))}
          </Box>
        ))}
        
        {itinerary.days.length > 2 && (
          <Typography variant="body2" sx={{ color: 'inherit', opacity: 0.7, fontStyle: 'italic' }}>
            + {itinerary.days.length - 2} more days...
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default Chat;