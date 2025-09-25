import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Box, CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import Dashboard from './components/Dashboard';
import ChatPage from './pages/ChatPage';

/**
 * Main App Component
 * 
 * This is the root component that sets up the theme, routing, and main layout.
 * It now uses the enhanced Dashboard component for better database integration.
 * 
 * For beginners: This is like the main container that holds your entire app.
 * It sets up the colors, fonts, and decides which page to show.
 */

// Create a custom theme for the Hong Kong Travel Assistant
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2', // Blue representing Hong Kong's harbor
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#f57c00', // Orange representing Hong Kong's vibrant energy
      light: '#ffb74d',
      dark: '#e65100',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    h4: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 500,
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ height: '100vh', backgroundColor: 'background.default' }}>
        <Routes>
          {/* Main dashboard route with enhanced database integration */}
          <Route path="/" element={<Dashboard />} />
          
          {/* Legacy chat page route for backward compatibility */}
          <Route path="/chat" element={<ChatPage />} />
          
          {/* Dashboard route */}
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </Box>
    </ThemeProvider>
  );
}

export default App;