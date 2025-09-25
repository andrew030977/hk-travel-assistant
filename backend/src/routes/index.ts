/**
 * Routes Index File
 * 
 * This file exports all our API routes so the main server can use them.
 * Think of this as a directory that tells the server where to find each route.
 * 
 * For beginners: This is like a table of contents for our API endpoints.
 * Instead of importing routes from individual files, we import everything from here.
 */

export { default as chatRoutes } from './chat';
export { default as itineraryRoutes } from './itinerary';
export { default as feedbackRoutes } from './feedback';