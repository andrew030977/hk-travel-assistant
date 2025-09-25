# Data Models Documentation

This folder contains all the TypeScript interfaces and validation schemas for the Hong Kong Travel Assistant application. Each file defines the structure of different types of data we work with.

## What are Data Models?

Think of data models as blueprints or templates that define what information we need and how it should be structured. Just like a form has specific fields (name, email, phone), our data models define what fields each type of data should have.

## Files Overview

### 1. `TravelPurpose.ts` - Travel Purpose Types
**What it does:** Defines the different reasons people visit Hong Kong.

**Simple explanation:** This is like a dropdown menu with options like "sightseeing", "food tour", "business", etc. It ensures users can only pick valid travel purposes and prevents typos.

**Key parts:**
- `TravelPurpose` enum: The list of valid travel purposes
- `TravelPurposeSchema`: Validation to ensure only valid purposes are accepted

### 2. `common.ts` - Shared Types and Utilities
**What it does:** Contains types and validation rules used by multiple other files.

**Simple explanation:** This is like a toolbox of common parts that other files need. Instead of copying the same code everywhere, we put shared items here.

**Key parts:**
- `LatLng`: Coordinates for map locations (latitude and longitude)
- `OpeningHours`: When places are open/closed
- `BudgetRange`: Low, medium, or high budget options
- `TransportMethod`: Ways to travel (MTR, bus, taxi, walking)

### 3. `Location.ts` - Places and Geographic Information
**What it does:** Defines information about physical places in Hong Kong.

**Simple explanation:** This is like a digital address book entry for any place in Hong Kong. It includes the name, address, map coordinates, and what type of place it is.

**Key parts:**
- `Location` interface: Basic information about a place
- `MTRInfo` interface: How to get there using Hong Kong's subway system
- Validation schemas to ensure location data is correct

### 4. `UserPreferences.ts` - User Settings and Preferences
**What it does:** Stores what users like and need for their trip.

**Simple explanation:** This is like a preferences form where users tell us their budget, group size, dietary restrictions, and what they enjoy doing.

**Key parts:**
- `UserPreferences` interface: All the user's preferences and requirements
- Helper functions to create default preferences
- Validation to ensure preferences make sense (e.g., group size is at least 1)

### 5. `Activity.ts` - Things to Do and Places to Visit
**What it does:** Defines individual activities, attractions, and experiences.

**Simple explanation:** This is like a detailed recommendation card for each thing you can do in Hong Kong. It tells you what it is, where it is, how long to spend there, how much it costs, and how to get there.

**Key parts:**
- `Activity` interface: Complete information about an activity
- Activity categories and tags for organization
- Validation to ensure activity data is complete and reasonable

### 6. `Itinerary.ts` - Complete Travel Plans
**What it does:** Defines complete multi-day travel plans with activities and transportation.

**Simple explanation:** This is your complete travel guide. It organizes activities day by day, includes transportation between places, and calculates total costs and time.

**Key parts:**
- `Itinerary` interface: The complete travel plan
- `DayPlan` interface: Activities for a single day
- `TransportRoute` interface: How to get from place to place
- Helper functions to calculate costs and validate the plan

### 7. `index.ts` - Main Export File
**What it does:** Makes all the types and interfaces available to other parts of the application.

**Simple explanation:** This is like a table of contents that lets other parts of the app easily find and use any of the data models.

## How Validation Works

Each model uses **Zod** for validation. Zod is a library that:

1. **Checks data format**: Ensures emails look like emails, numbers are actually numbers, etc.
2. **Validates ranges**: Makes sure numbers are within reasonable limits
3. **Provides helpful errors**: Tells users exactly what's wrong if data is invalid
4. **Ensures required fields**: Makes sure important information isn't missing

## Example Usage

Here's how you might use these models in your code:

```typescript
import { UserPreferencesSchema, TravelPurpose } from './models';

// Validate user input
const userInput = {
  budgetRange: 'medium',
  groupSize: 2,
  avoidCrowds: true,
  preferOutdoor: false
};

try {
  // This will validate the input and throw an error if invalid
  const validPreferences = UserPreferencesSchema.parse(userInput);
  console.log('Valid preferences:', validPreferences);
} catch (error) {
  console.log('Invalid input:', error.message);
}
```

## Benefits of This Approach

1. **Type Safety**: TypeScript catches errors at development time
2. **Data Validation**: Zod ensures data is valid at runtime
3. **Documentation**: Interfaces serve as documentation for what data looks like
4. **Consistency**: Everyone uses the same data structures
5. **Maintainability**: Changes to data structure are centralized

## Adding New Models

When adding new data models:

1. Create a new `.ts` file in this folder
2. Define the TypeScript interface
3. Create a Zod validation schema
4. Add helpful comments explaining what each field does
5. Export the new types from `index.ts`
6. Update this README with information about the new model

Remember to keep interfaces simple and focused on a single responsibility!