// Quick test to verify API functionality
require('dotenv').config();
const axios = require('axios');

async function quickTest() {
  console.log('🧪 Quick API Test');
  console.log('================');
  
  try {
    // Test 1: Health Check
    console.log('1. Testing health endpoint...');
    const health = await axios.get('http://localhost:3001/health', { timeout: 5000 });
    console.log(`   ✅ Health: ${health.data.status}`);
    
    // Test 2: Simple Chat
    console.log('2. Testing chat endpoint...');
    const chat = await axios.post('http://localhost:3001/api/chat/message', {
      message: "Hello! Can you recommend one must-visit place in Hong Kong?",
      sessionId: "quick-test"
    }, { timeout: 30000 });
    
    console.log(`   ✅ Chat Response: ${chat.data.response.substring(0, 100)}...`);
    console.log(`   📊 Response length: ${chat.data.response.length} characters`);
    
    console.log('\n🎉 SUCCESS! Your Hong Kong Travel Assistant API is working perfectly!');
    console.log('\n📋 Summary:');
    console.log(`   • API Key: Working ✅`);
    console.log(`   • Custom Endpoint: ${process.env.ANTHROPIC_BASE_URL} ✅`);
    console.log(`   • Model: ${process.env.AI_MODEL_ID} ✅`);
    console.log(`   • Chat Functionality: Working ✅`);
    
  } catch (error) {
    console.log(`❌ Test failed: ${error.message}`);
    if (error.code === 'ECONNREFUSED') {
      console.log('   💡 Make sure the server is running: npm run dev');
    }
  }
}

quickTest();