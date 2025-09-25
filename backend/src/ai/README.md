# AI Integration - AWS Bedrock with Claude

This directory contains all the AI functionality for the Hong Kong Travel Assistant, powered by AWS Bedrock and Claude AI models.

## What is AWS Bedrock?

AWS Bedrock is Amazon's AI service that provides access to powerful language models like Claude. Think of it as a way to rent access to very smart AI without having to build or train the AI yourself.

**For beginners:** Imagine you want to hire a very smart assistant who knows everything about travel and can speak multiple languages. Instead of hiring and training someone, you can "rent" this assistant from Amazon for a few cents per conversation.

## Files Overview

### 1. `bedrock.ts` - Main AI Service
**What it does:** Handles all communication with AWS Bedrock and Claude AI.

**Key functions:**
- `sendMessage()` - Send any message to Claude and get a response
- `generateItinerary()` - Ask Claude to create detailed travel plans
- `chatResponse()` - Have general conversations about Hong Kong
- `extractUserInfo()` - Understand what users want from their messages

**For beginners:** This is like a translator that takes your questions, sends them to Claude (the AI), and brings back the answers in a format your app can understand.

### 2. `prompts.ts` - AI Instructions
**What it does:** Contains all the instructions we give to Claude about how to behave.

**Key components:**
- System prompts that tell Claude it's a Hong Kong travel expert
- Templates for different types of conversations
- Examples of good responses

**For beginners:** Think of this as Claude's job description and training manual. The better our instructions, the better Claude's responses will be.

### 3. `types.ts` - Data Structures
**What it does:** Defines all the data types used for AI interactions.

**Key types:**
- `AIRequest` - What we send to Claude
- `AIResponse` - What Claude sends back
- `ConversationContext` - Information about the conversation
- `ExtractedUserInfo` - What we've learned about the user

**For beginners:** These are like forms that define exactly what information we need to send to Claude and what we expect to get back.

### 4. `config.ts` - Settings and Configuration
**What it does:** Manages all the settings for the AI service.

**Key features:**
- AWS credentials and connection settings
- AI model parameters (creativity, response length, etc.)
- Rate limiting to control costs
- Environment-specific configurations

**For beginners:** This is like the settings panel for the AI. It controls how the AI behaves, how much it costs, and how it connects to AWS.

## How It Works

### 1. User Sends Message
```
User: "I want to visit Hong Kong for 3 days"
```

### 2. Information Extraction
```typescript
// AI analyzes the message and extracts:
{
  duration: 3,
  travelPurpose: "sightseeing",
  groupSize: 1
}
```

### 3. Context Building
```typescript
// We build context for Claude:
{
  sessionId: "user-123",
  messageHistory: [...previous messages],
  extractedInfo: {...what we know about user}
}
```

### 4. Prompt Creation
```typescript
// We create instructions for Claude:
systemPrompt: "You are a Hong Kong travel expert..."
userPrompt: "Create a 3-day itinerary for sightseeing..."
```

### 5. AI Processing
```typescript
// Send to AWS Bedrock:
const response = await bedrock.invokeModel({
  modelId: "claude-3-sonnet",
  body: JSON.stringify({
    messages: [{ role: "user", content: userPrompt }],
    system: systemPrompt,
    max_tokens: 4000
  })
});
```

### 6. Response Processing
```typescript
// Parse Claude's response:
{
  content: "Here's a perfect 3-day Hong Kong itinerary...",
  itinerary: {...detailed travel plan},
  confidence: 0.9,
  tokensUsed: 1250
}
```

## Setup Instructions

### 1. AWS Account Setup

1. **Create AWS Account**
   - Go to https://aws.amazon.com
   - Sign up for a new account
   - You'll need a credit card, but costs are very low for development

2. **Enable Bedrock Access**
   - Go to AWS Console → Bedrock
   - Request access to Claude models
   - This may take a few hours to approve

3. **Create IAM User**
   - Go to AWS Console → IAM
   - Create a new user for the application
   - Attach the `AmazonBedrockFullAccess` policy
   - Generate access keys

### 2. Environment Configuration

1. **Copy Environment File**
   ```bash
   cp backend/.env.example backend/.env
   ```

2. **Fill in AWS Credentials**
   ```bash
   # In backend/.env
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your_access_key_here
   AWS_SECRET_ACCESS_KEY=your_secret_key_here
   ```

3. **Choose AI Model**
   ```bash
   # Recommended for development (fast and cheap)
   AI_MODEL_ID=anthropic.claude-3-haiku-20240307-v1:0
   
   # Recommended for production (balanced)
   AI_MODEL_ID=anthropic.claude-3-sonnet-20240229-v1:0
   
   # Most capable (expensive)
   AI_MODEL_ID=anthropic.claude-3-opus-20240229-v1:0
   ```

### 3. Testing the Integration

1. **Start the Backend**
   ```bash
   cd backend
   npm run dev
   ```

2. **Test AI Endpoint**
   ```bash
   curl -X POST -H "Content-Type: application/json" \
     -d '{"message":"I want to visit Hong Kong","sessionId":"test"}' \
     http://localhost:3001/api/chat/message
   ```

3. **Expected Response**
   ```json
   {
     "response": "I'd love to help you plan your Hong Kong trip! How many days are you planning to visit?",
     "followUpQuestions": ["How many days will you be staying?", "What interests you most?"],
     "sessionId": "test",
     "timestamp": "2024-01-15T10:30:00Z"
   }
   ```

## AI Models Comparison

### Claude 3 Haiku (Fast & Cheap)
- **Best for:** Development, testing, simple conversations
- **Speed:** Very fast (< 1 second)
- **Cost:** ~$0.25 per 1M input tokens
- **Use case:** Quick responses, information extraction

### Claude 3 Sonnet (Balanced) ⭐ Recommended
- **Best for:** Production, detailed itineraries, complex conversations
- **Speed:** Fast (1-3 seconds)
- **Cost:** ~$3 per 1M input tokens
- **Use case:** Main chat interface, itinerary generation

### Claude 3 Opus (Most Capable)
- **Best for:** Complex reasoning, very detailed planning
- **Speed:** Slower (3-10 seconds)
- **Cost:** ~$15 per 1M input tokens
- **Use case:** Premium features, complex multi-day planning

## Cost Management

### Typical Usage Costs
- **Simple chat message:** ~$0.001 (0.1 cents)
- **Itinerary generation:** ~$0.01 (1 cent)
- **100 conversations/day:** ~$1-5/month

### Cost Control Features
- **Rate limiting:** Prevents excessive usage
- **Token limits:** Controls response length
- **Model selection:** Choose cheaper models for development
- **Usage monitoring:** Track costs in real-time

### Rate Limits (Default)
```typescript
{
  requestsPerMinute: 20,    // Max 20 AI requests per minute
  requestsPerHour: 1000,    // Max 1000 requests per hour
  tokensPerMinute: 40000,   // Max 40k tokens per minute
  maxConcurrentRequests: 5  // Max 5 simultaneous requests
}
```

## Error Handling

### Common Errors and Solutions

#### 1. "Missing AWS credentials"
**Cause:** Environment variables not set
**Solution:** Check `.env` file has correct AWS credentials

#### 2. "Access denied to model"
**Cause:** Bedrock access not enabled for your AWS account
**Solution:** Request model access in AWS Bedrock console

#### 3. "Rate limit exceeded"
**Cause:** Too many requests too quickly
**Solution:** Reduce request frequency or increase rate limits

#### 4. "Invalid model ID"
**Cause:** Model name is incorrect or not available in your region
**Solution:** Check available models in your AWS region

### Error Response Format
```typescript
{
  code: 'RATE_LIMIT',
  message: 'Too many requests. Please try again later.',
  retryable: true,
  retryAfter: 60,
  details: {
    requestId: 'req-123',
    timestamp: '2024-01-15T10:30:00Z'
  }
}
```

## Monitoring and Debugging

### Logging
The AI service logs all important events:
- Request/response details
- Token usage and costs
- Performance metrics
- Error information

### Monitoring Metrics
- **Response time:** How long AI takes to respond
- **Token usage:** Cost tracking
- **Success rate:** Percentage of successful requests
- **Error types:** What kinds of errors occur

### Debug Mode
Enable detailed logging in development:
```bash
# In .env
AI_LOG_REQUESTS=true
AI_LOG_RESPONSES=true
LOG_LEVEL=debug
```

## Customization

### Adjusting AI Behavior

#### Make AI More Creative
```bash
AI_TEMPERATURE=0.9  # Higher = more creative
AI_TOP_P=0.95      # Higher = more diverse
```

#### Make AI More Focused
```bash
AI_TEMPERATURE=0.3  # Lower = more focused
AI_TOP_P=0.7       # Lower = more consistent
```

#### Longer/Shorter Responses
```bash
AI_MAX_TOKENS=8000  # Longer responses
AI_MAX_TOKENS=1000  # Shorter responses
```

### Custom Prompts
You can modify prompts in `prompts.ts`:
- Add Hong Kong-specific knowledge
- Change the AI's personality
- Add new conversation types
- Include seasonal information

### Model Selection by Use Case
```typescript
// In your code:
const config = {
  // For quick info extraction
  modelId: AI_MODELS.HAIKU,
  
  // For detailed itineraries
  modelId: AI_MODELS.SONNET,
  
  // For complex multi-city planning
  modelId: AI_MODELS.OPUS
};
```

## Security Best Practices

### 1. Credential Management
- Never commit AWS credentials to version control
- Use environment variables for all secrets
- Rotate credentials regularly
- Use IAM roles in production

### 2. Input Validation
- Validate all user inputs before sending to AI
- Limit message length to prevent abuse
- Sanitize responses before displaying to users

### 3. Rate Limiting
- Implement per-user rate limits
- Monitor for unusual usage patterns
- Set up alerts for high costs

### 4. Data Privacy
- Don't log sensitive user information
- Implement data retention policies
- Consider user consent for AI processing

## Troubleshooting

### AI Responses Are Poor Quality
1. Check your prompts in `prompts.ts`
2. Increase `AI_TEMPERATURE` for more creativity
3. Try a more capable model (Sonnet or Opus)
4. Add more context to conversations

### High Costs
1. Use Haiku model for development
2. Reduce `AI_MAX_TOKENS`
3. Implement stricter rate limits
4. Cache common responses

### Slow Responses
1. Use Haiku model for faster responses
2. Reduce `AI_MAX_TOKENS`
3. Optimize prompts to be shorter
4. Check AWS region latency

### Connection Issues
1. Verify AWS credentials
2. Check internet connectivity
3. Confirm AWS region supports Bedrock
4. Check AWS service status

The AI integration is now ready to provide intelligent, personalized Hong Kong travel assistance powered by Claude's advanced language understanding!