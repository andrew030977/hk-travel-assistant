/**
 * Itinerary Database Service
 * 
 * This service handles all database operations for travel itineraries.
 * Itineraries are complete travel plans with activities, costs, and schedules.
 * 
 * For beginners: When the AI creates a travel plan for someone,
 * we save it here so they can view it later, modify it, or share it.
 */

import { prisma } from '../index';
import { logger } from '../../utils/logger';
import { Itinerary, DayPlan } from '../../models';

/**
 * Save a complete itinerary to the database
 * 
 * When the AI generates a travel plan, we store all the details:
 * - The overall itinerary information
 * - Each day's plan with activities
 * - Transportation routes between locations
 */
export async function saveItinerary(
  sessionId: string,
  itinerary: Omit<Itinerary, 'id' | 'createdAt' | 'lastModified'>
) {
  try {
    // Start a database transaction to ensure all data is saved together
    const savedItinerary = await prisma.$transaction(async (tx) => {
      // 1. Create the main itinerary record
      const newItinerary = await tx.itinerary.create({
        data: {
          sessionId,
          title: itinerary.title,
          duration: itinerary.duration,
          purpose: itinerary.purpose,
          totalEstimatedCost: itinerary.totalEstimatedCost,
          summary: itinerary.summary,
          tips: itinerary.tips || []
        }
      });

      // 2. Create day plans
      for (const day of itinerary.days) {
        const dayPlan = await tx.dayPlan.create({
          data: {
            itineraryId: newItinerary.id,
            day: day.day,
            date: day.date,
            estimatedCost: day.estimatedCost,
            totalTravelTime: day.totalTravelTime,
            theme: day.theme,
            notes: day.notes
          }
        });

        // 3. Create activities for each day
        for (let i = 0; i < day.activities.length; i++) {
          const activity = day.activities[i];
          
          // First, ensure the location exists
          const locationId = `location-${activity.location.name.toLowerCase().replace(/\s+/g, '-')}`;
          const location = await tx.location.upsert({
            where: { 
              id: locationId
            },
            update: {},
            create: {
              id: locationId,
              name: activity.location.name,
              coordinates: activity.location.coordinates as any, // Fix for JSON type
              type: activity.location.type,
              description: activity.location.description,
              address: activity.location.address,
              mtrStation: activity.location.mtrStation
            }
          });

          // Then create or update the activity
          const savedActivity = await tx.activity.upsert({
            where: { id: activity.id },
            update: {
              name: activity.name,
              description: activity.description,
              duration: activity.duration,
              estimatedCost: activity.estimatedCost,
              category: activity.category,
              tags: activity.tags,
              mtrStation: activity.mtrAccess?.nearestStation,
              mtrLine: activity.mtrAccess?.line,
              mtrExit: activity.mtrAccess?.nearestStation, // Simplified
              walkingTime: activity.mtrAccess?.walkingTime,
              openTime: activity.openingHours?.open,
              closeTime: activity.openingHours?.close,
              userRating: activity.userRating,
              difficulty: activity.difficulty,
              bestTimeToVisit: activity.bestTimeToVisit,
              tips: activity.tips || []
            },
            create: {
              id: activity.id,
              name: activity.name,
              description: activity.description,
              locationId: location.id,
              duration: activity.duration,
              estimatedCost: activity.estimatedCost,
              category: activity.category,
              tags: activity.tags,
              mtrStation: activity.mtrAccess?.nearestStation,
              mtrLine: activity.mtrAccess?.line,
              mtrExit: activity.mtrAccess?.nearestStation,
              walkingTime: activity.mtrAccess?.walkingTime,
              openTime: activity.openingHours?.open,
              closeTime: activity.openingHours?.close,
              userRating: activity.userRating,
              difficulty: activity.difficulty,
              bestTimeToVisit: activity.bestTimeToVisit,
              tips: activity.tips || []
            }
          });

          // Link the activity to the day plan
          await tx.dayActivity.create({
            data: {
              dayPlanId: dayPlan.id,
              activityId: savedActivity.id,
              order: i + 1
            }
          });
        }
      }

      // 4. Create transport routes
      for (const route of itinerary.transportInfo) {
        await tx.transportRoute.create({
          data: {
            itineraryId: newItinerary.id,
            fromLocation: route.from,
            toLocation: route.to,
            method: route.method,
            duration: route.duration,
            cost: route.cost,
            instructions: route.instructions,
            fromStation: route.mtrDetails?.fromStation,
            toStation: route.mtrDetails?.toStation,
            mtrLine: route.mtrDetails?.line,
            transfers: route.mtrDetails?.transfers || []
          }
        });
      }

      return newItinerary;
    });

    logger.info('Saved itinerary', {
      sessionId,
      itineraryId: savedItinerary.id,
      title: itinerary.title,
      duration: itinerary.duration
    });

    return savedItinerary;
  } catch (error) {
    logger.error('Error saving itinerary', {
      sessionId,
      title: itinerary.title,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Get an itinerary by ID with all related data
 * 
 * Retrieve a complete itinerary including all days, activities, and routes.
 */
export async function getItinerary(itineraryId: string): Promise<Itinerary | null> {
  try {
    const itinerary = await prisma.itinerary.findUnique({
      where: { id: itineraryId },
      include: {
        days: {
          include: {
            activities: {
              include: {
                activity: {
                  include: {
                    location: true
                  }
                }
              },
              orderBy: { order: 'asc' }
            }
          },
          orderBy: { day: 'asc' }
        },
        routes: true
      }
    });

    if (!itinerary) {
      return null;
    }

    // Convert database format to our Itinerary interface
    const convertedItinerary: Itinerary = {
      id: itinerary.id,
      title: itinerary.title,
      duration: itinerary.duration,
      purpose: itinerary.purpose as any, // Type assertion for enum
      totalEstimatedCost: itinerary.totalEstimatedCost,
      summary: itinerary.summary || undefined,
      tips: itinerary.tips,
      createdAt: itinerary.createdAt,
      lastModified: itinerary.lastModified,
      days: itinerary.days.map(day => ({
        day: day.day,
        date: day.date || undefined,
        estimatedCost: day.estimatedCost,
        totalTravelTime: day.totalTravelTime,
        theme: day.theme || undefined,
        notes: day.notes || undefined,
        activities: day.activities.map(da => ({
          id: da.activity.id,
          name: da.activity.name,
          description: da.activity.description,
          duration: da.activity.duration,
          estimatedCost: da.activity.estimatedCost,
          category: da.activity.category,
          tags: da.activity.tags,
          userRating: da.activity.userRating || undefined,
          difficulty: da.activity.difficulty as any,
          bestTimeToVisit: da.activity.bestTimeToVisit || undefined,
          tips: da.activity.tips,
          location: {
            id: da.activity.location.id,
            name: da.activity.location.name,
            coordinates: da.activity.location.coordinates as any,
            type: da.activity.location.type as any,
            description: da.activity.location.description || '',
            mtrStation: da.activity.location.mtrStation || undefined,
            address: da.activity.location.address || undefined
          },
          mtrAccess: {
            nearestStation: da.activity.mtrStation || '',
            line: da.activity.mtrLine || '',
            walkingTime: da.activity.walkingTime || 0
          },
          openingHours: {
            open: da.activity.openTime || '09:00',
            close: da.activity.closeTime || '18:00'
          }
        }))
      })),
      transportInfo: itinerary.routes.map(route => ({
        from: route.fromLocation,
        to: route.toLocation,
        method: route.method as any,
        duration: route.duration,
        cost: route.cost,
        instructions: route.instructions,
        mtrDetails: route.fromStation ? {
          fromStation: route.fromStation,
          toStation: route.toStation || '',
          line: route.mtrLine || '',
          transfers: route.transfers
        } : undefined
      }))
    };

    return convertedItinerary;
  } catch (error) {
    logger.error('Error getting itinerary', {
      itineraryId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Get all itineraries for a session
 * 
 * Get a list of all travel plans created for a specific conversation.
 */
export async function getSessionItineraries(sessionId: string) {
  try {
    const itineraries = await prisma.itinerary.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        duration: true,
        purpose: true,
        totalEstimatedCost: true,
        createdAt: true,
        lastModified: true,
        summary: true
      }
    });

    return itineraries;
  } catch (error) {
    logger.error('Error getting session itineraries', {
      sessionId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Update an itinerary
 * 
 * Modify an existing travel plan with new information.
 */
export async function updateItinerary(
  itineraryId: string,
  updates: Partial<Pick<Itinerary, 'title' | 'summary' | 'tips'>>
) {
  try {
    const updatedItinerary = await prisma.itinerary.update({
      where: { id: itineraryId },
      data: {
        ...updates,
        lastModified: new Date()
      }
    });

    logger.info('Updated itinerary', {
      itineraryId,
      updates: Object.keys(updates)
    });

    return updatedItinerary;
  } catch (error) {
    logger.error('Error updating itinerary', {
      itineraryId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

/**
 * Delete an itinerary
 * 
 * Remove a travel plan and all its related data.
 */
export async function deleteItinerary(itineraryId: string) {
  try {
    await prisma.itinerary.delete({
      where: { id: itineraryId }
    });

    logger.info('Deleted itinerary', { itineraryId });
    return true;
  } catch (error) {
    logger.error('Error deleting itinerary', {
      itineraryId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}