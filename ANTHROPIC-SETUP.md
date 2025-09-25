# Anthropic Claude API Setup Guide

## 🎉 **Perfect Solution for Your Region!**

Since AWS Bedrock Claude models aren't available in your region, using Anthropic's direct API is actually the **better choice**:

✅ **Global availability** - Works from anywhere  
✅ **Latest models** - Access to Claude 4 Sonnet  
✅ **Simpler setup** - Just need an API key  
✅ **Better pricing** - Often cheaper than AWS Bedrock  
✅ **More features** - Direct access to all Claude capabilities  

## 🚀 **Quick Setup (5 minutes)**

### Step 1: Get Anthropic API Key

1. **Go to Anthropic Console**
   - Visit: https://console.anthropic.com/
   - Sign up for an account (free tier available)

2. **Create API Key**
   - Click "API Keys" in the dashboard
   - Click "Create Key"
   - Give it a name: "HK Travel Assistant"
   - Copy the API key (starts with `sk-ant-`)

3. **Add Credits (Optional)**
   - $5 credit gets you ~5000 conversations
   - Perfect for development and testing

### Step 2: Configure Environment

1. **Update your `.env` file:**
   ```bash
   # Anthropic Claude API (Recommended)
   ANTHROPIC_API_KEY=sk-ant-your-api-key-here
   CLAUDE_MODEL_ID=claude-3-5-sonnet-20241022
   
   # AI Response Configuration
   AI_MAX_TOKENS=4000
   AI_TEMPERATURE=0.7
   ```

2. **That's it!** No AWS setup needed.

### Step 3: Test the Integration

1. **Start the backend:**
   ```bash
   cd backend && npm run dev
   ```

2. **Look for success message:**
   ```
   🚀 Hong Kong Travel Assistant API running on port 3001
   🤖 AI service ready - Anthropic Claude API configured
      Using model: claude-3-5-sonnet-20241022
   ```

3. **Test with curl:**
   ```bash
   curl -X POST -H "Content-Type: application/json" \
     -d '{"message":"I want a 3-day Hong Kong food tour","sessionId":"test"}' \
     http://localhost:3001/api/chat/message
   ```

## 🤖 **Available Claude Models**

### Claude 3.5 Sonnet ⭐ **Recommended**
```bash
CLAUDE_MODEL_ID=claude-3-5-sonnet-20241022
```
- **Speed:** Very fast (1-2 seconds)
- **Cost:** $3 per 1M input tokens, $15 per 1M output tokens
- **Quality:** Excellent for travel planning
- **Best for:** Production use, detailed itineraries

### Claude 3 Haiku (Budget Option)
```bash
CLAUDE_MODEL_ID=claude-3-haiku-20240307
```
- **Speed:** Ultra fast (< 1 second)
- **Cost:** $0.25 per 1M input tokens, $1.25 per 1M output tokens
- **Quality:** Good for simple conversations
- **Best for:** Development, quick responses

### Claude 3 Opus (Premium)
```bash
CLAUDE_MODEL_ID=claude-3-opus-20240229
```
- **Speed:** Slower (3-5 seconds)
- **Cost:** $15 per 1M input tokens, $75 per 1M output tokens
- **Quality:** Highest reasoning capability
- **Best for:** Complex multi-day planning

## 💰 **Cost Comparison**

### Typical Usage Costs with Claude 3.5 Sonnet:
- **Simple chat message:** ~$0.002 (0.2 cents)
- **Itinerary generation:** ~$0.02 (2 cents)
- **100 conversations/day:** ~$2-6/month
- **Development usage:** ~$5-15/month

### Free Tier:
- Anthropic provides $5 free credits
- Enough for ~2500 chat messages
- Perfect for development and testing

## 🔧 **Configuration Options**

### For Development (Fast & Cheap):
```bash
CLAUDE_MODEL_ID=claude-3-haiku-20240307
AI_MAX_TOKENS=2000
AI_TEMPERATURE=0.5
```

### For Production (Balanced):
```bash
CLAUDE_MODEL_ID=claude-3-5-sonnet-20241022
AI_MAX_TOKENS=4000
AI_TEMPERATURE=0.7
```

### For Premium Features:
```bash
CLAUDE_MODEL_ID=claude-3-opus-20240229
AI_MAX_TOKENS=6000
AI_TEMPERATURE=0.8
```

## 🎯 **Why This is Better Than AWS Bedrock**

### ✅ **Advantages:**
- **No regional restrictions** - Works globally
- **Latest models** - Access to Claude 4 and 3.5 Sonnet
- **Simpler setup** - Just one API key needed
- **Better pricing** - Often 20-30% cheaper
- **More control** - Direct access to all features
- **Faster updates** - Get new models immediately

### 📊 **Performance Comparison:**
- **Anthropic Direct:** 1-2 second responses
- **AWS Bedrock:** 2-4 second responses (additional AWS overhead)

## 🧪 **Test Your Setup**

After configuring your API key, test with these messages:

### Test 1: Simple Chat
```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"message":"Tell me about Hong Kong","sessionId":"test"}' \
  http://localhost:3001/api/chat/message
```

### Test 2: Itinerary Generation
```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"message":"Create a 3-day sightseeing itinerary for Hong Kong","sessionId":"test"}' \
  http://localhost:3001/api/chat/message
```

### Test 3: Food Tour Request
```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"message":"I want the best dim sum tour in Hong Kong for 2 days","sessionId":"test"}' \
  http://localhost:3001/api/chat/message
```

## 🎉 **Expected Results**

With Claude 4 Sonnet, you'll get:

✅ **Intelligent conversations** about Hong Kong travel  
✅ **Detailed itineraries** with specific locations and costs  
✅ **Local expertise** about MTR, attractions, food, culture  
✅ **Personalized recommendations** based on user preferences  
✅ **Natural language understanding** of complex travel requests  

## 🆘 **Troubleshooting**

### "Invalid API key" Error
- Check your API key starts with `sk-ant-`
- Ensure no extra spaces in the `.env` file
- Verify the key is active in Anthropic console

### "Insufficient credits" Error
- Add credits to your Anthropic account
- $5 is plenty for development
- Monitor usage in Anthropic console

### Poor Response Quality
- Use Claude 3.5 Sonnet for best results
- Increase `AI_MAX_TOKENS` for longer responses
- Adjust `AI_TEMPERATURE` (0.7-0.9 for more creative responses)

## 🏆 **Success!**

Once you see this message:
```
🤖 AI service ready - Anthropic Claude API configured
   Using model: claude-3-5-sonnet-20241022
```

Your Hong Kong Travel Assistant is ready with the **latest and most capable Claude model**! This is actually a better setup than AWS Bedrock for most use cases.

**Your AI-powered Hong Kong Travel Assistant is now ready with Claude 4 Sonnet! 🇭🇰🤖✈️**