/**
 * Shared Types for Frontend
 * 
 * These types mirror the backend models but are simplified for frontend use.
 * We import the essential interfaces we need for the chat interface.
 */

// Re-export the main types we need from backend models
// Note: In a real app, you'd typically share these through a common package
// For now, we'll define the essential types here

export enum TravelPurpose {
  SIGHTSEEING = 'sightseeing',
  FOOD_TOUR = 'food_tour',
  BUSINESS = 'business',
  SHOPPING = 'shopping',
  CULTURE = 'culture',
  NIGHTLIFE = 'nightlife'
}

export type BudgetRange = 'low' | 'medium' | 'high';

export interface UserPreferences {
  budgetRange: BudgetRange;
  mobilityRequirements?: string;
  dietaryRestrictions?: string[];
  avoidCrowds: boolean;
  preferOutdoor: boolean;
  groupSize: number;
  interests?: string[];
  timePreferences?: {
    earlyMorning: boolean;
    morning: boolean;
    afternoon: boolean;
    evening: boolean;
    lateNight: boolean;
  };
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
  address?: string;
}

export interface Activity {
  id: string;
  name: string;
  description: string;
  location: Location;
  duration: number;
  estimatedCost: number;
  category: string;
  tags: string[];
  userRating?: number;
  difficulty?: 'easy' | 'moderate' | 'challenging';
  bestTimeToVisit?: string;
  tips?: string[];
}

export interface DayPlan {
  day: number;
  date?: string;
  activities: Activity[];
  estimatedCost: number;
  totalTravelTime: number;
  theme?: string;
  notes?: string;
}

export interface Itinerary {
  id: string;
  title: string;
  duration: number;
  purpose: TravelPurpose;
  days: DayPlan[];
  totalEstimatedCost: number;
  createdAt: Date;
  lastModified: Date;
  summary?: string;
  tips?: string[];
}

/**
 * Chat-specific types for the frontend interface
 */
export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  type: 'text' | 'itinerary' | 'feedback_request';
  itinerary?: Itinerary; // Attached itinerary data if type is 'itinerary'
}

export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  sessionId: string;
  currentItinerary?: Itinerary;
}

/**
 * API Response types
 */
export interface ChatResponse {
  response: string;
  itinerary?: Itinerary;
  followUpQuestions?: string[];
  sessionId: string;
  timestamp: string;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: any;
}