import { z } from 'zod';

/**
 * Common Types and Schemas
 * 
 * This file contains shared types and validation schemas used across multiple models.
 * Keeping them here prevents code duplication and ensures consistency.
 */

/**
 * Coordinates interface for latitude and longitude
 * Used for map locations and geographic positioning
 */
export interface LatLng {
  lat: number;
  lng: number;
}

/**
 * Zod schema for coordinate validation
 * Ensures latitude is between -90 and 90, longitude between -180 and 180
 */
export const LatLngSchema = z.object({
  lat: z.number()
    .min(-90, 'Latitude must be between -90 and 90')
    .max(90, 'Latitude must be between -90 and 90'),
  lng: z.number()
    .min(-180, 'Longitude must be between -180 and 180')
    .max(180, 'Longitude must be between -180 and 180')
});

/**
 * Opening hours for attractions and restaurants
 * Simple format with open and close times
 */
export interface OpeningHours {
  open: string;  // Format: "09:00"
  close: string; // Format: "18:00"
  closed?: boolean; // True if closed on this day
}

/**
 * Zod schema for opening hours validation
 * Validates time format and ensures logical open/close times
 */
export const OpeningHoursSchema = z.object({
  open: z.string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Open time must be in HH:MM format'),
  close: z.string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Close time must be in HH:MM format'),
  closed: z.boolean().optional()
});

/**
 * Budget range options for user preferences
 * Helps categorize activities by cost level
 */
export type BudgetRange = 'low' | 'medium' | 'high';

/**
 * Zod schema for budget range validation
 */
export const BudgetRangeSchema = z.enum(['low', 'medium', 'high']);

/**
 * Transportation methods available in Hong Kong
 */
export type TransportMethod = 'mtr' | 'bus' | 'taxi' | 'walking';

/**
 * Zod schema for transport method validation
 */
export const TransportMethodSchema = z.enum(['mtr', 'bus', 'taxi', 'walking']);

/**
 * Location types for categorizing different places
 */
export type LocationType = 'attraction' | 'restaurant' | 'transport' | 'accommodation';

/**
 * Zod schema for location type validation
 */
export const LocationTypeSchema = z.enum(['attraction', 'restaurant', 'transport', 'accommodation']);