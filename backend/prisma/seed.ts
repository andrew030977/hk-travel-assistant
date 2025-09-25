/**
 * Database Seed Script
 * 
 * This script populates the database with initial data for Hong Kong activities and locations.
 * It's useful for development and testing.
 * 
 * For beginners: This is like filling your database with sample data
 * so you have something to work with when testing the app.
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create sample locations
  const locations = await Promise.all([
    prisma.location.upsert({
      where: { id: 'victoria-peak-location' },
      update: {},
      create: {
        id: 'victoria-peak-location',
        name: 'Victoria Peak',
        coordinates: { lat: 22.2783, lng: 114.1747 },
        type: 'attraction',
        description: 'Hong Kong\'s most famous viewpoint with panoramic city views',
        address: 'Victoria Peak, Hong Kong',
        mtrStation: 'Central'
      }
    }),
    
    prisma.location.upsert({
      where: { id: 'tsim-sha-tsui-location' },
      update: {},
      create: {
        id: 'tsim-sha-tsui-location',
        name: 'Tsim Sha Tsui Promenade',
        coordinates: { lat: 22.2940, lng: 114.1685 },
        type: 'attraction',
        description: 'Waterfront promenade with stunning harbor views',
        address: 'Tsim Sha Tsui, Kowloon',
        mtrStation: 'Tsim Sha Tsui'
      }
    }),

    prisma.location.upsert({
      where: { id: 'temple-street-location' },
      update: {},
      create: {
        id: 'temple-street-location',
        name: 'Temple Street Night Market',
        coordinates: { lat: 22.3193, lng: 114.1694 },
        type: 'market',
        description: 'Famous night market with street food and shopping',
        address: 'Temple Street, Yau Ma Tei',
        mtrStation: 'Yau Ma Tei'
      }
    }),

    prisma.location.upsert({
      where: { id: 'central-district-location' },
      update: {},
      create: {
        id: 'central-district-location',
        name: 'Central District',
        coordinates: { lat: 22.2783, lng: 114.1589 },
        type: 'district',
        description: 'Hong Kong\'s main business and shopping district',
        address: 'Central, Hong Kong Island',
        mtrStation: 'Central'
      }
    })
  ]);

  console.log(`✅ Created ${locations.length} locations`);

  // Create sample activities
  const activities = await Promise.all([
    prisma.activity.upsert({
      where: { id: 'victoria-peak-tram' },
      update: {},
      create: {
        id: 'victoria-peak-tram',
        name: 'Victoria Peak Tram',
        description: 'Take the historic Peak Tram to Hong Kong\'s most famous viewpoint for breathtaking panoramic views of the city skyline and Victoria Harbour.',
        locationId: locations[0].id, // Victoria Peak
        duration: 180, // 3 hours
        estimatedCost: 65,
        category: 'attraction',
        tags: ['iconic-view', 'tourist-hotspot', 'family-friendly', 'must-see'],
        mtrStation: 'Central',
        mtrLine: 'Island Line',
        mtrExit: 'J2',
        walkingTime: 10,
        openTime: '07:00',
        closeTime: '24:00',
        userRating: 4.5,
        difficulty: 'easy',
        bestTimeToVisit: 'sunset',
        tips: [
          'Book Peak Tram tickets online to skip the queue',
          'Visit during sunset for the best views',
          'Bring a jacket as it can be windy at the top'
        ]
      }
    }),

    prisma.activity.upsert({
      where: { id: 'star-ferry-ride' },
      update: {},
      create: {
        id: 'star-ferry-ride',
        name: 'Star Ferry Harbour Crossing',
        description: 'Take the historic Star Ferry across Victoria Harbour and stroll along the Tsim Sha Tsui Promenade for stunning harbor views.',
        locationId: locations[1].id, // Tsim Sha Tsui
        duration: 120, // 2 hours
        estimatedCost: 3,
        category: 'transport',
        tags: ['iconic-view', 'budget-friendly', 'historic', 'harbor'],
        mtrStation: 'Tsim Sha Tsui',
        mtrLine: 'Tsuen Wan Line',
        mtrExit: 'E',
        walkingTime: 5,
        openTime: '06:30',
        closeTime: '23:30',
        userRating: 4.3,
        difficulty: 'easy',
        bestTimeToVisit: 'evening',
        tips: [
          'Perfect for photos of Hong Kong Island skyline',
          'Time your visit for the Symphony of Lights show at 8pm',
          'Upper deck costs more but has better views'
        ]
      }
    }),

    prisma.activity.upsert({
      where: { id: 'temple-street-market' },
      update: {},
      create: {
        id: 'temple-street-market',
        name: 'Temple Street Night Market',
        description: 'Experience Hong Kong\'s most famous night market with street food, fortune tellers, and local shopping in a vibrant atmosphere.',
        locationId: locations[2].id, // Temple Street
        duration: 150, // 2.5 hours
        estimatedCost: 200,
        category: 'shopping',
        tags: ['local-experience', 'night-activity', 'street-food', 'shopping'],
        mtrStation: 'Yau Ma Tei',
        mtrLine: 'Tsuen Wan Line',
        mtrExit: 'C',
        walkingTime: 3,
        openTime: '18:00',
        closeTime: '24:00',
        userRating: 4.2,
        difficulty: 'easy',
        bestTimeToVisit: 'night',
        tips: [
          'Come hungry for street food',
          'Bargain for better prices',
          'Try the famous curry fish balls',
          'Watch out for pickpockets in crowded areas'
        ]
      }
    }),

    prisma.activity.upsert({
      where: { id: 'dim-sum-central' },
      update: {},
      create: {
        id: 'dim-sum-central',
        name: 'Traditional Dim Sum Experience',
        description: 'Enjoy authentic Cantonese dim sum at a traditional tea house in Central district.',
        locationId: locations[3].id, // Central
        duration: 90, // 1.5 hours
        estimatedCost: 150,
        category: 'restaurant',
        tags: ['food', 'traditional', 'local-experience', 'dim-sum'],
        mtrStation: 'Central',
        mtrLine: 'Island Line',
        mtrExit: 'D1',
        walkingTime: 5,
        openTime: '06:00',
        closeTime: '15:00',
        userRating: 4.6,
        difficulty: 'easy',
        bestTimeToVisit: 'morning',
        tips: [
          'Arrive early for the freshest dim sum',
          'Don\'t be afraid to point at what you want',
          'Try har gow (shrimp dumplings) and siu mai',
          'Tea is usually included with your meal'
        ]
      }
    })
  ]);

  console.log(`✅ Created ${activities.length} activities`);

  // Create a sample session and conversation
  const sampleSession = await prisma.session.create({
    data: {
      sessionId: 'sample-session-001'
    }
  });

  // Create sample messages
  const messages = await Promise.all([
    prisma.message.create({
      data: {
        sessionId: sampleSession.sessionId,
        role: 'assistant',
        content: 'Hello! I\'m your Hong Kong Travel Assistant. I can help you plan an amazing trip to Hong Kong. What would you like to explore?',
        confidence: 0.9
      }
    }),

    prisma.message.create({
      data: {
        sessionId: sampleSession.sessionId,
        role: 'user',
        content: 'I want to see the best views in Hong Kong and try some local food. I have 2 days.',
        entities: ['views', 'food', '2 days']
      }
    }),

    prisma.message.create({
      data: {
        sessionId: sampleSession.sessionId,
        role: 'assistant',
        content: 'Perfect! Hong Kong has incredible views and amazing food. For the best views, I recommend Victoria Peak - it\'s absolutely stunning, especially at sunset. For food, you must try dim sum! Would you prefer a traditional tea house experience or are you interested in street food as well?',
        confidence: 0.85,
        tokensUsed: 156,
        processingTime: 2340
      }
    })
  ]);

  console.log(`✅ Created ${messages.length} sample messages`);

  // Create sample feedback
  const feedback = await Promise.all([
    prisma.feedback.create({
      data: {
        sessionId: sampleSession.sessionId,
        activityId: activities[0].id, // Victoria Peak
        rating: 5,
        comment: 'Absolutely breathtaking views! The Peak Tram was fun and the sunset was incredible. Definitely a must-do in Hong Kong!',
        category: 'activity'
      }
    }),

    prisma.feedback.create({
      data: {
        sessionId: sampleSession.sessionId,
        activityId: activities[3].id, // Dim Sum
        rating: 4,
        comment: 'Great authentic dim sum experience. The har gow was perfect! A bit crowded but worth the wait.',
        category: 'activity'
      }
    })
  ]);

  console.log(`✅ Created ${feedback.length} sample feedback entries`);

  console.log('🎉 Database seed completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`   • ${locations.length} locations`);
  console.log(`   • ${activities.length} activities`);
  console.log(`   • 1 sample session`);
  console.log(`   • ${messages.length} sample messages`);
  console.log(`   • ${feedback.length} feedback entries`);
  console.log('\n🚀 Your Hong Kong Travel Assistant database is ready!');
}

main()
  .catch((e) => {
    console.error('❌ Error during database seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });