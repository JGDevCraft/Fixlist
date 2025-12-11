import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { useIssues } from '../store/issues';
import Dashboard from '../pages/Dashboard';

// Mock the auth and issues stores
jest.mock('../store/auth');
jest.mock('../store/issues');

describe('Dashboard Component', () => {
  const mockUser = {
    id: 1,
    name: 'Test User',
    email: 'test@example.com'
  };

  const mockIssues = [
    {
      id: 1,
      title: 'Test Issue 1',
      description: 'Test description 1',
      category: 'Test',
      urgency: 'Medium',
      status: 'OPEN',
      dueDate: '2023-12-31',
      userId: 1
    },
    {
      id: 2,
      title: 'Test Issue 2',
      description: 'Test description 2',
      category: 'Test',
      urgency: 'High',
      status: 'IN_PROGRESS',
      dueDate: '2023-11-30',
      userId: 1
    }
  ];

  beforeEach(() => {
    // Mock the auth store
    useAuth.mockReturnValue({
      user: mockUser,
      logout: jest.fn(),
      isAuthenticated: true
    });

    // Mock the issues store
    useIssues.mockReturnValue({
      issues: mockIssues,
      loading: false,
      error: null,
      fetchIssues: jest.fn(),
      createIssue: jest.fn(),
      updateIssue: jest.fn(),
      deleteIssue: jest.fn(),
      setCurrentIssue: jest.fn(),
      clearCurrentIssue: jest.fn()
    });
  });

  test('renders dashboard with user name and issues', async () => {
    render(
      <Router>
        <Dashboard />
      </Router>
    );

    // Check if user name is displayed
    expect(screen.getByText(/Welcome, Test User/)).toBeInTheDocument();
    
    // Check if issues are displayed
    expect(screen.getByText('Test Issue 1')).toBeInTheDocument();
    expect(screen.getByText('Test Issue 2')).toBeInTheDocument();
    
    // Check if status badges are displayed
    expect(screen.getByText('OPEN')).toBeInTheDocument();
    expect(screen.getByText('IN_PROGRESS')).toBeInTheDocument();
  });

  test('opens and closes the issue form', async () => {
    render(
      <Router>
        <Dashboard />
      </Router>
    );

    // Click the New Issue button
    fireEvent.click(screen.getByText('New Issue'));
    
    // Check if form is displayed
    expect(screen.getByText('Create New Issue')).toBeInTheDocument();
    
    // Close the form
    fireEvent.click(screen.getByLabelText('Close'));
    
    // Check if form is closed
    expect(screen.queryByText('Create New Issue')).not.toBeInTheDocument();
  });

  test('displays loading state', () => {
    // Override the loading state
    useIssues.mockReturnValue({
      issues: [],
      loading: true,
      error: null,
      fetchIssues: jest.fn()
    });

    render(
      <Router>
        <Dashboard />
      </Router>
    );

    // Check if loading spinner is displayed
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  test('displays error message', () => {
    // Override the error state
    useIssues.mockReturnValue({
      issues: [],
      loading: false,
      error: 'Failed to fetch issues',
      fetchIssues: jest.fn()
    });

    render(
      <Router>
        <Dashboard />
      </Router>
    );

    // Check if error message is displayed
    expect(screen.getByText('Failed to fetch issues')).toBeInTheDocument();
  });
});
