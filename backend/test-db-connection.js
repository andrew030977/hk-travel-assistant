// Simple database connection test
require('dotenv/config');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testConnection() {
  console.log('🧪 Testing database connection...');
  console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'Set ✅' : 'Not set ❌');
  
  try {
    // Test basic connection
    await prisma.$queryRaw`SELECT 1 as test`;
    console.log('✅ Database connection successful!');
    
    // Test if we can create tables (check permissions)
    try {
      await prisma.$queryRaw`CREATE TABLE IF NOT EXISTS test_table (id SERIAL PRIMARY KEY, name TEXT)`;
      await prisma.$queryRaw`DROP TABLE IF EXISTS test_table`;
      console.log('✅ Database permissions are correct!');
    } catch (permError) {
      console.log('❌ Database permissions issue:', permError.message);
      console.log('💡 You may need to grant CREATE permissions to your user');
    }
    
  } catch (error) {
    console.log('❌ Database connection failed!');
    console.log('Error:', error.message);
    
    if (error.message.includes('authentication failed')) {
      console.log('💡 Check your username and password in DATABASE_URL');
    } else if (error.message.includes('does not exist')) {
      console.log('💡 Make sure the database "hk_travel_assistant" exists');
    } else if (error.message.includes('connection refused')) {
      console.log('💡 Make sure PostgreSQL is running: sudo systemctl start postgresql');
    }
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();