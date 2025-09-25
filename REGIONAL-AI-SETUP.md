# Regional AI Setup Guide - Alternative Models

Since Claude models are not available in your region, here's how to set up the Hong Kong Travel Assistant with alternative AI models that work globally.

## 🌍 Available AI Models by Region

### ✅ **Amazon Titan Models** (Recommended - Available Globally)
- **Titan Text Express:** `amazon.titan-text-express-v1`
- **Titan Text Lite:** `amazon.titan-text-lite-v1`
- **Best for:** Travel planning, conversational AI, cost-effective

### ✅ **AI21 Labs Jurassic Models** (Available in Most Regions)
- **Jurassic-2 Ultra:** `ai21.j2-ultra-v1`
- **Jurassic-2 Mid:** `ai21.j2-mid-v1`
- **Best for:** High-quality text generation, multilingual support

### ✅ **Cohere Command Models** (Wide Regional Support)
- **Command:** `cohere.command-text-v14`
- **Command Light:** `cohere.command-light-text-v14`
- **Best for:** Conversational AI, travel recommendations

### ✅ **Meta Llama Models** (Open Source, Widely Available)
- **Llama 2 70B:** `meta.llama2-70b-chat-v1`
- **Llama 2 13B:** `meta.llama2-13b-chat-v1`
- **Best for:** Advanced reasoning, open-source alternative

## 🚀 Quick Setup Instructions

### Step 1: Request Model Access in AWS Bedrock

1. **Go to AWS Bedrock Console**
   - Navigate to Amazon Bedrock in your AWS Console
   - Click "Model access" in the left sidebar

2. **Request Access to Alternative Models**
   - ✅ **Amazon Titan Text Express** (Recommended)
   - ✅ **Amazon Titan Text Lite**
   - ✅ **AI21 Jurassic-2 Ultra**
   - ✅ **Cohere Command**
   - ✅ **Meta Llama 2 70B Chat**

3. **Submit Request**
   - These models typically get instant approval
   - No additional use case details required

### Step 2: Configure Your Environment

1. **Update your `.env` file:**
   ```bash
   # AWS Configuration (same as before)
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your_access_key_here
   AWS_SECRET_ACCESS_KEY=your_secret_key_here
   
   # Use Amazon Titan (recommended alternative)
   AI_MODEL_ID=amazon.titan-text-express-v1
   
   # Or try other models:
   # AI_MODEL_ID=ai21.j2-ultra-v1
   # AI_MODEL_ID=cohere.command-text-v14
   # AI_MODEL_ID=meta.llama2-70b-chat-v1
   ```

### Step 3: Test the Integration

1. **Start the backend:**
   ```bash
   cd backend && npm run dev
   ```

2. **Look for success message:**
   ```
   🚀 Hong Kong Travel Assistant API running on port 3001
   🤖 AI service ready - AWS Bedrock configured
   ```

3. **Test with curl:**
   ```bash
   curl -X POST -H "Content-Type: application/json" \
     -d '{"message":"I want a 3-day Hong Kong food tour","sessionId":"test"}' \
     http://localhost:3001/api/chat/message
   ```

## 📊 Model Comparison

### Amazon Titan Text Express ⭐ **Recommended**
- **Availability:** Global (most AWS regions)
- **Speed:** Fast (1-2 seconds)
- **Cost:** ~$1.30 per 1M tokens
- **Quality:** Excellent for travel planning
- **Languages:** Strong English, good multilingual

### AI21 Jurassic-2 Ultra
- **Availability:** Most regions
- **Speed:** Fast (1-3 seconds)
- **Cost:** ~$15 per 1M tokens
- **Quality:** Very high quality responses
- **Languages:** Excellent multilingual support

### Cohere Command
- **Availability:** Wide regional support
- **Speed:** Very fast (< 1 second)
- **Cost:** ~$15 per 1M tokens
- **Quality:** Excellent for conversations
- **Languages:** Strong English focus

### Meta Llama 2 70B
- **Availability:** Most regions
- **Speed:** Moderate (2-5 seconds)
- **Cost:** ~$2.65 per 1M tokens
- **Quality:** Very capable reasoning
- **Languages:** Good multilingual

## 💰 Cost Comparison (Per 1M Tokens)

| Model | Input Cost | Output Cost | Best For |
|-------|------------|-------------|----------|
| Titan Express | $0.50 | $1.30 | **Recommended - Balanced** |
| Titan Lite | $0.30 | $0.40 | Budget-friendly |
| AI21 Ultra | $15.00 | $15.00 | High quality |
| Cohere Command | $15.00 | $15.00 | Conversations |
| Llama 2 70B | $2.65 | $2.65 | Open source |

## 🎯 Recommended Configuration

### For Development:
```bash
AI_MODEL_ID=amazon.titan-text-lite-v1
AI_MAX_TOKENS=2000
AI_TEMPERATURE=0.5
```

### For Production:
```bash
AI_MODEL_ID=amazon.titan-text-express-v1
AI_MAX_TOKENS=4000
AI_TEMPERATURE=0.7
```

## 🔧 Model-Specific Tips

### Amazon Titan Models
- Work great with the existing Hong Kong prompts
- Good balance of cost and quality
- Reliable and fast responses
- Best overall choice for travel planning

### AI21 Jurassic Models
- Excellent for detailed itineraries
- Strong reasoning capabilities
- Higher cost but premium quality
- Good for complex travel planning

### Cohere Command Models
- Very fast responses
- Great for chat interactions
- Excellent instruction following
- Good for real-time conversations

### Meta Llama Models
- Open source alternative
- Strong reasoning abilities
- Good cost-performance ratio
- Excellent for detailed planning

## 🧪 Testing Different Models

You can easily switch between models by changing the `AI_MODEL_ID` in your `.env` file:

```bash
# Test Amazon Titan
AI_MODEL_ID=amazon.titan-text-express-v1

# Test AI21
AI_MODEL_ID=ai21.j2-ultra-v1

# Test Cohere
AI_MODEL_ID=cohere.command-text-v14

# Test Llama
AI_MODEL_ID=meta.llama2-70b-chat-v1
```

Restart your backend after each change to test different models.

## 🎉 Expected Results

With any of these models, your Hong Kong Travel Assistant will:

✅ **Generate intelligent responses** about Hong Kong travel  
✅ **Create personalized itineraries** based on user preferences  
✅ **Extract information** from natural language messages  
✅ **Provide contextual recommendations** for attractions, food, transport  
✅ **Maintain conversation context** for better interactions  

## 🆘 Troubleshooting

### "Model not found" Error
- Ensure you've requested access to the model in AWS Bedrock
- Check that the model ID is correct for your region
- Verify the model is available in your chosen AWS region

### Poor Response Quality
- Try Amazon Titan Text Express for best balance
- Increase `AI_MAX_TOKENS` for longer responses
- Adjust `AI_TEMPERATURE` (0.7-0.9 for more creative responses)

### High Costs
- Use Titan Lite for development
- Reduce `AI_MAX_TOKENS` to limit response length
- Implement stricter rate limiting

## 🏆 Success!

Once you see this message when starting your backend:
```
🤖 AI service ready - AWS Bedrock configured
```

Your Hong Kong Travel Assistant is ready with intelligent AI capabilities, even without Claude models! The alternative models provide excellent travel planning assistance and natural conversation abilities.

**Your AI-powered Hong Kong Travel Assistant is now ready to help users plan amazing trips! 🇭🇰🤖✈️**