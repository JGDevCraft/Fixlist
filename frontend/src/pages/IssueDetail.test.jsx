import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import IssueDetail from './IssueDetail';

const mockIssue = {
  id: 1,
  title: 'Leaky faucet',
  description: 'The kitchen faucet is leaking.',
  category: 'Plumbing',
  urgency: 'High',
  dueDate: '2025-07-15T00:00:00.000Z',
  status: 'OPEN',
  assignedTo: 'user1',
  photoUrl: '',
};

describe('IssueDetail Modal', () => {
  it('renders issue details', () => {
    render(<IssueDetail issue={mockIssue} onClose={() => {}} />);
    expect(screen.getByText('Leaky faucet')).toBeInTheDocument();
    expect(screen.getByText('Plumbing | Urgency: High')).toBeInTheDocument();
    expect(screen.getByText('The kitchen faucet is leaking.')).toBeInTheDocument();
    expect(screen.getByText(/Status:/)).toBeInTheDocument();
    expect(screen.getByText(/Assigned To:/)).toBeInTheDocument();
    expect(screen.getByText(/Due:/)).toBeInTheDocument();
  });

  it('enters edit mode and updates fields', async () => {
    render(<IssueDetail issue={mockIssue} onClose={() => {}} />);
    fireEvent.click(screen.getByText('Edit'));
    const titleInput = screen.getByPlaceholderText('Title');
    fireEvent.change(titleInput, { target: { value: 'Fixed faucet' } });
    expect(titleInput.value).toBe('Fixed faucet');
  });

  it('shows and cancels delete confirmation', async () => {
    window.confirm = jest.fn(() => false);
    render(<IssueDetail issue={mockIssue} onClose={() => {}} />);
    fireEvent.click(screen.getByText('Delete'));
    expect(window.confirm).toHaveBeenCalled();
  });

  it('shows comments section', () => {
    render(<IssueDetail issue={mockIssue} onClose={() => {}} />);
    expect(screen.getByText('Comments')).toBeInTheDocument();
  });
});
