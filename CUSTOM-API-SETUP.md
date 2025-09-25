# Custom API Endpoint Setup Guide

This guide helps you configure the Hong Kong Travel Assistant to use a custom Claude API endpoint instead of the default Anthropic API.

## 🎯 **When to Use Custom API Endpoints**

### ✅ **Common Use Cases:**
- **Regional Proxy Services** - Access Claude through regional proxy providers
- **Corporate Proxies** - Use your company's API gateway or proxy
- **Cost Optimization** - Use providers with better pricing in your region
- **Enhanced Performance** - Use endpoints closer to your location
- **Compliance Requirements** - Use endpoints that meet your data residency needs

## 🚀 **Quick Setup**

### Step 1: Get Your Custom API Details

You'll need two things from your API provider:
1. **API Key** - Your authentication key
2. **Base URL** - The custom endpoint URL (e.g., `https://your-provider.com/v1`)

### Step 2: Configure Environment Variables

1. **Edit your `.env` file:**
   ```bash
   cd hk-travel-assistant/backend
   
   # Add your custom API configuration
   ANTHROPIC_API_KEY=your_api_key_here
   ANTHROPIC_BASE_URL=https://your-custom-api-host.com/v1
   AI_SERVICE=anthropic
   AI_MODEL_ID=claude-3-5-sonnet-20241022
   ```

2. **Important Notes:**
   - The `ANTHROPIC_BASE_URL` should end with `/v1` (or whatever path your provider uses)
   - Keep the same model IDs as standard Anthropic API
   - The API key format depends on your provider

### Step 3: Test the Configuration

1. **Start the backend:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Look for success messages:**
   ```
   🚀 Hong Kong Travel Assistant API running on port 3001
   🤖 Using Anthropic API for AI services
   Anthropic Claude service initialized {
     modelId: 'claude-3-5-sonnet-20241022',
     baseURL: 'https://your-custom-api-host.com/v1',
     hasApiKey: true
   }
   ✅ AI service ready and tested successfully
   ```

3. **Test with a simple request:**
   ```bash
   curl -X POST -H "Content-Type: application/json" \
     -d '{"message":"Hello, can you help me plan a trip to Hong Kong?","sessionId":"test"}' \
     http://localhost:3001/api/chat/message
   ```

## 🔧 **Common Custom API Providers**

### Regional Claude Providers
Many regions have local providers that offer Claude API access:

```bash
# Example configurations for different providers

# Provider A (example)
ANTHROPIC_API_KEY=your_provider_a_key
ANTHROPIC_BASE_URL=https://api.provider-a.com/v1

# Provider B (example)  
ANTHROPIC_API_KEY=your_provider_b_key
ANTHROPIC_BASE_URL=https://claude.provider-b.com/api/v1

# Corporate Proxy (example)
ANTHROPIC_API_KEY=your_internal_key
ANTHROPIC_BASE_URL=https://internal-ai-gateway.company.com/anthropic/v1
```

## 🛠️ **Advanced Configuration**

### Custom Headers (if needed)
If your provider requires additional headers, you can modify the `anthropic.ts` file:

```typescript
// In hk-travel-assistant/backend/src/ai/anthropic.ts
// Add custom headers in the constructor:

const clientConfig: any = {
  apiKey: process.env.ANTHROPIC_API_KEY || '',
  defaultHeaders: {
    'X-Custom-Header': process.env.CUSTOM_HEADER_VALUE,
    'X-Region': process.env.API_REGION,
  }
};
```

### Timeout Configuration
Adjust timeouts for your provider:

```bash
# Add to your .env file
AI_REQUEST_TIMEOUT=30000  # 30 seconds
AI_MAX_RETRIES=3
```

## 🔍 **Troubleshooting**

### Common Issues

1. **"Invalid response format" Error**
   - Your provider might return responses in a different format
   - Check if the provider is fully compatible with Anthropic's API

2. **Authentication Errors**
   - Verify your API key is correct
   - Check if your provider uses a different authentication method

3. **Model Not Found**
   - Some providers might use different model names
   - Try: `claude-3-sonnet-20240229` or `claude-3-haiku-20240307`

4. **Connection Timeouts**
   - Your provider might be slower than Anthropic's API
   - Increase timeout values in your configuration

### Debug Mode
Enable detailed logging to troubleshoot issues:

```bash
# Add to your .env file
LOG_LEVEL=debug
AI_LOG_REQUESTS=true
AI_LOG_RESPONSES=true
```

### Test Connection
Use the built-in connection test:

```bash
# The server automatically tests the connection on startup
# Look for these log messages:
# ✅ AI service ready and tested successfully
# OR
# ❌ AI service connection test failed
```

## 📊 **Performance Considerations**

### Latency
- Custom endpoints might have different latency characteristics
- Test response times and adjust timeouts accordingly

### Rate Limits
- Different providers have different rate limits
- Adjust the rate limiting configuration:

```bash
AI_REQUESTS_PER_MINUTE=10    # Lower if your provider has strict limits
AI_REQUESTS_PER_HOUR=500     # Adjust based on your provider's limits
```

### Cost Monitoring
- Track token usage to monitor costs:

```bash
AI_TRACK_TOKENS=true
AI_LOG_REQUESTS=true
```

## 🔒 **Security Best Practices**

1. **API Key Security**
   - Never commit API keys to version control
   - Use environment variables or secure key management
   - Rotate keys regularly

2. **Network Security**
   - Ensure your custom endpoint uses HTTPS
   - Verify SSL certificates
   - Consider using VPN for sensitive deployments

3. **Data Privacy**
   - Understand your provider's data handling policies
   - Ensure compliance with your privacy requirements
   - Consider data residency requirements

## 📞 **Support**

If you encounter issues with custom API endpoints:

1. **Check Provider Documentation** - Ensure API compatibility
2. **Test with curl** - Verify the endpoint works outside the app
3. **Enable Debug Logging** - Get detailed error information
4. **Check Network Connectivity** - Ensure the endpoint is reachable

## 🎉 **Success!**

Once configured correctly, your Hong Kong Travel Assistant will use your custom API endpoint seamlessly. The app will work exactly the same way, but with your preferred API provider!

---

**Need help?** Check the main setup guides:
- [ANTHROPIC-SETUP.md](./ANTHROPIC-SETUP.md) - Standard Anthropic API setup
- [REGIONAL-AI-SETUP.md](./REGIONAL-AI-SETUP.md) - Regional alternatives