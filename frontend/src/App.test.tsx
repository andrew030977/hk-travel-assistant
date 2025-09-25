import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import App from './App';

// Test helper to wrap App with required providers
const renderWithProviders = (component: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  
  const theme = createTheme();
  
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <BrowserRouter>
          {component}
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

test('renders Hong Kong Travel Assistant header', () => {
  renderWithProviders(<App />);
  const headerElement = screen.getByText(/Hong Kong Travel Assistant/i);
  expect(headerElement).toBeInTheDocument();
});

test('renders welcome message', () => {
  renderWithProviders(<App />);
  const welcomeElement = screen.getByText(/Welcome to Hong Kong!/i);
  expect(welcomeElement).toBeInTheDocument();
});