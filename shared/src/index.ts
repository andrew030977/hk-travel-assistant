// Shared types and interfaces for Hong Kong Travel Assistant

export enum TravelPurpose {
  SIGHTSEEING = 'sightseeing',
  FOOD_TOUR = 'food_tour',
  BUSINESS = 'business',
  SHOPPING = 'shopping',
  CULTURE = 'culture',
  NIGHTLIFE = 'nightlife'
}

export interface UserPreferences {
  budgetRange: 'low' | 'medium' | 'high';
  mobilityRequirements?: string;
  dietaryRestrictions?: string[];
  avoidCrowds: boolean;
  preferOutdoor: boolean;
  groupSize: number;
}

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Location {
  id: string;
  name: string;
  coordinates: LatLng;
  type: 'attraction' | 'restaurant' | 'transport' | 'accommodation';
  description: string;
  mtrStation?: string;
}

export interface OpeningHours {
  monday: string;
  tuesday: string;
  wednesday: string;
  thursday: string;
  friday: string;
  saturday: string;
  sunday: string;
}

export interface MTRInfo {
  nearestStation: string;
  line: string;
  walkingTime: number; // in minutes
  alternativeTransport?: string[];
}

export interface Activity {
  id: string;
  name: string;
  description: string;
  location: Location;
  duration: number; // in minutes
  estimatedCost: number;
  category: string;
  tags: string[];
  mtrAccess: MTRInfo;
  openingHours: OpeningHours;
  userRating?: number;
}

export interface TransportRoute {
  from: string;
  to: string;
  method: 'mtr' | 'bus' | 'taxi' | 'walking';
  duration: number;
  cost: number;
  instructions: string[];
}

export interface DayPlan {
  day: number;
  activities: Activity[];
  estimatedCost: number;
  totalTravelTime: number;
}

export interface Itinerary {
  id: string;
  title: string;
  duration: number;
  purpose: TravelPurpose;
  days: DayPlan[];
  transportInfo: TransportRoute[];
}

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  type: 'text' | 'itinerary' | 'feedback_request';
}

export interface ConversationContext {
  sessionId: string;
  userPreferences?: UserPreferences;
  currentItinerary?: Itinerary;
  feedbackHistory: string[];
}

// API Request/Response types
export interface ChatRequest {
  message: string;
  sessionId: string;
  context?: ConversationContext;
}

export interface ChatResponse {
  response: string;
  itinerary?: Itinerary;
  followUpQuestions?: string[];
  sessionId: string;
}

export interface ItineraryRequest {
  purpose: TravelPurpose;
  duration: number;
  preferences: UserPreferences;
  feedback?: FeedbackData[];
  sessionId: string;
}

export interface ItineraryResponse {
  itinerary: Itinerary;
  alternatives: Activity[];
  confidence: number;
}

export interface FeedbackData {
  activityId: string;
  feedback: string;
  rating?: number;
}

export interface FeedbackRequest {
  activityId: string;
  feedback: string;
  rating?: number;
  sessionId: string;
}

export interface FeedbackResponse {
  acknowledged: boolean;
  updatedSuggestions?: Activity[];
}

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
  requestId: string;
}