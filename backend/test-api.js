// Simple test script to verify your API key works
require('dotenv').config();

console.log('Testing API configuration...');
console.log('ANTHROPIC_API_KEY:', process.env.ANTHROPIC_API_KEY ? 'Set ✅' : 'Not set ❌');
console.log('ANTHROPIC_BASE_URL:', process.env.ANTHROPIC_BASE_URL || 'Using default');
console.log('AI_MODEL_ID:', process.env.AI_MODEL_ID);

const axios = require('axios');

async function testAPI() {
  try {
    const response = await axios.post(
      `${process.env.ANTHROPIC_BASE_URL}/messages`,
      {
        model: process.env.AI_MODEL_ID || 'claude-3-5-sonnet-20240620',
        max_tokens: 100,
        messages: [
          {
            role: 'user',
            content: 'Hello! Can you help me plan a 2-day Hong Kong trip?'
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01'
        }
      }
    );

    console.log('\n✅ API Test Successful!');
    console.log('Response:', response.data.content[0].text.substring(0, 200) + '...');
    console.log('Tokens used:', response.data.usage);
    
  } catch (error) {
    console.log('\n❌ API Test Failed!');
    console.log('Error:', error.response?.data || error.message);
  }
}

testAPI();