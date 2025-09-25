import { z } from 'zod';

/**
 * TravelPurpose Enum
 * 
 * This defines the different types of travel purposes a user can select.
 * Each purpose helps the AI generate more targeted recommendations.
 * 
 * For beginners: An enum is like a list of predefined options that users can choose from.
 * It prevents typos and ensures we only work with valid travel purposes.
 */
export enum TravelPurpose {
  SIGHTSEEING = 'sightseeing',
  FOOD_TOUR = 'food_tour', 
  BUSINESS = 'business',
  SHOPPING = 'shopping',
  CULTURE = 'culture',
  NIGHTLIFE = 'nightlife'
}

/**
 * Zod validation schema for TravelPurpose
 * 
 * This ensures that any travel purpose input matches one of our valid options.
 * Zod will automatically reject invalid values and provide helpful error messages.
 */
export const TravelPurposeSchema = z.nativeEnum(TravelPurpose);

/**
 * Type alias for validated TravelPurpose
 * This is what we use throughout our application after validation
 */
export type ValidatedTravelPurpose = z.infer<typeof TravelPurposeSchema>;