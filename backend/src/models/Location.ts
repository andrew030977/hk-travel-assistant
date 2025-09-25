import { z } from 'zod';
import { LatLng, LatLngSchema, LocationType, LocationTypeSchema } from './common';

/**
 * Location Interface
 * 
 * Represents a physical location in Hong Kong with all the information needed
 * to display it on maps and provide directions to users.
 * 
 * For beginners: Think of this as a digital business card for any place in Hong Kong.
 * It contains the name, address, coordinates for maps, and what type of place it is.
 */
export interface Location {
  id: string;                    // Unique identifier for this location
  name: string;                  // Display name (e.g., "Victoria Peak")
  coordinates: LatLng;           // Latitude and longitude for maps
  type: LocationType;            // What kind of place this is
  description: string;           // Brief description of the location
  mtrStation?: string;           // Nearest MTR station (optional)
  address?: string;              // Full street address (optional)
}

/**
 * Zod validation schema for Location
 * 
 * This ensures all location data is properly formatted before we use it.
 * It checks that required fields exist and optional fields are valid when provided.
 */
export const LocationSchema = z.object({
  id: z.string()
    .min(1, 'Location ID cannot be empty')
    .max(255, 'Location ID too long'),
  
  name: z.string()
    .min(1, 'Location name is required')
    .max(200, 'Location name too long'),
  
  coordinates: LatLngSchema,
  
  type: LocationTypeSchema,
  
  description: z.string()
    .min(1, 'Location description is required')
    .max(1000, 'Description too long'),
  
  mtrStation: z.string()
    .max(100, 'MTR station name too long')
    .optional(),
  
  address: z.string()
    .max(300, 'Address too long')
    .optional()
});

/**
 * Type for validated Location data
 * Use this type after validating user input with LocationSchema
 */
export type ValidatedLocation = z.infer<typeof LocationSchema>;

/**
 * MTR Information Interface
 * 
 * Contains detailed information about accessing a location via Hong Kong's MTR system.
 * This is crucial for helping tourists navigate the city efficiently.
 */
export interface MTRInfo {
  nearestStation: string;        // Name of the closest MTR station
  line: string;                  // MTR line name (e.g., "Tsuen Wan Line")
  walkingTime: number;           // Minutes to walk from station to location
  alternativeTransport?: string[]; // Other transport options if MTR isn't convenient
}

/**
 * Zod validation schema for MTR information
 */
export const MTRInfoSchema = z.object({
  nearestStation: z.string()
    .min(1, 'MTR station name is required')
    .max(100, 'MTR station name too long'),
  
  line: z.string()
    .min(1, 'MTR line is required')
    .max(50, 'MTR line name too long'),
  
  walkingTime: z.number()
    .min(0, 'Walking time cannot be negative')
    .max(60, 'Walking time seems too long (max 60 minutes)'),
  
  alternativeTransport: z.array(z.string().max(100))
    .optional()
});

/**
 * Type for validated MTR information
 */
export type ValidatedMTRInfo = z.infer<typeof MTRInfoSchema>;