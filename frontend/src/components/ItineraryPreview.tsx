/**
 * Enhanced Itinerary Preview Component
 * 
 * This component displays detailed itinerary information with feedback integration.
 * It shows activities, costs, ratings, and allows users to view and submit feedback.
 * 
 * For beginners: This is like a detailed travel brochure that shows your complete
 * trip plan with reviews from other travelers and the ability to leave your own reviews.
 */

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Divider,
  Button,
  Rating,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton
} from '@mui/material';
import {
  AccessTime as TimeIcon,
  AttachMoney as MoneyIcon,
  LocationOn as LocationIcon,
  Train as TrainIcon,
  ExpandMore as ExpandMoreIcon,
  Star as StarIcon,
  Feedback as FeedbackIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import { 
  Itinerary, 
  Activity,
  DayPlan 
} from '../types';
import { 
  getActivityFeedback, 
  submitFeedback, 
  updateItinerary,
  SubmitFeedbackRequest 
} from '../services/api';

interface ItineraryPreviewProps {
  itinerary: Itinerary;
  sessionId: string;
  onItineraryUpdated?: (updatedItinerary: Itinerary) => void;
  showFeedback?: boolean;
  allowEditing?: boolean;
}

const ItineraryPreview: React.FC<ItineraryPreviewProps> = ({ 
  itinerary, 
  sessionId,
  onItineraryUpdated,
  showFeedback = true,
  allowEditing = true
}) => {
  const [feedbackDialog, setFeedbackDialog] = useState<{
    open: boolean;
    activity?: Activity;
  }>({ open: false });
  
  const [feedbackData, setFeedbackData] = useState<{
    rating: number;
    comment: string;
  }>({ rating: 5, comment: '' });
  
  const [activityFeedbacks, setActivityFeedbacks] = useState<{[key: string]: any}>({});
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(itinerary.title);
  const [isUpdatingItinerary, setIsUpdatingItinerary] = useState(false);

  /**
   * Load feedback for all activities when component mounts
   * 
   * For beginners: This gets all the reviews for activities in your itinerary
   * so you can see what other people thought about them. It's like reading
   * TripAdvisor reviews before visiting a place.
   */
  useEffect(() => {
    if (showFeedback && itinerary.id) {
      loadAllActivityFeedback();
    }
  }, [itinerary.id, showFeedback]);

  const loadAllActivityFeedback = async () => {
    const feedbacks: {[key: string]: any} = {};
    let loadedCount = 0;
    let totalActivities = 0;
    
    // Count total activities for progress tracking
    for (const day of itinerary.days) {
      totalActivities += day.activities.length;
    }
    
    console.log(`🔄 Loading feedback for ${totalActivities} activities...`);
    
    for (const day of itinerary.days) {
      for (const activity of day.activities) {
        try {
          // Fetch feedback from database via API
          const feedback = await getActivityFeedback(activity.id);
          feedbacks[activity.id] = feedback;
          loadedCount++;
          
          console.log(`✅ Loaded feedback for ${activity.name} (${loadedCount}/${totalActivities})`);
        } catch (error) {
          console.error(`❌ Error loading feedback for activity ${activity.id} (${activity.name}):`, error);
          // Set empty feedback object for failed loads
          feedbacks[activity.id] = {
            feedback: [],
            averageRating: 0,
            totalCount: 0,
            activityId: activity.id
          };
        }
      }
    }
    
    setActivityFeedbacks(feedbacks);
    console.log(`🎉 Finished loading feedback for all activities`);
  };

  /**
   * Handle opening feedback dialog
   */
  const handleOpenFeedback = (activity: Activity) => {
    setFeedbackDialog({ open: true, activity });
    setFeedbackData({ rating: 5, comment: '' });
  };

  /**
   * Handle submitting feedback
   */
  const handleSubmitFeedback = async () => {
    if (!feedbackDialog.activity) return;

    try {
      setIsSubmittingFeedback(true);
      
      const request: SubmitFeedbackRequest = {
        activityId: feedbackDialog.activity.id,
        feedback: feedbackData.comment,
        rating: feedbackData.rating,
        sessionId,
        feedbackType: feedbackData.rating >= 4 ? 'like' : feedbackData.rating <= 2 ? 'dislike' : undefined
      };

      await submitFeedback(request);
      
      // Reload feedback for this activity
      const updatedFeedback = await getActivityFeedback(feedbackDialog.activity.id);
      setActivityFeedbacks(prev => ({
        ...prev,
        [feedbackDialog.activity!.id]: updatedFeedback
      }));

      setFeedbackDialog({ open: false });
    } catch (error) {
      console.error('Error submitting feedback:', error);
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  /**
   * Handle updating itinerary title
   */
  const handleUpdateTitle = async () => {
    if (editedTitle === itinerary.title) {
      setIsEditingTitle(false);
      return;
    }

    try {
      setIsUpdatingItinerary(true);
      await updateItinerary(itinerary.id, { title: editedTitle });
      
      if (onItineraryUpdated) {
        onItineraryUpdated({ ...itinerary, title: editedTitle });
      }
      
      setIsEditingTitle(false);
    } catch (error) {
      console.error('Error updating itinerary:', error);
      setEditedTitle(itinerary.title); // Reset on error
    } finally {
      setIsUpdatingItinerary(false);
    }
  };

  return (
    <Card sx={{ mt: 2, maxWidth: '100%' }}>
      <CardContent>
        {/* Itinerary Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          {isEditingTitle ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
              <TextField
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                variant="outlined"
                size="small"
                fullWidth
                disabled={isUpdatingItinerary}
              />
              <IconButton 
                onClick={handleUpdateTitle} 
                disabled={isUpdatingItinerary}
                color="primary"
              >
                {isUpdatingItinerary ? <CircularProgress size={20} /> : <SaveIcon />}
              </IconButton>
              <IconButton 
                onClick={() => {
                  setIsEditingTitle(false);
                  setEditedTitle(itinerary.title);
                }}
                disabled={isUpdatingItinerary}
              >
                <CancelIcon />
              </IconButton>
            </Box>
          ) : (
            <>
              <Typography variant="h6" component="h3">
                {itinerary.title}
              </Typography>
              {allowEditing && (
                <IconButton onClick={() => setIsEditingTitle(true)} size="small">
                  <EditIcon />
                </IconButton>
              )}
            </>
          )}
        </Box>
        
        {/* Itinerary Summary */}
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
          <Chip 
            label={itinerary.purpose.replace('_', ' ')} 
            size="small" 
            variant="outlined"
          />
        </Box>

        {itinerary.summary && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {itinerary.summary}
          </Typography>
        )}

        <Divider sx={{ my: 2 }} />

        {/* Day-by-Day Breakdown */}
        <Typography variant="h6" gutterBottom>
          Daily Itinerary
        </Typography>

        {itinerary.days.map((day) => (
          <DayPlanCard 
            key={day.day} 
            day={day} 
            sessionId={sessionId}
            activityFeedbacks={activityFeedbacks}
            onFeedbackClick={handleOpenFeedback}
            showFeedback={showFeedback}
          />
        ))}

        {/* Tips Section */}
        {itinerary.tips && itinerary.tips.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Travel Tips
            </Typography>
            <List dense>
              {itinerary.tips.map((tip, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <StarIcon color="primary" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={tip} />
                </ListItem>
              ))}
            </List>
          </Box>
        )}
      </CardContent>

      {/* Feedback Dialog */}
      <Dialog 
        open={feedbackDialog.open} 
        onClose={() => setFeedbackDialog({ open: false })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Rate Activity: {feedbackDialog.activity?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ py: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              How was your experience with this activity?
            </Typography>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, my: 2 }}>
              <Typography variant="body2">Rating:</Typography>
              <Rating
                value={feedbackData.rating}
                onChange={(_, newValue) => setFeedbackData(prev => ({ 
                  ...prev, 
                  rating: newValue || 1 
                }))}
                size="large"
              />
            </Box>
            
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Comments (optional)"
              placeholder="Share your experience to help other travelers..."
              value={feedbackData.comment}
              onChange={(e) => setFeedbackData(prev => ({ 
                ...prev, 
                comment: e.target.value 
              }))}
              sx={{ mt: 2 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFeedbackDialog({ open: false })}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmitFeedback}
            variant="contained"
            disabled={isSubmittingFeedback}
            startIcon={isSubmittingFeedback ? <CircularProgress size={16} /> : <FeedbackIcon />}
          >
            Submit Feedback
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
};

/**
 * Day Plan Card Component
 * 
 * Displays a single day's activities with feedback and ratings.
 * 
 * For beginners: This shows what you'll do on one specific day,
 * including all activities, costs, and what other people thought about them.
 */
interface DayPlanCardProps {
  day: DayPlan;
  sessionId: string;
  activityFeedbacks: {[key: string]: any};
  onFeedbackClick: (activity: Activity) => void;
  showFeedback: boolean;
}

const DayPlanCard: React.FC<DayPlanCardProps> = ({ 
  day, 
  sessionId, 
  activityFeedbacks, 
  onFeedbackClick,
  showFeedback 
}) => {
  return (
    <Accordion sx={{ mb: 1 }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
          <Typography variant="h6">
            Day {day.day}
          </Typography>
          {day.theme && (
            <Chip label={day.theme} size="small" variant="outlined" />
          )}
          <Box sx={{ ml: 'auto', display: 'flex', gap: 1 }}>
            <Chip 
              icon={<MoneyIcon />} 
              label={`HK$${day.estimatedCost.toLocaleString()}`} 
              size="small" 
              color="secondary"
            />
            <Chip 
              icon={<TimeIcon />} 
              label={`${day.totalTravelTime}min travel`} 
              size="small" 
            />
          </Box>
        </Box>
      </AccordionSummary>
      
      <AccordionDetails>
        {day.date && (
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {new Date(day.date).toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </Typography>
        )}

        {day.activities.map((activity, index) => (
          <ActivityCard
            key={activity.id}
            activity={activity}
            index={index}
            sessionId={sessionId}
            feedback={activityFeedbacks[activity.id]}
            onFeedbackClick={() => onFeedbackClick(activity)}
            showFeedback={showFeedback}
          />
        ))}

        {day.notes && (
          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="body2">
              <strong>Day Notes:</strong> {day.notes}
            </Typography>
          </Alert>
        )}
      </AccordionDetails>
    </Accordion>
  );
};

/**
 * Activity Card Component
 * 
 * Displays individual activity information with feedback and ratings.
 * 
 * For beginners: This is like a detailed card for each place you'll visit,
 * showing all the important information and what other people thought about it.
 */
interface ActivityCardProps {
  activity: Activity;
  index: number;
  sessionId: string;
  feedback?: any;
  onFeedbackClick: () => void;
  showFeedback: boolean;
}

const ActivityCard: React.FC<ActivityCardProps> = ({ 
  activity, 
  index, 
  sessionId: _sessionId, 
  feedback, 
  onFeedbackClick,
  showFeedback 
}) => {
  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" gutterBottom>
              {index + 1}. {activity.name}
            </Typography>
            
            <Typography variant="body2" color="text.secondary" paragraph>
              {activity.description}
            </Typography>

            {/* Activity Details */}
            <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
              <Chip 
                icon={<LocationIcon />} 
                label={activity.location.name} 
                size="small" 
                variant="outlined"
              />
              <Chip 
                icon={<TimeIcon />} 
                label={`${Math.floor(activity.duration / 60)}h ${activity.duration % 60}m`} 
                size="small" 
              />
              <Chip 
                icon={<MoneyIcon />} 
                label={`HK$${activity.estimatedCost}`} 
                size="small" 
                color="secondary"
              />
              {activity.difficulty && (
                <Chip 
                  label={activity.difficulty} 
                  size="small" 
                  color={activity.difficulty === 'easy' ? 'success' : 
                         activity.difficulty === 'moderate' ? 'warning' : 'error'}
                />
              )}
            </Box>

            {/* MTR Access Information */}
            {activity.location.mtrStation && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <TrainIcon fontSize="small" color="primary" />
                <Typography variant="body2">
                  MTR: {activity.location.mtrStation}
                  {activity.location.address && ` • ${activity.location.address}`}
                </Typography>
              </Box>
            )}

            {/* Activity Tips */}
            {activity.tips && activity.tips.length > 0 && (
              <Box sx={{ mt: 1 }}>
                <Typography variant="body2" color="primary" gutterBottom>
                  💡 Tips:
                </Typography>
                {activity.tips.slice(0, 2).map((tip, tipIndex) => (
                  <Typography key={tipIndex} variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                    • {tip}
                  </Typography>
                ))}
              </Box>
            )}
          </Box>

          {/* Feedback Section */}
          {showFeedback && (
            <Box sx={{ ml: 2, minWidth: 120 }}>
              {feedback && feedback.totalCount > 0 ? (
                <Box sx={{ textAlign: 'center' }}>
                  <Rating 
                    value={feedback.averageRating} 
                    readOnly 
                    size="small" 
                    precision={0.1}
                  />
                  <Typography variant="caption" display="block">
                    {feedback.averageRating.toFixed(1)} ({feedback.totalCount} reviews)
                  </Typography>
                  <Button 
                    size="small" 
                    onClick={onFeedbackClick}
                    startIcon={<FeedbackIcon />}
                    sx={{ mt: 1 }}
                  >
                    Add Review
                  </Button>
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    No reviews yet
                  </Typography>
                  <Button 
                    size="small" 
                    onClick={onFeedbackClick}
                    startIcon={<FeedbackIcon />}
                    sx={{ mt: 1 }}
                  >
                    Be First to Review
                  </Button>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default ItineraryPreview;