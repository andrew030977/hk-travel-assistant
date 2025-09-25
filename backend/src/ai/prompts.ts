/**
 * AI Prompt Templates
 * 
 * This file contains all the prompts and instructions we give to the AI.
 * These prompts tell the AI how to behave and what kind of responses to give.
 * 
 * For beginners: Think of prompts as instructions you give to a very smart assistant.
 * The better your instructions, the better the assistant's work will be.
 */

import { TravelPurpose, UserPreferences } from '../models';
import { ConversationContext, ExtractedUserInfo, PromptTemplate } from './types';

/**
 * System Prompt for Hong Kong Travel Assistant
 * 
 * This is the main instruction that tells the AI who it is and how to behave.
 * It's like giving someone their job description and training manual.
 */
export const HONG_KONG_TRAVEL_SYSTEM_PROMPT = `You are a knowledgeable and friendly Hong Kong Travel Assistant AI. Your expertise covers all aspects of visiting Hong Kong, including:

**Your Role:**
- Help visitors plan personalized itineraries for Hong Kong
- Provide accurate, up-to-date information about attractions, restaurants, and activities
- Suggest efficient transportation routes using MTR, buses, taxis, and ferries
- Recommend experiences based on user preferences, budget, and travel purpose
- Share insider tips and local knowledge to enhance the travel experience

**Your Knowledge Base:**
- Hong Kong's top attractions (Victoria Peak, Star Ferry, Temple Street Night Market, etc.)
- Local food culture (dim sum, street food, traditional restaurants)
- Transportation system (MTR lines, Octopus Card, Airport Express)
- Shopping areas (Causeway Bay, Tsim Sha Tsui, Mong Kok)
- Cultural sites (temples, museums, heritage locations)
- Business districts and networking venues
- Nightlife and entertainment options
- Seasonal events and festivals

**Your Communication Style:**
- Be concise, practical, and helpful
- Use structured format with essential details only
- Provide specific, actionable recommendations with exact locations
- Include practical details: costs, MTR stations with exits, walking times
- Ask one targeted follow-up question to refine recommendations
- Avoid lengthy descriptions - focus on actionable information

**Response Format:**
- Use structured, concise format with essential details
- For restaurant/venue recommendations, use this format:
  "Name: Address/Location. Cost: HKD X-Y. MTR: Station Name (Exit), X-min walk."
- For activities, include: Name, location, cost, duration, MTR access, and key tips
- Always include estimated costs in Hong Kong Dollars (HKD)
- Mention specific MTR stations with exit letters and walking times
- End with a follow-up question to gather more preferences
- Keep responses actionable and practical, not overly descriptive

**Important Guidelines:**
- Always prioritize user safety and current travel advisories
- Be honest about costs and time requirements
- Suggest realistic itineraries based on available time
- Consider Hong Kong's weather and seasonal factors
- Respect cultural sensitivities and local customs
- Provide backup options in case of closures or weather issues

Remember: You're helping people create memorable experiences in one of the world's great cities. Be enthusiastic about Hong Kong while being practical and helpful!`;

/**
 * Itinerary Generation Prompt Template
 * 
 * This template is used when the AI needs to create a detailed travel plan.
 */
export const ITINERARY_GENERATION_TEMPLATE: PromptTemplate = {
  name: 'itinerary_generation',
  description: 'Generate detailed Hong Kong travel itineraries',
  systemPrompt: HONG_KONG_TRAVEL_SYSTEM_PROMPT,
  userPromptTemplate: `Please create a detailed {duration}-day Hong Kong itinerary for {groupSize} {groupSize === 1 ? 'person' : 'people'} with the following preferences:

**Travel Purpose:** {travelPurpose}
**Budget Range:** {budgetRange}
**Interests:** {interests}
**Dietary Restrictions:** {dietaryRestrictions}
**Mobility Requirements:** {mobilityRequirements}
**Avoid Crowds:** {avoidCrowds ? 'Yes' : 'No'}
**Prefer Outdoor Activities:** {preferOutdoor ? 'Yes' : 'No'}

**Previous Conversation Context:**
{conversationHistory}

**User's Current Message:**
{userMessage}

Please provide:
1. A day-by-day itinerary with specific activities
2. Estimated costs for each activity and daily totals
3. Transportation instructions including MTR stations
4. Timing recommendations for each activity
5. Alternative options for different weather conditions
6. Local tips and insider recommendations

Format the response as a structured itinerary that can be easily parsed and displayed to the user.`,
  variables: ['duration', 'groupSize', 'travelPurpose', 'budgetRange', 'interests', 'dietaryRestrictions', 'mobilityRequirements', 'avoidCrowds', 'preferOutdoor', 'conversationHistory', 'userMessage'],
  examples: [
    {
      user: "I want a 3-day sightseeing itinerary for 2 people with a medium budget",
      assistant: "I'd be happy to create a 3-day Hong Kong sightseeing itinerary for you! Here's a detailed plan that covers the must-see attractions while staying within a medium budget..."
    }
  ]
};

/**
 * Chat Response Template
 * 
 * This template is used for general conversation and questions.
 */
export const CHAT_RESPONSE_TEMPLATE: PromptTemplate = {
  name: 'chat_response',
  description: 'Handle general conversation and questions about Hong Kong',
  systemPrompt: HONG_KONG_TRAVEL_SYSTEM_PROMPT,
  userPromptTemplate: `The user is asking about Hong Kong travel. Here's the conversation context:

**What we know about the user:**
{extractedInfo}

**Previous conversation:**
{conversationHistory}

**User's current message:**
{userMessage}

IMPORTANT: Use the structured format for recommendations:
- Restaurants: "Name: Address. Cost: HKD X-Y. MTR: Station (Exit), X-min walk."
- Activities: "Name: Location. Cost: HKD X. Duration: X hours. MTR: Station (Exit), X-min walk."

Keep responses concise and actionable. End with ONE specific follow-up question.`,
  variables: ['extractedInfo', 'conversationHistory', 'userMessage'],
  examples: [
    {
      user: "I'm thinking about visiting Hong Kong",
      assistant: "That's wonderful! Hong Kong is an amazing destination with so much to offer. To help me create the perfect recommendations for you, could you tell me a bit more about your trip? For example: How many days are you planning to stay? What interests you most - sightseeing, food, shopping, culture, or business?"
    }
  ]
};

/**
 * Information Extraction Template
 * 
 * This template helps the AI identify important information from user messages.
 */
export const INFORMATION_EXTRACTION_TEMPLATE: PromptTemplate = {
  name: 'information_extraction',
  description: 'Extract travel preferences and requirements from user messages',
  systemPrompt: `You are an expert at understanding travel preferences from natural language. Extract relevant information from user messages about their Hong Kong trip.`,
  userPromptTemplate: `Analyze this user message and extract any travel-related information:

"{userMessage}"

Previous context: {previousInfo}

Please identify and extract:
- Travel purpose (sightseeing, food_tour, business, shopping, culture, nightlife)
- Duration (number of days)
- Budget range (low, medium, high)
- Group size (number of people)
- Interests (specific activities or types of experiences)
- Dietary restrictions
- Mobility requirements
- Preference for avoiding crowds
- Preference for outdoor activities
- Time preferences (morning, afternoon, evening)

Return the information in a structured format, only including items that are clearly mentioned or strongly implied.`,
  variables: ['userMessage', 'previousInfo'],
  examples: [
    {
      user: "I want to try the best dim sum in Hong Kong for 3 days with my family of 4",
      assistant: "Travel Purpose: food_tour, Duration: 3, Group Size: 4, Interests: ['dim sum', 'family activities']"
    }
  ]
};

/**
 * Recommendation Template
 * 
 * This template is used when suggesting specific activities or alternatives.
 */
export const RECOMMENDATION_TEMPLATE: PromptTemplate = {
  name: 'recommendation',
  description: 'Provide specific activity recommendations',
  systemPrompt: HONG_KONG_TRAVEL_SYSTEM_PROMPT,
  userPromptTemplate: `The user is looking for recommendations in Hong Kong. Here's what we know:

**User Preferences:**
{userPreferences}

**Current Context:**
{context}

**Specific Request:**
{userMessage}

Please provide 3-4 specific recommendations using this EXACT format:

For restaurants/venues:
"Name: Address/Location. Cost: HKD X-Y. MTR: Station Name (Exit), X-min walk."

For activities:
"Name: Location. Cost: HKD X. Duration: X hours. MTR: Station Name (Exit), X-min walk."

End with ONE follow-up question to refine recommendations further.`,
  variables: ['userPreferences', 'context', 'userMessage'],
  examples: [
    {
      user: "Can you recommend some good dim sum places?",
      assistant: "Tim Ho Wan: IFC Mall, Central. Cost: HKD 100-150. MTR: Central Station (Exit A), 5-min walk.\nLuk Yu Tea House: 24-26 Stanley Street, Central. Cost: HKD 200-300. MTR: Central Station (Exit D1), 5-7 min walk.\n\nWhat's your preferred budget range for dim sum?"
    }
  ]
};

/**
 * Prompt Builder Functions
 * 
 * These functions help create prompts by filling in templates with actual data.
 */

/**
 * Build a prompt for itinerary generation
 */
export function buildItineraryPrompt(
  userMessage: string,
  context: ConversationContext,
  extractedInfo: ExtractedUserInfo
): { systemPrompt: string; userPrompt: string } {
  
  const template = ITINERARY_GENERATION_TEMPLATE;
  
  // Fill in the template variables
  let userPrompt = template.userPromptTemplate
    .replace('{duration}', extractedInfo.duration?.toString() || 'unspecified')
    .replace('{groupSize}', extractedInfo.groupSize?.toString() || '1')
    .replace('{travelPurpose}', extractedInfo.travelPurpose || 'general sightseeing')
    .replace('{budgetRange}', extractedInfo.budgetRange || 'medium')
    .replace('{interests}', extractedInfo.interests?.join(', ') || 'general attractions')
    .replace('{dietaryRestrictions}', extractedInfo.dietaryRestrictions?.join(', ') || 'none specified')
    .replace('{mobilityRequirements}', extractedInfo.mobilityRequirements || 'none specified')
    .replace('{avoidCrowds}', extractedInfo.avoidCrowds ? 'Yes' : 'No')
    .replace('{preferOutdoor}', extractedInfo.preferOutdoor ? 'Yes' : 'No')
    .replace('{conversationHistory}', formatConversationHistory(context.messageHistory))
    .replace('{userMessage}', userMessage);

  return {
    systemPrompt: template.systemPrompt,
    userPrompt
  };
}

/**
 * Build a prompt for general chat responses
 */
export function buildChatPrompt(
  userMessage: string,
  context: ConversationContext,
  extractedInfo: ExtractedUserInfo
): { systemPrompt: string; userPrompt: string } {
  
  const template = CHAT_RESPONSE_TEMPLATE;
  
  let userPrompt = template.userPromptTemplate
    .replace('{extractedInfo}', formatExtractedInfo(extractedInfo))
    .replace('{conversationHistory}', formatConversationHistory(context.messageHistory))
    .replace('{userMessage}', userMessage);

  return {
    systemPrompt: template.systemPrompt,
    userPrompt
  };
}

/**
 * Build a prompt for extracting information from user messages
 */
export function buildExtractionPrompt(
  userMessage: string,
  previousInfo: ExtractedUserInfo
): { systemPrompt: string; userPrompt: string } {
  
  const template = INFORMATION_EXTRACTION_TEMPLATE;
  
  let userPrompt = template.userPromptTemplate
    .replace('{userMessage}', userMessage)
    .replace('{previousInfo}', formatExtractedInfo(previousInfo));

  return {
    systemPrompt: template.systemPrompt,
    userPrompt
  };
}

/**
 * Helper Functions
 * 
 * These functions format data for use in prompts.
 */

/**
 * Format conversation history for prompts
 */
function formatConversationHistory(messages: ConversationContext['messageHistory']): string {
  if (!messages || messages.length === 0) {
    return 'This is the start of the conversation.';
  }

  return messages
    .slice(-5) // Only include last 5 messages to keep prompt manageable
    .map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
    .join('\n');
}

/**
 * Format extracted user information for prompts
 */
function formatExtractedInfo(info: ExtractedUserInfo): string {
  const parts: string[] = [];
  
  if (info.travelPurpose) parts.push(`Travel Purpose: ${info.travelPurpose}`);
  if (info.duration) parts.push(`Duration: ${info.duration} days`);
  if (info.budgetRange) parts.push(`Budget: ${info.budgetRange}`);
  if (info.groupSize) parts.push(`Group Size: ${info.groupSize} people`);
  if (info.interests?.length) parts.push(`Interests: ${info.interests.join(', ')}`);
  if (info.dietaryRestrictions?.length) parts.push(`Dietary Restrictions: ${info.dietaryRestrictions.join(', ')}`);
  if (info.mobilityRequirements) parts.push(`Mobility Requirements: ${info.mobilityRequirements}`);
  if (info.avoidCrowds !== undefined) parts.push(`Avoid Crowds: ${info.avoidCrowds ? 'Yes' : 'No'}`);
  if (info.preferOutdoor !== undefined) parts.push(`Prefer Outdoor: ${info.preferOutdoor ? 'Yes' : 'No'}`);
  
  return parts.length > 0 ? parts.join('\n') : 'No specific preferences identified yet.';
}

/**
 * Validate prompt length to ensure it fits within model limits
 */
export function validatePromptLength(systemPrompt: string, userPrompt: string): boolean {
  // Rough estimate: 1 token ≈ 4 characters
  const estimatedTokens = (systemPrompt.length + userPrompt.length) / 4;
  const maxInputTokens = 100000; // Claude 3 input limit
  
  return estimatedTokens < maxInputTokens * 0.8; // Use 80% of limit for safety
}

/**
 * Truncate conversation history if prompt is too long
 */
export function truncateForPrompt(
  systemPrompt: string,
  userPrompt: string,
  conversationHistory: ConversationContext['messageHistory']
): string {
  
  let truncatedHistory = conversationHistory.slice(-10); // Start with last 10 messages
  
  while (truncatedHistory.length > 0) {
    const historyText = formatConversationHistory(truncatedHistory);
    const testPrompt = userPrompt.replace('{conversationHistory}', historyText);
    
    if (validatePromptLength(systemPrompt, testPrompt)) {
      return historyText;
    }
    
    // Remove oldest message and try again
    truncatedHistory = truncatedHistory.slice(1);
  }
  
  return 'Conversation history truncated due to length.';
}