import axios from 'axios';
import { ChatResponse, Itinerary, ApiError } from '../types';

/**
 * API Service
 * 
 * This file handles all communication with the backend API.
 * It provides functions to send messages, get itineraries, and submit feedback.
 * 
 * For beginners: Think of this as the "messenger" between your frontend and backend.
 * Instead of your React app talking directly to the server, it uses these functions.
 */

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_API_URL || 'http://localhost:3001/api',
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

/**
 * Chat API Functions
 */

export interface SendMessageRequest {
  message: string;
  sessionId: string;
  context?: {
    previousMessages?: number;
    currentItinerary?: string;
    userPreferences?: any;
  };
}

/**
 * Send a message to the AI assistant
 * 
 * For beginners: This is like sending a text message to the AI.
 * You give it your message and session ID, and it responds with an answer.
 */
export async function sendMessage(request: SendMessageRequest): Promise<ChatResponse> {
  try {
    const response = await api.post('/chat/message', request);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Get chat history for a session
 * 
 * For beginners: This retrieves all your previous messages with the AI,
 * like looking at your chat history in a messaging app.
 */
export async function getChatHistory(sessionId: string): Promise<{
  sessionId: string;
  messages: Array<{
    id: string;
    content: string;
    sender: 'user' | 'assistant';
    timestamp: string;
    type: string;
    confidence?: number;
  }>;
  totalMessages: number;
}> {
  try {
    const response = await api.get(`/chat/history/${sessionId}`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Get all itineraries for a session
 * 
 * For beginners: This gets all the travel plans that were created
 * during your conversation with the AI.
 */
export async function getSessionItineraries(sessionId: string): Promise<{
  itineraries: Array<{
    id: string;
    title: string;
    duration: number;
    purpose: string;
    totalEstimatedCost: number;
    createdAt: string;
    lastModified: string;
    summary?: string;
  }>;
  total: number;
}> {
  try {
    const response = await api.get(`/itinerary/session/${sessionId}`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Update an existing itinerary
 * 
 * For beginners: This lets you modify a saved travel plan,
 * like changing the title or adding notes.
 */
export async function updateItinerary(id: string, updates: {
  title?: string;
  summary?: string;
  tips?: string[];
}): Promise<{ itinerary: any; message: string }> {
  try {
    const response = await api.put(`/itinerary/${id}`, updates);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Delete an itinerary
 * 
 * For beginners: This removes a saved travel plan permanently.
 */
export async function deleteItinerary(id: string): Promise<{ message: string }> {
  try {
    const response = await api.delete(`/itinerary/${id}`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Itinerary API Functions
 */

export interface GenerateItineraryRequest {
  purpose: string;
  duration: number;
  preferences: {
    budgetRange: 'low' | 'medium' | 'high';
    avoidCrowds: boolean;
    preferOutdoor: boolean;
    groupSize: number;
    interests?: string[];
    dietaryRestrictions?: string[];
  };
  sessionId: string;
  feedback?: Array<{
    activityId: string;
    feedback: string;
    rating?: number;
  }>;
}

/**
 * Generate a new travel itinerary
 * 
 * For beginners: This is like asking a travel agent to create a trip plan.
 * You tell them what you want, and they create a detailed itinerary for you.
 */
export async function generateItinerary(request: GenerateItineraryRequest): Promise<{
  itinerary: Itinerary;
  alternatives: any[];
  confidence: number;
  generationTime: number;
}> {
  try {
    const response = await api.post('/itinerary/generate', request);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Get a specific itinerary by ID
 * 
 * For beginners: This retrieves a saved travel plan using its unique ID.
 */
export async function getItinerary(id: string): Promise<{ itinerary: Itinerary }> {
  try {
    const response = await api.get(`/itinerary/${id}`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Get activity suggestions
 * 
 * For beginners: This gets recommendations for things to do based on your preferences.
 */
export async function getActivitySuggestions(params: {
  purpose?: string;
  budget?: string;
  interests?: string;
}): Promise<{ suggestions: any[]; total: number }> {
  try {
    const response = await api.get('/itinerary/activities/suggestions', { params });
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Feedback API Functions
 */

export interface SubmitFeedbackRequest {
  activityId: string;
  feedback: string;
  rating?: number;
  sessionId: string;
  itineraryId?: string;
  feedbackType?: 'like' | 'dislike' | 'suggestion' | 'complaint';
}

/**
 * Submit feedback on an activity
 * 
 * For beginners: This is like leaving a review for a restaurant or attraction.
 * Your feedback helps improve future recommendations.
 */
export async function submitFeedback(request: SubmitFeedbackRequest): Promise<{
  acknowledged: boolean;
  feedbackId: string;
  updatedSuggestions?: any[];
  message: string;
  timestamp: string;
}> {
  try {
    const response = await api.post('/feedback', request);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Get feedback for an activity
 * 
 * For beginners: This shows you reviews that other people have left for an activity.
 */
export async function getActivityFeedback(activityId: string): Promise<{
  feedback: Array<{
    id: string;
    rating: number;
    comment?: string;
    createdAt: string;
    sessionId: string;
  }>;
  averageRating: number;
  totalCount: number;
  activityId: string;
}> {
  try {
    const response = await api.get(`/feedback/activity/${activityId}`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Get feedback for a session
 * 
 * For beginners: This shows all the reviews you've left during your conversation.
 */
export async function getSessionFeedback(sessionId: string): Promise<{
  feedback: Array<{
    id: string;
    rating: number;
    comment?: string;
    category?: string;
    createdAt: string;
    activity?: {
      id: string;
      name: string;
      category: string;
    };
  }>;
  sessionId: string;
  total: number;
}> {
  try {
    const response = await api.get(`/feedback/session/${sessionId}`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Get top-rated activities
 * 
 * For beginners: This shows the most popular activities based on user ratings.
 */
export async function getTopRatedActivities(limit = 10): Promise<{
  activities: Array<{
    id: string;
    name: string;
    category: string;
    location: string;
    mtrStation?: string;
    averageRating: number;
    ratingCount: number;
    estimatedCost: number;
  }>;
  total: number;
}> {
  try {
    const response = await api.get(`/feedback/top-rated`, {
      params: { limit }
    });
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Health Check Function
 * 
 * For beginners: This checks if the backend server is running and healthy.
 * It's like pinging the server to see if it's awake.
 */
export async function healthCheck(): Promise<{ status: string; timestamp: string; service: string }> {
  try {
    // Use the base URL without /api for health check
    const baseUrl = process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
    const healthUrl = baseUrl.replace('/api', '') + '/health';
    const response = await axios.get(healthUrl);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Error Handling Function
 * 
 * This converts API errors into a consistent format that the frontend can understand.
 * 
 * For beginners: When something goes wrong with an API call, this function
 * makes sure the error message is clear and helpful.
 */
function handleApiError(error: any): ApiError {
  if (error.response) {
    // Server responded with error status
    return {
      message: error.response.data?.error || error.response.data?.message || 'Server error occurred',
      code: error.response.status.toString(),
      details: error.response.data?.details
    };
  } else if (error.request) {
    // Request was made but no response received
    return {
      message: 'Unable to connect to server. Please check your internet connection.',
      code: 'NETWORK_ERROR'
    };
  } else {
    // Something else happened
    return {
      message: error.message || 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR'
    };
  }
}

/**
 * Utility function to check if the API is available
 * 
 * For beginners: This is a quick way to test if the backend is working
 * before trying to use other API functions.
 */
export async function checkApiConnection(): Promise<boolean> {
  try {
    await healthCheck();
    return true;
  } catch (error) {
    console.error('API connection check failed:', error);
    return false;
  }
}

export default api;