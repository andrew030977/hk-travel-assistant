/**
 * Database Status Component
 * 
 * This component shows the current status of database connectivity and operations.
 * It's useful for debugging and ensuring the frontend-database integration is working.
 * 
 * For beginners: This is like a health check that shows if your app can
 * successfully talk to the database and save/load information.
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Refresh as RefreshIcon,
  Storage as DatabaseIcon
} from '@mui/icons-material';
import { 
  healthCheck, 
  checkApiConnection,
  getChatHistory,
  getSessionItineraries,
  getTopRatedActivities 
} from '../services/api';

interface DatabaseStatusProps {
  sessionId: string;
}

interface StatusCheck {
  name: string;
  status: 'checking' | 'success' | 'error';
  message: string;
  details?: string;
}

const DatabaseStatus: React.FC<DatabaseStatusProps> = ({ sessionId }) => {
  const [checks, setChecks] = useState<StatusCheck[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  /**
   * Run all database connectivity checks
   */
  const runStatusChecks = async () => {
    setIsRunning(true);
    const newChecks: StatusCheck[] = [
      { name: 'API Connection', status: 'checking', message: 'Checking server connection...' },
      { name: 'Health Check', status: 'checking', message: 'Verifying server health...' },
      { name: 'Chat History', status: 'checking', message: 'Testing chat history retrieval...' },
      { name: 'Itineraries', status: 'checking', message: 'Testing itinerary database access...' },
      { name: 'Feedback System', status: 'checking', message: 'Testing feedback database access...' }
    ];
    
    setChecks([...newChecks]);

    // Check 1: API Connection
    try {
      const isConnected = await checkApiConnection();
      newChecks[0] = {
        name: 'API Connection',
        status: isConnected ? 'success' : 'error',
        message: isConnected ? 'Successfully connected to API server' : 'Failed to connect to API server',
        details: isConnected ? 'Backend API is responding' : 'Check if backend server is running'
      };
    } catch (error: any) {
      newChecks[0] = {
        name: 'API Connection',
        status: 'error',
        message: 'API connection failed',
        details: error.message
      };
    }
    setChecks([...newChecks]);

    // Check 2: Health Check
    try {
      const health = await healthCheck();
      newChecks[1] = {
        name: 'Health Check',
        status: 'success',
        message: `Server is healthy (${health.service})`,
        details: `Status: ${health.status} at ${health.timestamp}`
      };
    } catch (error: any) {
      newChecks[1] = {
        name: 'Health Check',
        status: 'error',
        message: 'Health check failed',
        details: error.message
      };
    }
    setChecks([...newChecks]);

    // Check 3: Chat History
    try {
      const history = await getChatHistory(sessionId);
      newChecks[2] = {
        name: 'Chat History',
        status: 'success',
        message: `Chat history accessible (${history.totalMessages} messages)`,
        details: `Session ID: ${history.sessionId}`
      };
    } catch (error: any) {
      newChecks[2] = {
        name: 'Chat History',
        status: 'error',
        message: 'Chat history access failed',
        details: error.message
      };
    }
    setChecks([...newChecks]);

    // Check 4: Itineraries
    try {
      const itineraries = await getSessionItineraries(sessionId);
      newChecks[3] = {
        name: 'Itineraries',
        status: 'success',
        message: `Itinerary database accessible (${itineraries.total} saved)`,
        details: `Found ${itineraries.itineraries.length} itineraries for session`
      };
    } catch (error: any) {
      newChecks[3] = {
        name: 'Itineraries',
        status: 'error',
        message: 'Itinerary database access failed',
        details: error.message
      };
    }
    setChecks([...newChecks]);

    // Check 5: Feedback System
    try {
      const topRated = await getTopRatedActivities(5);
      newChecks[4] = {
        name: 'Feedback System',
        status: 'success',
        message: `Feedback database accessible (${topRated.total} activities rated)`,
        details: `Top rated activities available`
      };
    } catch (error: any) {
      newChecks[4] = {
        name: 'Feedback System',
        status: 'error',
        message: 'Feedback database access failed',
        details: error.message
      };
    }
    setChecks([...newChecks]);

    setIsRunning(false);
  };

  /**
   * Get status icon based on check result
   */
  const getStatusIcon = (status: StatusCheck['status']) => {
    switch (status) {
      case 'checking':
        return <CircularProgress size={20} />;
      case 'success':
        return <CheckIcon color="success" />;
      case 'error':
        return <ErrorIcon color="error" />;
      default:
        return <InfoIcon color="info" />;
    }
  };

  /**
   * Get status color based on check result
   */
  const getStatusColor = (status: StatusCheck['status']): 'success' | 'error' | 'info' => {
    switch (status) {
      case 'success':
        return 'success';
      case 'error':
        return 'error';
      default:
        return 'info';
    }
  };

  // Run checks on component mount
  useEffect(() => {
    runStatusChecks();
  }, [sessionId]);

  const successCount = checks.filter(check => check.status === 'success').length;
  const errorCount = checks.filter(check => check.status === 'error').length;
  const overallStatus = errorCount === 0 ? 'success' : successCount > errorCount ? 'warning' : 'error';

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <DatabaseIcon color="primary" />
            Database Integration Status
          </Typography>
          <Button
            variant="outlined"
            size="small"
            startIcon={isRunning ? <CircularProgress size={16} /> : <RefreshIcon />}
            onClick={runStatusChecks}
            disabled={isRunning}
          >
            {isRunning ? 'Checking...' : 'Refresh'}
          </Button>
        </Box>

        {/* Overall Status */}
        <Alert severity={overallStatus} sx={{ mb: 2 }}>
          <Typography variant="body2">
            {overallStatus === 'success' && 'All database connections are working properly!'}
            {overallStatus === 'warning' && `${successCount}/${checks.length} checks passed. Some issues detected.`}
            {overallStatus === 'error' && `${errorCount}/${checks.length} checks failed. Database integration issues detected.`}
          </Typography>
        </Alert>

        {/* Status Summary */}
        <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          <Chip 
            label={`${successCount} Passed`} 
            color="success" 
            size="small" 
            variant="outlined"
          />
          {errorCount > 0 && (
            <Chip 
              label={`${errorCount} Failed`} 
              color="error" 
              size="small" 
              variant="outlined"
            />
          )}
          <Chip 
            label={`Session: ${sessionId.substring(0, 8)}...`} 
            size="small" 
            variant="outlined"
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Detailed Checks */}
        <List dense>
          {checks.map((check, index) => (
            <ListItem key={index}>
              <ListItemIcon>
                {getStatusIcon(check.status)}
              </ListItemIcon>
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" fontWeight="medium">
                      {check.name}
                    </Typography>
                    <Chip 
                      label={check.status} 
                      size="small" 
                      color={getStatusColor(check.status)}
                      variant="outlined"
                    />
                  </Box>
                }
                secondary={
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      {check.message}
                    </Typography>
                    {check.details && (
                      <Typography variant="caption" color="text.secondary">
                        {check.details}
                      </Typography>
                    )}
                  </Box>
                }
              />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
};

export default DatabaseStatus;