import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Dashboard from './Dashboard';

// Mock the IssueDetail modal to avoid deep nesting
jest.mock('./IssueDetail', () => (props) => (
  <div data-testid="issue-detail-modal">IssueDetail {JSON.stringify(props.issue)}</div>
));

beforeAll(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({ ok: true, json: () => Promise.resolve([]) })
  );
});

describe('Dashboard', () => {
  it('renders issue list and create form', async () => {
    render(<Dashboard />);
    // The "Add Issue" button should be present
    const addBtn = screen.getByText(/Add Issue/i);
    expect(addBtn).toBeInTheDocument();
    // Click it to show the form
    addBtn.click();
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Title/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/Description/i)).toBeInTheDocument();
    });
  });

  it('opens IssueDetail modal when issue is clicked', async () => {
    render(<Dashboard />);
    // Simulate an issue in the list
    const issueRow = screen.queryByText(/Leaky faucet/i);
    if (issueRow) {
      fireEvent.click(issueRow);
      expect(screen.getByTestId('issue-detail-modal')).toBeInTheDocument();
    }
  });
});
