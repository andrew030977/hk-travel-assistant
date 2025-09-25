#!/bin/bash

# Test script for Hong Kong Travel Assistant API
# This script tests all the main API endpoints to ensure they're working correctly

echo "🧪 Testing Hong Kong Travel Assistant API"
echo "=========================================="

API_BASE="http://localhost:3001"

# Function to test an endpoint
test_endpoint() {
    local method=$1
    local endpoint=$2
    local data=$3
    local description=$4
    
    echo ""
    echo "Testing: $description"
    echo "Endpoint: $method $endpoint"
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" "$API_BASE$endpoint")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" -H "Content-Type: application/json" -d "$data" "$API_BASE$endpoint")
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n -1)
    
    if [ "$http_code" -eq 200 ] || [ "$http_code" -eq 201 ]; then
        echo "✅ Success ($http_code)"
        echo "Response: $(echo "$body" | head -c 100)..."
    else
        echo "❌ Failed ($http_code)"
        echo "Response: $body"
    fi
}

# Test 1: Health Check
test_endpoint "GET" "/health" "" "Health Check"

# Test 2: API Info
test_endpoint "GET" "/api" "" "API Information"

# Test 3: Chat Message
chat_data='{"message":"I want to go sightseeing","sessionId":"test-session-123"}'
test_endpoint "POST" "/api/chat/message" "$chat_data" "Send Chat Message"

# Test 4: Chat History
test_endpoint "GET" "/api/chat/history/test-session-123" "" "Get Chat History"

# Test 5: Generate Itinerary
itinerary_data='{"purpose":"sightseeing","duration":3,"preferences":{"budgetRange":"medium","avoidCrowds":false,"preferOutdoor":false,"groupSize":2},"sessionId":"test-session-123"}'
test_endpoint "POST" "/api/itinerary/generate" "$itinerary_data" "Generate Itinerary"

# Test 6: Activity Suggestions
test_endpoint "GET" "/api/itinerary/activities/suggestions?purpose=sightseeing&budget=medium" "" "Get Activity Suggestions"

# Test 7: Submit Feedback
feedback_data='{"activityId":"test-activity-123","feedback":"Great experience!","rating":5,"sessionId":"test-session-123"}'
test_endpoint "POST" "/api/feedback" "$feedback_data" "Submit Feedback"

# Test 8: Get Activity Feedback
test_endpoint "GET" "/api/feedback/activity/test-activity-123" "" "Get Activity Feedback"

echo ""
echo "🎉 API testing completed!"
echo ""
echo "To run this test:"
echo "1. Start the backend server: cd backend && npm run dev"
echo "2. Run this script: chmod +x test-api.sh && ./test-api.sh"