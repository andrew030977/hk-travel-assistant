# AWS Bedrock AI Setup Guide

This guide will help you set up AWS Bedrock with Claude AI for the Hong Kong Travel Assistant. Follow these steps to enable real AI-powered conversations.

## 🎯 What You'll Achieve

After completing this setup, your travel assistant will:
- Have intelligent conversations about Hong Kong travel
- Generate personalized itineraries based on user preferences
- Extract information from natural language messages
- Provide contextual recommendations and tips

## 📋 Prerequisites

- AWS Account (free tier available)
- Credit card for AWS billing (costs are very low for development)
- Basic understanding of environment variables

## 🚀 Step-by-Step Setup

### Step 1: Create AWS Account

1. **Go to AWS Console**
   - Visit https://aws.amazon.com
   - Click "Create an AWS Account"
   - Follow the registration process

2. **Verify Your Account**
   - Complete email verification
   - Add payment method (required but costs are minimal)
   - Complete phone verification

### Step 2: Enable AWS Bedrock Access

1. **Navigate to Bedrock**
   - In AWS Console, search for "Bedrock"
   - Click on "Amazon Bedrock"

2. **Request Model Access**
   - Click "Model access" in the left sidebar
   - Click "Request model access"
   - Select these models:
     - ✅ Claude 3 Haiku
     - ✅ Claude 3 Sonnet  
     - ✅ Claude 3 Opus (optional)
   - Click "Request model access"

3. **Wait for Approval**
   - This usually takes 5-30 minutes
   - You'll receive an email when approved
   - Status will show "Access granted" in the console

### Step 3: Create IAM User for the Application

1. **Navigate to IAM**
   - In AWS Console, search for "IAM"
   - Click "Identity and Access Management"

2. **Create New User**
   - Click "Users" → "Create user"
   - Username: `hk-travel-assistant-ai`
   - Select "Programmatic access"
   - Click "Next"

3. **Attach Permissions**
   - Click "Attach policies directly"
   - Search for and select: `AmazonBedrockFullAccess`
   - Click "Next" → "Create user"

4. **Save Credentials**
   - **IMPORTANT:** Copy and save these values:
     - Access Key ID
     - Secret Access Key
   - You won't be able to see the secret key again!

### Step 4: Configure Environment Variables

1. **Copy Environment Template**
   ```bash
   cd hk-travel-assistant/backend
   cp .env.example .env
   ```

2. **Edit .env File**
   ```bash
   # Open .env in your editor and update these values:
   
   # AWS Configuration
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your_access_key_here
   AWS_SECRET_ACCESS_KEY=your_secret_key_here
   
   # AI Model (recommended for development)
   AI_MODEL_ID=anthropic.claude-3-haiku-20240307-v1:0
   ```

3. **Choose Your Region**
   Bedrock is available in these regions:
   - `us-east-1` (N. Virginia) - Most models available
   - `us-west-2` (Oregon) - Good for US West Coast
   - `eu-west-1` (Ireland) - Good for Europe
   - `ap-southeast-1` (Singapore) - Good for Asia
   - `ap-northeast-1` (Tokyo) - Good for Japan/Korea

### Step 5: Test the Integration

1. **Start the Backend**
   ```bash
   cd hk-travel-assistant/backend
   npm run dev
   ```

2. **Look for Success Message**
   ```
   🚀 Hong Kong Travel Assistant API running on port 3001
   📍 Health check: http://localhost:3001/health
   🤖 AI service ready - AWS Bedrock configured
   ```

3. **Test AI Chat**
   ```bash
   curl -X POST -H "Content-Type: application/json" \
     -d '{"message":"I want to visit Hong Kong for 3 days","sessionId":"test"}' \
     http://localhost:3001/api/chat/message
   ```

4. **Expected Response**
   ```json
   {
     "response": "I'd love to help you plan your 3-day Hong Kong adventure! To create the perfect itinerary for you, could you tell me what interests you most?",
     "followUpQuestions": ["What's your budget range?", "What type of activities do you enjoy?"],
     "sessionId": "test",
     "timestamp": "2024-01-15T10:30:00Z"
   }
   ```

## 🔧 Configuration Options

### AI Model Selection

Choose based on your needs and budget:

#### Claude 3 Haiku (Recommended for Development)
```bash
AI_MODEL_ID=anthropic.claude-3-haiku-20240307-v1:0
```
- **Speed:** Very fast (< 1 second)
- **Cost:** ~$0.25 per 1M tokens
- **Best for:** Development, testing, quick responses

#### Claude 3 Sonnet (Recommended for Production)
```bash
AI_MODEL_ID=anthropic.claude-3-sonnet-20240229-v1:0
```
- **Speed:** Fast (1-3 seconds)
- **Cost:** ~$3 per 1M tokens
- **Best for:** Production, detailed itineraries

#### Claude 3 Opus (Most Capable)
```bash
AI_MODEL_ID=anthropic.claude-3-opus-20240229-v1:0
```
- **Speed:** Slower (3-10 seconds)
- **Cost:** ~$15 per 1M tokens
- **Best for:** Complex reasoning, premium features

### Cost Control Settings

```bash
# Limit requests to control costs
AI_REQUESTS_PER_MINUTE=10      # Max 10 requests per minute
AI_REQUESTS_PER_HOUR=100       # Max 100 requests per hour
AI_MAX_TOKENS=2000             # Shorter responses = lower cost

# Enable cost monitoring
AI_TRACK_TOKENS=true           # Track token usage
AI_LOG_REQUESTS=true           # Log requests for monitoring
```

### AI Behavior Tuning

```bash
# More creative responses
AI_TEMPERATURE=0.9
AI_TOP_P=0.95

# More focused responses
AI_TEMPERATURE=0.3
AI_TOP_P=0.7

# Balanced (recommended)
AI_TEMPERATURE=0.7
AI_TOP_P=0.9
```

## 💰 Cost Estimation

### Development Usage (100 messages/day)
- **Haiku:** ~$0.50/month
- **Sonnet:** ~$3/month
- **Opus:** ~$15/month

### Production Usage (1000 messages/day)
- **Haiku:** ~$5/month
- **Sonnet:** ~$30/month
- **Opus:** ~$150/month

### Cost Breakdown
- Simple chat: ~$0.001 per message
- Itinerary generation: ~$0.01 per itinerary
- Information extraction: ~$0.0005 per message

## 🛠️ Troubleshooting

### "Missing AWS credentials" Error
```bash
# Check your .env file has these set:
AWS_ACCESS_KEY_ID=your_key_here
AWS_SECRET_ACCESS_KEY=your_secret_here
AWS_REGION=us-east-1
```

### "Access denied to model" Error
1. Check Bedrock model access in AWS Console
2. Ensure your IAM user has `AmazonBedrockFullAccess`
3. Wait for model access approval (can take 30 minutes)

### "Invalid model ID" Error
1. Check the model ID is correct for your region
2. Ensure the model is available in your chosen region
3. Verify model access has been granted

### "Rate limit exceeded" Error
1. Reduce request frequency
2. Increase rate limits in .env:
   ```bash
   AI_REQUESTS_PER_MINUTE=5
   AI_REQUESTS_PER_HOUR=50
   ```

### High Costs
1. Switch to Haiku model for development:
   ```bash
   AI_MODEL_ID=anthropic.claude-3-haiku-20240307-v1:0
   ```
2. Reduce token limits:
   ```bash
   AI_MAX_TOKENS=1000
   ```
3. Enable stricter rate limiting

### Slow Responses
1. Use Haiku model for faster responses
2. Reduce `AI_MAX_TOKENS`
3. Choose a closer AWS region

## 🔒 Security Best Practices

### 1. Credential Security
- ✅ Never commit `.env` file to version control
- ✅ Use different credentials for development/production
- ✅ Rotate credentials regularly
- ✅ Use IAM roles in production environments

### 2. Access Control
- ✅ Use minimal IAM permissions (only Bedrock access)
- ✅ Enable CloudTrail for API logging
- ✅ Monitor usage for unusual patterns
- ✅ Set up billing alerts

### 3. Rate Limiting
- ✅ Implement per-user rate limits
- ✅ Monitor for abuse patterns
- ✅ Set up cost alerts
- ✅ Use circuit breakers for failures

## 📊 Monitoring and Analytics

### AWS CloudWatch Metrics
- Request count and latency
- Error rates and types
- Token usage and costs
- Model performance

### Application Metrics
```bash
# Enable detailed logging
AI_LOG_REQUESTS=true
AI_TRACK_TOKENS=true
AI_TRACK_PERFORMANCE=true
LOG_LEVEL=info
```

### Cost Monitoring
1. Set up AWS Billing Alerts
2. Monitor token usage in logs
3. Track requests per user
4. Set up cost thresholds

## 🚀 Production Deployment

### Environment-Specific Configuration

#### Development
```bash
NODE_ENV=development
AI_MODEL_ID=anthropic.claude-3-haiku-20240307-v1:0
AI_REQUESTS_PER_MINUTE=10
AI_LOG_RESPONSES=true
```

#### Production
```bash
NODE_ENV=production
AI_MODEL_ID=anthropic.claude-3-sonnet-20240229-v1:0
AI_REQUESTS_PER_MINUTE=20
AI_LOG_RESPONSES=false
```

### AWS Best Practices
1. Use IAM roles instead of access keys
2. Enable VPC endpoints for Bedrock
3. Use AWS Secrets Manager for credentials
4. Set up proper monitoring and alerting

## 🎉 Success!

If you see this message when starting your backend:
```
🤖 AI service ready - AWS Bedrock configured
```

Congratulations! Your Hong Kong Travel Assistant now has real AI capabilities powered by Claude. Users can now have intelligent conversations and receive personalized travel recommendations.

## 📚 Next Steps

1. **Test the Full Application**
   - Start both frontend and backend
   - Try different conversation types
   - Generate sample itineraries

2. **Customize AI Behavior**
   - Modify prompts in `backend/src/ai/prompts.ts`
   - Adjust model parameters
   - Add Hong Kong-specific knowledge

3. **Monitor Usage**
   - Check AWS billing dashboard
   - Monitor application logs
   - Track user engagement

4. **Scale for Production**
   - Set up proper monitoring
   - Implement user authentication
   - Add database for conversation history

Your AI-powered Hong Kong Travel Assistant is now ready to help users plan amazing trips! 🇭🇰✈️