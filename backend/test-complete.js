#!/usr/bin/env node

/**
 * Complete Test Suite for Hong Kong Travel Assistant
 * Tests all API endpoints with your custom Claude API
 */

require('dotenv').config();
const axios = require('axios');

const BASE_URL = 'http://localhost:3001';
const TEST_SESSION_ID = `test-${Date.now()}`;

console.log('🧪 Hong Kong Travel Assistant - Complete Test Suite');
console.log('=' .repeat(60));
console.log(`📅 Test Time: ${new Date().toLocaleString()}`);
console.log(`🔑 API Key: ${process.env.ANTHROPIC_API_KEY ? 'Configured ✅' : 'Missing ❌'}`);
console.log(`🌐 Custom Endpoint: ${process.env.ANTHROPIC_BASE_URL}`);
console.log(`🤖 Model: ${process.env.AI_MODEL_ID}`);
console.log(`🆔 Session ID: ${TEST_SESSION_ID}`);
console.log('=' .repeat(60));

async function runTests() {
  const tests = [
    testHealthCheck,
    testAPIInfo,
    testSimpleChat,
    testFoodQuery,
    testItineraryGeneration,
    testFamilyTrip,
    testBudgetQuery
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      console.log(`\n🔄 Running: ${test.name}...`);
      await test();
      console.log(`✅ ${test.name} - PASSED`);
      passed++;
    } catch (error) {
      console.log(`❌ ${test.name} - FAILED`);
      console.log(`   Error: ${error.message}`);
      if (error.response?.data) {
        console.log(`   Response: ${JSON.stringify(error.response.data, null, 2)}`);
      }
      failed++;
    }
  }

  console.log('\n' + '=' .repeat(60));
  console.log('📊 TEST RESULTS');
  console.log('=' .repeat(60));
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${Math.round((passed / (passed + failed)) * 100)}%`);
  
  if (failed === 0) {
    console.log('\n🎉 ALL TESTS PASSED! Your Hong Kong Travel Assistant is ready!');
    console.log('🚀 You can now start the frontend and begin planning trips!');
  } else {
    console.log(`\n⚠️  ${failed} test(s) failed. Check the errors above.`);
  }
}

// Test 1: Health Check
async function testHealthCheck() {
  const response = await axios.get(`${BASE_URL}/health`);
  
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  
  if (!response.data.status || response.data.status !== 'OK') {
    throw new Error('Health check failed');
  }
  
  console.log(`   Status: ${response.data.status}`);
  console.log(`   Service: ${response.data.service}`);
}

// Test 2: API Info
async function testAPIInfo() {
  const response = await axios.get(`${BASE_URL}/api`);
  
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  
  if (!response.data.message) {
    throw new Error('API info missing');
  }
  
  console.log(`   Version: ${response.data.version}`);
  console.log(`   Endpoints: ${Object.keys(response.data.endpoints).length} available`);
}

// Test 3: Simple Chat
async function testSimpleChat() {
  const response = await axios.post(`${BASE_URL}/api/chat/message`, {
    message: "Hello! Can you help me with Hong Kong travel?",
    sessionId: TEST_SESSION_ID
  });
  
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  
  if (!response.data.response) {
    throw new Error('No response from AI');
  }
  
  console.log(`   Response length: ${response.data.response.length} characters`);
  console.log(`   Has follow-up questions: ${!!response.data.followUpQuestions}`);
  console.log(`   Preview: "${response.data.response.substring(0, 100)}..."`);
}

// Test 4: Food Query
async function testFoodQuery() {
  const response = await axios.post(`${BASE_URL}/api/chat/message`, {
    message: "What are the best dim sum restaurants in Hong Kong?",
    sessionId: TEST_SESSION_ID
  });
  
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  
  if (!response.data.response) {
    throw new Error('No response from AI');
  }
  
  // Check if response mentions dim sum or restaurants
  const responseText = response.data.response.toLowerCase();
  if (!responseText.includes('dim sum') && !responseText.includes('restaurant')) {
    throw new Error('Response doesn\'t seem relevant to food query');
  }
  
  console.log(`   Response length: ${response.data.response.length} characters`);
  console.log(`   Mentions dim sum: ${responseText.includes('dim sum') ? 'Yes' : 'No'}`);
  console.log(`   Mentions restaurants: ${responseText.includes('restaurant') ? 'Yes' : 'No'}`);
}

// Test 5: Itinerary Generation
async function testItineraryGeneration() {
  const response = await axios.post(`${BASE_URL}/api/chat/message`, {
    message: "Create a 3-day Hong Kong itinerary for sightseeing",
    sessionId: `${TEST_SESSION_ID}-itinerary`
  });
  
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  
  if (!response.data.response) {
    throw new Error('No response from AI');
  }
  
  const responseText = response.data.response.toLowerCase();
  const hasItineraryKeywords = responseText.includes('day 1') || 
                              responseText.includes('day 2') || 
                              responseText.includes('day 3') ||
                              responseText.includes('itinerary');
  
  console.log(`   Response length: ${response.data.response.length} characters`);
  console.log(`   Contains itinerary structure: ${hasItineraryKeywords ? 'Yes' : 'No'}`);
  console.log(`   Has itinerary object: ${!!response.data.itinerary ? 'Yes' : 'No'}`);
}

// Test 6: Family Trip
async function testFamilyTrip() {
  const response = await axios.post(`${BASE_URL}/api/chat/message`, {
    message: "I'm traveling with 2 kids aged 8 and 12. What family-friendly activities do you recommend in Hong Kong?",
    sessionId: `${TEST_SESSION_ID}-family`
  });
  
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  
  if (!response.data.response) {
    throw new Error('No response from AI');
  }
  
  const responseText = response.data.response.toLowerCase();
  const hasFamilyKeywords = responseText.includes('family') || 
                           responseText.includes('kids') || 
                           responseText.includes('children');
  
  console.log(`   Response length: ${response.data.response.length} characters`);
  console.log(`   Family-focused content: ${hasFamilyKeywords ? 'Yes' : 'No'}`);
  console.log(`   Has follow-up questions: ${!!response.data.followUpQuestions ? 'Yes' : 'No'}`);
}

// Test 7: Budget Query
async function testBudgetQuery() {
  const response = await axios.post(`${BASE_URL}/api/chat/message`, {
    message: "What's a reasonable budget for 5 days in Hong Kong for 2 people?",
    sessionId: `${TEST_SESSION_ID}-budget`
  });
  
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  
  if (!response.data.response) {
    throw new Error('No response from AI');
  }
  
  const responseText = response.data.response.toLowerCase();
  const hasBudgetKeywords = responseText.includes('budget') || 
                           responseText.includes('cost') || 
                           responseText.includes('price') ||
                           responseText.includes('hkd') ||
                           responseText.includes('dollar');
  
  console.log(`   Response length: ${response.data.response.length} characters`);
  console.log(`   Budget-focused content: ${hasBudgetKeywords ? 'Yes' : 'No'}`);
  console.log(`   Contains pricing info: ${responseText.includes('hkd') || responseText.includes('$') ? 'Yes' : 'No'}`);
}

// Wait for server to be ready, then run tests
async function waitForServer() {
  console.log('\n⏳ Waiting for server to be ready...');
  
  for (let i = 0; i < 30; i++) {
    try {
      await axios.get(`${BASE_URL}/health`);
      console.log('✅ Server is ready!');
      return;
    } catch (error) {
      if (i === 29) {
        throw new Error('Server failed to start within 30 seconds');
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}

// Main execution
async function main() {
  try {
    await waitForServer();
    await runTests();
  } catch (error) {
    console.log(`\n💥 Test suite failed: ${error.message}`);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { runTests, waitForServer };