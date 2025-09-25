# Hong Kong Travel Assistant

An AI-powered web application that generates personalized travel itineraries for Hong Kong visitors.

## Project Structure

```
hk-travel-assistant/
├── frontend/          # React TypeScript application
├── backend/           # Node.js Express TypeScript API
├── shared/            # Shared types and utilities
└── docs/              # Documentation
```

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- PostgreSQL 12+ (for database)
- Anthropic API key (for Claude AI) OR AWS account (for Bedrock API)
- Google Cloud account (for Maps/Places API - optional)

### Development Setup

1. Install dependencies for both frontend and backend:
```bash
npm run install:all
```

2. Set up PostgreSQL database:
```bash
# See POSTGRESQL-SETUP.md for detailed instructions
sudo apt install postgresql postgresql-contrib  # Ubuntu/Linux Mint
brew install postgresql                          # macOS

# Create database
sudo -u postgres createdb hk_travel_assistant
```

3. Set up environment variables:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Edit backend/.env with your database and API credentials:
# DATABASE_URL="postgresql://username:password@localhost:5432/hk_travel_assistant"
# ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

4. Initialize database:
```bash
cd backend
npx prisma generate
npx prisma migrate dev --name init
```

5. Start development servers:
```bash
npm run dev
```

This will start both frontend (port 3000) and backend (port 3001) in development mode.

## Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run build` - Build both applications for production
- `npm run test` - Run tests for both applications
- `npm run lint` - Run ESLint on all code
- `npm run format` - Format code with Prettier

## Database

The application uses PostgreSQL with Prisma ORM for data persistence.

### Database Schema
- **Sessions**: User conversation sessions
- **Messages**: Chat history between users and AI
- **Itineraries**: Generated travel plans
- **Activities**: Hong Kong attractions and activities
- **Locations**: Geographic locations and MTR stations
- **Feedback**: User ratings and reviews

### Database Commands
```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# View database in browser
npx prisma studio

# Reset database (development only)
npx prisma migrate reset
```

### Database Setup Guides
- [PostgreSQL Setup Guide](./POSTGRESQL-SETUP.md) - Complete database setup instructions
- [Custom API Setup](./CUSTOM-API-SETUP.md) - Using custom Claude API endpoints

## Features

- **AI-powered itinerary generation** using AWS Bedrock with Claude AI
- **Hong Kong-specific travel recommendations** with local insights
- **Interactive chat interface** with conversation history
- **Database integration** with PostgreSQL for persistent data storage
- **Saved itineraries** with full CRUD operations
- **User feedback system** with ratings and reviews
- **MTR route integration** with transportation details
- **Google Maps integration** (optional)
- **Responsive Material-UI design** for mobile and desktop
- **Real-time chat history** loading from database
- **Activity feedback and ratings** from other users

## Usage Instructions

### Getting Started
1. **Start the application**: Run `npm run dev` to start both frontend and backend
2. **Open your browser**: Navigate to `http://localhost:3000`
3. **Begin chatting**: The AI assistant will greet you and help create your Hong Kong itinerary

### Using the Dashboard
The main interface has three tabs:

#### 1. Chat Assistant Tab
- **Start a conversation**: Tell the AI about your travel preferences
- **Get personalized recommendations**: The AI will suggest activities based on your interests
- **View generated itineraries**: New travel plans appear directly in the chat
- **Chat history**: Your conversations are automatically saved and loaded

#### 2. Saved Itineraries Tab
- **View all saved plans**: See all itineraries created during your sessions
- **Quick overview**: Each card shows duration, cost, and purpose
- **Load details**: Click "View Details" to see the full itinerary
- **Delete unwanted plans**: Remove itineraries you no longer need

#### 3. Itinerary Details Tab
- **Detailed view**: See complete day-by-day breakdown of activities
- **Activity information**: View costs, duration, MTR access, and tips
- **User feedback**: See ratings and reviews from other travelers
- **Leave reviews**: Rate activities and leave comments for others
- **Edit titles**: Customize itinerary names
- **Transportation details**: MTR stations and travel times included

### Database Features
- **Persistent chat history**: All conversations are saved to PostgreSQL
- **Itinerary storage**: Travel plans are automatically saved with full details
- **User feedback system**: Rate activities and view community feedback
- **Session management**: Each browser session maintains its own data
- **Real-time updates**: Changes are immediately reflected in the database

### Tips for Best Experience
- **Be specific**: Tell the AI about your interests, budget, and group size
- **Ask follow-up questions**: The AI can modify recommendations based on feedback
- **Leave reviews**: Help other travelers by rating activities you've experienced
- **Save multiple plans**: Create different itineraries for different trip purposes
- **Use mobile**: The interface is fully responsive for planning on-the-go

### Example Conversations
- "I want a 3-day food tour of Hong Kong for 2 people with a medium budget"
- "Plan a business trip with some sightseeing, avoiding crowded places"
- "Create a cultural itinerary focusing on temples and museums"
- "I need a shopping-focused trip with good MTR access"