/**
 * Saved Itineraries Component
 * 
 * This component displays a list of saved itineraries from the database.
 * Users can view, edit, and delete their saved travel plans.
 * 
 * For beginners: This is like a "My Saved Trips" page where you can see
 * all the travel plans you've created and saved before.
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Grid,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  Divider
} from '@mui/material';
import {
  AccessTime as TimeIcon,
  AttachMoney as MoneyIcon,
  Visibility as ViewIcon,
  Delete as DeleteIcon,
  CalendarToday as CalendarIcon,
  TravelExplore as TravelIcon
} from '@mui/icons-material';
import { getSessionItineraries, deleteItinerary } from '../services/api';

interface SavedItinerariesProps {
  sessionId: string;
  onItinerarySelect?: (itineraryId: string) => void;
  onItineraryDeleted?: (itineraryId: string) => void;
}

interface SavedItinerary {
  id: string;
  title: string;
  duration: number;
  purpose: string;
  totalEstimatedCost: number;
  createdAt: string;
  lastModified: string;
  summary?: string;
}

const SavedItineraries: React.FC<SavedItinerariesProps> = ({
  sessionId,
  onItinerarySelect,
  onItineraryDeleted
}) => {
  const [itineraries, setItineraries] = useState<SavedItinerary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    itinerary?: SavedItinerary;
  }>({ open: false });
  const [isDeletingItinerary, setIsDeletingItinerary] = useState(false);

  /**
   * Load saved itineraries from database
   * 
   * For beginners: This fetches all your saved travel plans from the database
   * and displays them in a list format.
   */
  const loadSavedItineraries = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      console.log(`🔄 Loading saved itineraries for session ${sessionId}...`);
      
      // Fetch itineraries from database via API
      const response = await getSessionItineraries(sessionId);
      
      if (response.itineraries && response.itineraries.length > 0) {
        setItineraries(response.itineraries);
        console.log(`✅ Loaded ${response.itineraries.length} saved itineraries`);
      } else {
        setItineraries([]);
        console.log('📝 No saved itineraries found');
      }
    } catch (error: any) {
      console.error('❌ Error loading saved itineraries:', error);
      setError(`Failed to load saved itineraries: ${error.message}`);
      setItineraries([]);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle deleting an itinerary
   */
  const handleDeleteItinerary = async () => {
    if (!deleteDialog.itinerary) return;

    try {
      setIsDeletingItinerary(true);
      
      console.log(`🗑️ Deleting itinerary: ${deleteDialog.itinerary.title}`);
      
      // Delete from database via API
      await deleteItinerary(deleteDialog.itinerary.id);
      
      // Remove from local state
      setItineraries(prev => prev.filter(it => it.id !== deleteDialog.itinerary!.id));
      
      // Notify parent component
      if (onItineraryDeleted) {
        onItineraryDeleted(deleteDialog.itinerary.id);
      }
      
      setDeleteDialog({ open: false });
      console.log(`✅ Successfully deleted itinerary`);
    } catch (error: any) {
      console.error('❌ Error deleting itinerary:', error);
      setError(`Failed to delete itinerary: ${error.message}`);
    } finally {
      setIsDeletingItinerary(false);
    }
  };

  /**
   * Handle viewing an itinerary
   */
  const handleViewItinerary = (itinerary: SavedItinerary) => {
    if (onItinerarySelect) {
      onItinerarySelect(itinerary.id);
    }
  };

  /**
   * Format purpose for display
   */
  const formatPurpose = (purpose: string): string => {
    return purpose.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  /**
   * Format date for display
   */
  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Load itineraries when component mounts
  useEffect(() => {
    if (sessionId) {
      loadSavedItineraries();
    }
  }, [sessionId]);

  if (isLoading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        py: 4 
      }}>
        <CircularProgress size={32} />
        <Typography variant="body1" color="text.secondary" sx={{ ml: 2 }}>
          Loading your saved itineraries...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert 
        severity="error" 
        action={
          <Button color="inherit" size="small" onClick={loadSavedItineraries}>
            Retry
          </Button>
        }
      >
        {error}
      </Alert>
    );
  }

  if (itineraries.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <TravelIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" color="text.secondary" gutterBottom>
          No Saved Itineraries Yet
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Start chatting with the AI to create your first Hong Kong travel itinerary!
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <TravelIcon color="primary" />
        Your Saved Itineraries ({itineraries.length})
      </Typography>
      
      <Grid container spacing={2}>
        {itineraries.map((itinerary) => (
          <Grid item xs={12} sm={6} md={4} key={itinerary.id}>
            <Card 
              sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 4
                }
              }}
            >
              <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                {/* Itinerary Title */}
                <Typography variant="h6" gutterBottom noWrap title={itinerary.title}>
                  {itinerary.title}
                </Typography>

                {/* Summary */}
                {itinerary.summary && (
                  <Typography 
                    variant="body2" 
                    color="text.secondary" 
                    sx={{ 
                      mb: 2, 
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical'
                    }}
                  >
                    {itinerary.summary}
                  </Typography>
                )}

                {/* Itinerary Details */}
                <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                  <Chip 
                    icon={<TimeIcon />} 
                    label={`${itinerary.duration} days`} 
                    size="small" 
                    color="primary"
                    variant="outlined"
                  />
                  <Chip 
                    icon={<MoneyIcon />} 
                    label={`HK$${itinerary.totalEstimatedCost.toLocaleString()}`} 
                    size="small" 
                    color="secondary"
                    variant="outlined"
                  />
                </Box>

                <Chip 
                  label={formatPurpose(itinerary.purpose)} 
                  size="small" 
                  variant="outlined"
                  sx={{ alignSelf: 'flex-start', mb: 2 }}
                />

                {/* Dates */}
                <Box sx={{ mt: 'auto' }}>
                  <Divider sx={{ mb: 1 }} />
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                    <CalendarIcon fontSize="small" color="action" />
                    <Typography variant="caption" color="text.secondary">
                      Created: {formatDate(itinerary.createdAt)}
                    </Typography>
                  </Box>
                  {itinerary.lastModified !== itinerary.createdAt && (
                    <Typography variant="caption" color="text.secondary" sx={{ ml: 2.5 }}>
                      Modified: {formatDate(itinerary.lastModified)}
                    </Typography>
                  )}
                </Box>

                {/* Action Buttons */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<ViewIcon />}
                    onClick={() => handleViewItinerary(itinerary)}
                    sx={{ flex: 1, mr: 1 }}
                  >
                    View Details
                  </Button>
                  
                  <Tooltip title="Delete Itinerary">
                    <IconButton
                      color="error"
                      size="small"
                      onClick={() => setDeleteDialog({ open: true, itinerary })}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Delete Itinerary
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{deleteDialog.itinerary?.title}"? 
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setDeleteDialog({ open: false })}
            disabled={isDeletingItinerary}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteItinerary}
            color="error"
            variant="contained"
            disabled={isDeletingItinerary}
            startIcon={isDeletingItinerary ? <CircularProgress size={16} /> : <DeleteIcon />}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SavedItineraries;