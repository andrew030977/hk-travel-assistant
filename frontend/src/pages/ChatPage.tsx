import React, { useState } from 'react';
import { Box, Typography, Paper, Snackbar, Alert } from '@mui/material';
import { Chat } from '../components';
import { Itinerary } from '../types';

const ChatPage: React.FC = () => {
  const [showItineraryAlert, setShowItineraryAlert] = useState(false);

  /**
   * Handle when a new itinerary is generated
   * This function is called by the Chat component when the AI creates an itinerary
   */
  const handleItineraryGenerated = (itinerary: Itinerary) => {
    // For now, we just show the alert. Later we might store the itinerary
    // or pass it to other components for display
    console.log('New itinerary generated:', itinerary);
    setShowItineraryAlert(true);
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Welcome Message */}
      <Paper 
        elevation={2} 
        sx={{ 
          p: 3, 
          mb: 2, 
          textAlign: 'center',
          background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
          color: 'white'
        }}
      >
        <Typography variant="h4" gutterBottom>
          Welcome to Hong Kong! 🏙️
        </Typography>
        <Typography variant="body1">
          I'm your AI travel assistant. Tell me about your trip plans and I'll create 
          a personalized itinerary featuring the best of Hong Kong - from Victoria Peak 
          to dim sum in Mong Kok!
        </Typography>
      </Paper>

      {/* Chat Interface */}
      <Paper 
        elevation={1} 
        sx={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column',
          overflow: 'hidden' // Prevent the chat from growing beyond container
        }}
      >
        <Chat onItineraryGenerated={handleItineraryGenerated} />
      </Paper>

      {/* Success notification when itinerary is generated */}
      <Snackbar
        open={showItineraryAlert}
        autoHideDuration={6000}
        onClose={() => setShowItineraryAlert(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setShowItineraryAlert(false)} 
          severity="success" 
          sx={{ width: '100%' }}
        >
          🎉 New itinerary generated! Check the chat for details.
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ChatPage;