import { z } from 'zod';
import { BudgetRange, BudgetRangeSchema } from './common';

/**
 * User Preferences Interface
 * 
 * Stores all the user's preferences and requirements for their Hong Kong trip.
 * This helps the AI generate more personalized recommendations.
 * 
 * For beginners: Think of this as a form where users tell us what they like,
 * their budget, any special needs, and how they prefer to travel.
 */
export interface UserPreferences {
  budgetRange: BudgetRange;           // How much they want to spend
  mobilityRequirements?: string;      // Any accessibility needs
  dietaryRestrictions?: string[];     // Food allergies or dietary preferences
  avoidCrowds: boolean;              // Whether they prefer quieter places
  preferOutdoor: boolean;            // Whether they like outdoor activities
  groupSize: number;                 // How many people are traveling
  interests?: string[];              // Specific interests (art, history, etc.)
  timePreferences?: {                // When they prefer to do activities
    earlyMorning: boolean;           // Before 9 AM
    morning: boolean;                // 9 AM - 12 PM
    afternoon: boolean;              // 12 PM - 6 PM
    evening: boolean;                // 6 PM - 10 PM
    lateNight: boolean;              // After 10 PM
  };
}

/**
 * Zod validation schema for User Preferences
 * 
 * This ensures all user input is valid and safe to use in our application.
 * It also provides helpful error messages if something is wrong.
 */
export const UserPreferencesSchema = z.object({
  budgetRange: BudgetRangeSchema,
  
  mobilityRequirements: z.string()
    .max(500, 'Mobility requirements description too long')
    .optional(),
  
  dietaryRestrictions: z.array(
    z.string().max(100, 'Dietary restriction too long')
  ).optional(),
  
  avoidCrowds: z.boolean(),
  
  preferOutdoor: z.boolean(),
  
  groupSize: z.number()
    .int('Group size must be a whole number')
    .min(1, 'Group size must be at least 1 person')
    .max(20, 'Group size cannot exceed 20 people'),
  
  interests: z.array(
    z.string()
      .min(1, 'Interest cannot be empty')
      .max(50, 'Interest description too long')
  ).optional(),
  
  timePreferences: z.object({
    earlyMorning: z.boolean(),
    morning: z.boolean(),
    afternoon: z.boolean(),
    evening: z.boolean(),
    lateNight: z.boolean()
  }).optional()
});

/**
 * Type for validated User Preferences
 * Use this type after validating user input with UserPreferencesSchema
 */
export type ValidatedUserPreferences = z.infer<typeof UserPreferencesSchema>;

/**
 * Helper function to create default user preferences
 * 
 * This provides sensible defaults when users don't specify all preferences.
 * Useful for getting started quickly without overwhelming new users.
 */
export function createDefaultUserPreferences(): UserPreferences {
  return {
    budgetRange: 'medium',
    avoidCrowds: false,
    preferOutdoor: false,
    groupSize: 2,
    timePreferences: {
      earlyMorning: false,
      morning: true,
      afternoon: true,
      evening: true,
      lateNight: false
    }
  };
}

/**
 * Helper function to validate and merge user preferences with defaults
 * 
 * This takes user input, validates it, and fills in any missing values with defaults.
 * This ensures we always have complete preference data to work with.
 */
export function validateAndMergePreferences(
  userInput: Partial<UserPreferences>
): ValidatedUserPreferences {
  const defaults = createDefaultUserPreferences();
  const merged = { ...defaults, ...userInput };
  
  // Validate the merged preferences
  return UserPreferencesSchema.parse(merged);
}