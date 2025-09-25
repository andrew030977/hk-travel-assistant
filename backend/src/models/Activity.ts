import { z } from 'zod';
import { Location, LocationSchema, MTRInfo, MTRInfoSchema } from './Location';
import { OpeningHours, OpeningHoursSchema } from './common';

/**
 * Activity Interface
 * 
 * Represents a single activity or attraction that users can visit in Hong Kong.
 * This includes everything from tourist attractions to restaurants to shopping areas.
 * 
 * For beginners: Think of this as a detailed recommendation card that tells you
 * everything you need to know about a place - what it is, where it is, how long
 * to spend there, how much it costs, and how to get there.
 */
export interface Activity {
  id: string;                    // Unique identifier for this activity
  name: string;                  // Display name (e.g., "Victoria Peak Tram")
  description: string;           // Detailed description of the activity
  location: Location;            // Where this activity takes place
  duration: number;              // How long to spend here (in minutes)
  estimatedCost: number;         // Estimated cost in HKD
  category: string;              // Type of activity (attraction, restaurant, etc.)
  tags: string[];               // Keywords for filtering (outdoor, family-friendly, etc.)
  mtrAccess: MTRInfo;           // How to get here via MTR
  openingHours: OpeningHours;   // When this place is open
  userRating?: number;          // User rating from 1-5 (optional)
  difficulty?: 'easy' | 'moderate' | 'challenging'; // Physical difficulty level
  bestTimeToVisit?: string;     // Recommended time (e.g., "morning", "sunset")
  tips?: string[];              // Helpful tips for visitors
}

/**
 * Zod validation schema for Activity
 * 
 * This ensures all activity data is properly formatted and contains valid information.
 * It checks required fields and validates optional fields when provided.
 */
export const ActivitySchema = z.object({
  id: z.string()
    .min(1, 'Activity ID cannot be empty')
    .max(255, 'Activity ID too long'),
  
  name: z.string()
    .min(1, 'Activity name is required')
    .max(200, 'Activity name too long'),
  
  description: z.string()
    .min(10, 'Activity description should be at least 10 characters')
    .max(2000, 'Activity description too long'),
  
  location: LocationSchema,
  
  duration: z.number()
    .int('Duration must be a whole number of minutes')
    .min(15, 'Activity duration should be at least 15 minutes')
    .max(1440, 'Activity duration cannot exceed 24 hours'),
  
  estimatedCost: z.number()
    .min(0, 'Cost cannot be negative')
    .max(10000, 'Cost seems unreasonably high'),
  
  category: z.string()
    .min(1, 'Category is required')
    .max(50, 'Category name too long'),
  
  tags: z.array(
    z.string()
      .min(1, 'Tag cannot be empty')
      .max(30, 'Tag too long')
  ).min(1, 'At least one tag is required'),
  
  mtrAccess: MTRInfoSchema,
  
  openingHours: OpeningHoursSchema,
  
  userRating: z.number()
    .min(1, 'Rating must be between 1 and 5')
    .max(5, 'Rating must be between 1 and 5')
    .optional(),
  
  difficulty: z.enum(['easy', 'moderate', 'challenging']).optional(),
  
  bestTimeToVisit: z.string()
    .max(100, 'Best time to visit description too long')
    .optional(),
  
  tips: z.array(
    z.string()
      .min(1, 'Tip cannot be empty')
      .max(200, 'Tip too long')
  ).optional()
});

/**
 * Type for validated Activity data
 * Use this type after validating user input with ActivitySchema
 */
export type ValidatedActivity = z.infer<typeof ActivitySchema>;

/**
 * Activity Category Constants
 * 
 * Predefined categories to ensure consistency across the application.
 * These help users filter activities and help the AI categorize recommendations.
 */
export const ACTIVITY_CATEGORIES = {
  ATTRACTION: 'attraction',
  RESTAURANT: 'restaurant', 
  SHOPPING: 'shopping',
  ENTERTAINMENT: 'entertainment',
  CULTURE: 'culture',
  OUTDOOR: 'outdoor',
  TRANSPORT: 'transport',
  ACCOMMODATION: 'accommodation'
} as const;

/**
 * Common activity tags for Hong Kong
 * 
 * These tags help categorize activities and match them to user preferences.
 */
export const COMMON_TAGS = {
  // Experience types
  FAMILY_FRIENDLY: 'family-friendly',
  ROMANTIC: 'romantic',
  SOLO_TRAVEL: 'solo-travel',
  GROUP_ACTIVITY: 'group-activity',
  
  // Physical requirements
  WHEELCHAIR_ACCESSIBLE: 'wheelchair-accessible',
  WALKING_REQUIRED: 'walking-required',
  STAIRS_INVOLVED: 'stairs-involved',
  
  // Time and weather
  INDOOR: 'indoor',
  OUTDOOR: 'outdoor',
  WEATHER_DEPENDENT: 'weather-dependent',
  NIGHT_ACTIVITY: 'night-activity',
  
  // Cost
  FREE: 'free',
  BUDGET_FRIENDLY: 'budget-friendly',
  LUXURY: 'luxury',
  
  // Hong Kong specific
  ICONIC_VIEW: 'iconic-view',
  LOCAL_EXPERIENCE: 'local-experience',
  TOURIST_HOTSPOT: 'tourist-hotspot',
  HIDDEN_GEM: 'hidden-gem'
} as const;

/**
 * Helper function to create a basic activity template
 * 
 * This provides a starting point for creating new activities with required fields.
 * Useful for testing or when adding new activities to the system.
 */
export function createActivityTemplate(): Partial<Activity> {
  return {
    duration: 60,
    estimatedCost: 0,
    tags: [],
    openingHours: {
      open: '09:00',
      close: '18:00'
    }
  };
}