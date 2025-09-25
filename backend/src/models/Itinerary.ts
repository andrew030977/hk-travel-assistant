import { z } from 'zod';
import { Activity, ActivitySchema } from './Activity';
import { TravelPurpose, TravelPurposeSchema } from './TravelPurpose';
import { TransportMethod, TransportMethodSchema } from './common';

/**
 * Day Plan Interface
 * 
 * Represents a single day's worth of activities in an itinerary.
 * Each day contains a list of activities with timing and cost information.
 * 
 * For beginners: Think of this as your daily schedule - it shows what you'll
 * do each day, how much time you'll spend, and how much it will cost.
 */
export interface DayPlan {
  day: number;                   // Day number (1, 2, 3, etc.)
  date?: string;                 // Optional specific date (YYYY-MM-DD format)
  activities: Activity[];        // List of activities for this day
  estimatedCost: number;         // Total estimated cost for the day in HKD
  totalTravelTime: number;       // Total travel time between activities (minutes)
  theme?: string;                // Optional theme for the day (e.g., "Cultural Heritage")
  notes?: string;                // Optional notes or tips for the day
}

/**
 * Transport Route Interface
 * 
 * Describes how to get from one location to another, including timing and cost.
 * Essential for helping users navigate between activities efficiently.
 */
export interface TransportRoute {
  from: string;                  // Starting location name
  to: string;                    // Destination location name
  method: TransportMethod;       // How to travel (MTR, bus, taxi, walking)
  duration: number;              // Travel time in minutes
  cost: number;                  // Cost in HKD
  instructions: string[];        // Step-by-step directions
  mtrDetails?: {                 // Additional MTR-specific information
    fromStation: string;
    toStation: string;
    line: string;
    transfers?: string[];        // Stations where you need to change lines
  };
}

/**
 * Itinerary Interface
 * 
 * The complete travel plan containing multiple days of activities.
 * This is the main output that users receive from the AI assistant.
 * 
 * For beginners: This is your complete travel guide - it contains everything
 * you need for your entire trip, organized day by day.
 */
export interface Itinerary {
  id: string;                    // Unique identifier for this itinerary
  title: string;                 // Descriptive title (e.g., "3-Day Hong Kong Food Tour")
  duration: number;              // Total number of days
  purpose: TravelPurpose;        // Main travel purpose
  days: DayPlan[];              // Day-by-day breakdown of activities
  transportInfo: TransportRoute[]; // Transportation between major locations
  totalEstimatedCost: number;    // Total cost for entire trip in HKD
  createdAt: Date;              // When this itinerary was generated
  lastModified: Date;           // When it was last updated
  summary?: string;             // Brief overview of the itinerary
  tips?: string[];              // General tips for the entire trip
}

/**
 * Zod validation schema for DayPlan
 */
export const DayPlanSchema = z.object({
  day: z.number()
    .int('Day must be a whole number')
    .min(1, 'Day must be at least 1')
    .max(14, 'Day cannot exceed 14'),
  
  date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional(),
  
  activities: z.array(ActivitySchema)
    .min(1, 'Each day must have at least one activity'),
  
  estimatedCost: z.number()
    .min(0, 'Daily cost cannot be negative'),
  
  totalTravelTime: z.number()
    .min(0, 'Travel time cannot be negative'),
  
  theme: z.string()
    .max(100, 'Day theme too long')
    .optional(),
  
  notes: z.string()
    .max(500, 'Day notes too long')
    .optional()
});

/**
 * Zod validation schema for TransportRoute
 */
export const TransportRouteSchema = z.object({
  from: z.string()
    .min(1, 'Starting location is required')
    .max(200, 'Starting location name too long'),
  
  to: z.string()
    .min(1, 'Destination is required')
    .max(200, 'Destination name too long'),
  
  method: TransportMethodSchema,
  
  duration: z.number()
    .min(1, 'Duration must be at least 1 minute')
    .max(300, 'Duration seems too long (max 5 hours)'),
  
  cost: z.number()
    .min(0, 'Cost cannot be negative'),
  
  instructions: z.array(
    z.string()
      .min(1, 'Instruction cannot be empty')
      .max(200, 'Instruction too long')
  ).min(1, 'At least one instruction is required'),
  
  mtrDetails: z.object({
    fromStation: z.string().max(100),
    toStation: z.string().max(100),
    line: z.string().max(50),
    transfers: z.array(z.string().max(100)).optional()
  }).optional()
});

/**
 * Zod validation schema for Itinerary
 */
export const ItinerarySchema = z.object({
  id: z.string()
    .min(1, 'Itinerary ID cannot be empty')
    .max(255, 'Itinerary ID too long'),
  
  title: z.string()
    .min(1, 'Itinerary title is required')
    .max(200, 'Itinerary title too long'),
  
  duration: z.number()
    .int('Duration must be a whole number of days')
    .min(1, 'Duration must be at least 1 day')
    .max(14, 'Duration cannot exceed 14 days'),
  
  purpose: TravelPurposeSchema,
  
  days: z.array(DayPlanSchema)
    .min(1, 'Itinerary must have at least one day'),
  
  transportInfo: z.array(TransportRouteSchema),
  
  totalEstimatedCost: z.number()
    .min(0, 'Total cost cannot be negative'),
  
  createdAt: z.date(),
  
  lastModified: z.date(),
  
  summary: z.string()
    .max(1000, 'Summary too long')
    .optional(),
  
  tips: z.array(
    z.string()
      .min(1, 'Tip cannot be empty')
      .max(300, 'Tip too long')
  ).optional()
});

/**
 * Type for validated Itinerary data
 */
export type ValidatedItinerary = z.infer<typeof ItinerarySchema>;
export type ValidatedDayPlan = z.infer<typeof DayPlanSchema>;
export type ValidatedTransportRoute = z.infer<typeof TransportRouteSchema>;

/**
 * Helper function to calculate total itinerary cost
 * 
 * Sums up all daily costs to get the total trip cost.
 * Useful for budget planning and cost validation.
 */
export function calculateTotalCost(days: DayPlan[]): number {
  return days.reduce((total, day) => total + day.estimatedCost, 0);
}

/**
 * Helper function to calculate total travel time
 * 
 * Sums up all travel time across all days.
 * Helps users understand how much time they'll spend traveling.
 */
export function calculateTotalTravelTime(days: DayPlan[]): number {
  return days.reduce((total, day) => total + day.totalTravelTime, 0);
}

/**
 * Helper function to validate day sequence
 * 
 * Ensures days are numbered sequentially (1, 2, 3, etc.)
 * Prevents gaps or duplicate day numbers in itineraries.
 */
export function validateDaySequence(days: DayPlan[]): boolean {
  const sortedDays = [...days].sort((a, b) => a.day - b.day);
  
  for (let i = 0; i < sortedDays.length; i++) {
    if (sortedDays[i].day !== i + 1) {
      return false;
    }
  }
  
  return true;
}

/**
 * Helper function to create an itinerary template
 * 
 * Provides a starting point for creating new itineraries.
 * Useful for testing or initializing new itinerary objects.
 */
export function createItineraryTemplate(
  purpose: TravelPurpose,
  duration: number
): Partial<Itinerary> {
  const now = new Date();
  
  return {
    purpose,
    duration,
    days: [],
    transportInfo: [],
    totalEstimatedCost: 0,
    createdAt: now,
    lastModified: now
  };
}