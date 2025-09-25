/**
 * Dashboard Component
 * 
 * This is the main dashboard that combines chat, saved itineraries, and detailed views.
 * It provides a complete interface for users to interact with their Hong Kong travel plans.
 * 
 * For beginners: Think of this as the main screen of a travel app where you can
 * chat with the AI, see your saved trips, and view detailed itineraries.
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Tabs,
  Tab,
  Typography,
  Alert,
  Snackbar,
  Fab,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Chat as ChatIcon,
  BookmarkBorder as SavedIcon,
  TravelExplore as ExploreIcon,
  Close as CloseIcon,
  Settings as SettingsIcon
} from '@mui/icons-material';
import Chat from './Chat';
import SavedItineraries from './SavedItineraries';
import ItineraryPreview from './ItineraryPreview';
import DatabaseStatus from './DatabaseStatus';
import { Itinerary } from '../types';
import { getItinerary, checkApiConnection } from '../services/api';
import { v4 as uuidv4 } from 'uuid';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

/**
 * Tab Panel Component for organizing different views
 */
function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`dashboard-tabpanel-${index}`}
      aria-labelledby={`dashboard-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const Dashboard: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [currentTab, setCurrentTab] = useState(0);
  const [sessionId] = useState(() => uuidv4());
  const [selectedItinerary, setSelectedItinerary] = useState<Itinerary | null>(null);
  const [isLoadingItinerary, setIsLoadingItinerary] = useState(false);
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({ open: false, message: '', severity: 'info' });
  const [apiStatus, setApiStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');

  /**
   * Check API connection on component mount
   * 
   * For beginners: This makes sure the app can talk to the backend server
   * before letting you use the features.
   */
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const isConnected = await checkApiConnection();
        setApiStatus(isConnected ? 'connected' : 'disconnected');
        
        if (!isConnected) {
          showNotification('Unable to connect to server. Some features may not work.', 'warning');
        }
      } catch (error) {
        console.error('API connection check failed:', error);
        setApiStatus('disconnected');
        showNotification('Server connection failed. Please check your internet connection.', 'error');
      }
    };

    checkConnection();
  }, []);

  /**
   * Handle tab changes
   */
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
    // Clear selected itinerary when switching tabs
    if (newValue !== 2) {
      setSelectedItinerary(null);
    }
  };

  /**
   * Handle itinerary generation from chat
   */
  const handleItineraryGenerated = (itinerary: Itinerary) => {
    setSelectedItinerary(itinerary);
    setCurrentTab(2); // Switch to itinerary view
    showNotification('New itinerary generated! Check the Itinerary tab.', 'success');
  };

  /**
   * Handle selecting a saved itinerary
   */
  const handleItinerarySelect = async (itineraryId: string) => {
    try {
      setIsLoadingItinerary(true);
      
      console.log(`🔄 Loading itinerary ${itineraryId}...`);
      
      // Fetch full itinerary details from database
      const response = await getItinerary(itineraryId);
      
      if (response.itinerary) {
        // Convert date strings to Date objects
        const itinerary: Itinerary = {
          ...response.itinerary,
          createdAt: new Date(response.itinerary.createdAt),
          lastModified: new Date(response.itinerary.lastModified)
        };
        
        setSelectedItinerary(itinerary);
        setCurrentTab(2); // Switch to itinerary view
        showNotification('Itinerary loaded successfully!', 'success');
        
        console.log(`✅ Loaded itinerary: ${itinerary.title}`);
      }
    } catch (error: any) {
      console.error('❌ Error loading itinerary:', error);
      showNotification(`Failed to load itinerary: ${error.message}`, 'error');
    } finally {
      setIsLoadingItinerary(false);
    }
  };

  /**
   * Handle itinerary deletion
   */
  const handleItineraryDeleted = (itineraryId: string) => {
    // Clear selected itinerary if it was deleted
    if (selectedItinerary && selectedItinerary.id === itineraryId) {
      setSelectedItinerary(null);
      setCurrentTab(0); // Switch back to chat
    }
    showNotification('Itinerary deleted successfully.', 'info');
  };

  /**
   * Handle itinerary updates
   */
  const handleItineraryUpdated = (updatedItinerary: Itinerary) => {
    setSelectedItinerary(updatedItinerary);
    showNotification('Itinerary updated successfully!', 'success');
  };

  /**
   * Show notification to user
   */
  const showNotification = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setNotification({ open: true, message, severity });
  };

  /**
   * Close notification
   */
  const handleCloseNotification = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  return (
    <Container maxWidth="xl" sx={{ py: 2, height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper elevation={2} sx={{ mb: 2 }}>
        <Box sx={{ p: 2 }}>
          <Typography variant="h4" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ExploreIcon color="primary" fontSize="large" />
            Hong Kong Travel Assistant
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Your AI-powered guide to exploring Hong Kong
          </Typography>
          
          {/* API Status Indicator */}
          {apiStatus === 'disconnected' && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Server connection lost. Some features may not work properly.
            </Alert>
          )}
        </Box>
        
        {/* Navigation Tabs */}
        <Tabs 
          value={currentTab} 
          onChange={handleTabChange}
          variant={isMobile ? "fullWidth" : "standard"}
          sx={{ borderTop: 1, borderColor: 'divider' }}
        >
          <Tab 
            icon={<ChatIcon />} 
            label="Chat Assistant" 
            id="dashboard-tab-0"
            aria-controls="dashboard-tabpanel-0"
          />
          <Tab 
            icon={<SavedIcon />} 
            label="Saved Itineraries" 
            id="dashboard-tab-1"
            aria-controls="dashboard-tabpanel-1"
          />
          <Tab 
            icon={<ExploreIcon />} 
            label="Itinerary Details" 
            id="dashboard-tab-2"
            aria-controls="dashboard-tabpanel-2"
            disabled={!selectedItinerary}
          />
          <Tab 
            icon={<SettingsIcon />} 
            label="Database Status" 
            id="dashboard-tab-3"
            aria-controls="dashboard-tabpanel-3"
          />
        </Tabs>
      </Paper>

      {/* Main Content */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        {/* Chat Tab */}
        <TabPanel value={currentTab} index={0}>
          <Paper elevation={1} sx={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
            <Chat 
              onItineraryGenerated={handleItineraryGenerated}
            />
          </Paper>
        </TabPanel>

        {/* Saved Itineraries Tab */}
        <TabPanel value={currentTab} index={1}>
          <SavedItineraries
            sessionId={sessionId}
            onItinerarySelect={handleItinerarySelect}
            onItineraryDeleted={handleItineraryDeleted}
          />
        </TabPanel>

        {/* Itinerary Details Tab */}
        <TabPanel value={currentTab} index={2}>
          {isLoadingItinerary ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
              <Typography variant="h6" color="text.secondary">
                Loading itinerary details...
              </Typography>
            </Box>
          ) : selectedItinerary ? (
            <ItineraryPreview
              itinerary={selectedItinerary}
              sessionId={sessionId}
              onItineraryUpdated={handleItineraryUpdated}
              showFeedback={true}
              allowEditing={true}
            />
          ) : (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <ExploreIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No Itinerary Selected
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Generate a new itinerary in the Chat tab or select a saved one from the Saved Itineraries tab.
              </Typography>
            </Box>
          )}
        </TabPanel>

        {/* Database Status Tab */}
        <TabPanel value={currentTab} index={3}>
          <DatabaseStatus sessionId={sessionId} />
        </TabPanel>
      </Box>

      {/* Floating Action Button for Mobile */}
      {isMobile && currentTab !== 0 && (
        <Fab
          color="primary"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={() => setCurrentTab(0)}
        >
          <ChatIcon />
        </Fab>
      )}

      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert 
          onClose={handleCloseNotification} 
          severity={notification.severity}
          action={
            <CloseIcon 
              fontSize="small" 
              onClick={handleCloseNotification}
              sx={{ cursor: 'pointer' }}
            />
          }
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Dashboard;