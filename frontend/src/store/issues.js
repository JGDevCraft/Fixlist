import { create } from 'zustand';
import { issuesAPI } from '../services/api';

export const useIssues = create((set, get) => ({
  issues: [],
  currentIssue: null,
  loading: false,
  error: null,

  // Fetch all issues
  fetchIssues: async () => {
    set({ loading: true, error: null });
    try {
      const issues = await issuesAPI.getAll();
      set({ issues, error: null });
      return issues;
    } catch (error) {
      set({ error: error.message || 'Failed to fetch issues' });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  // Get a single issue by ID
  fetchIssue: async (id) => {
    set({ loading: true, error: null });
    try {
      const issue = await issuesAPI.getById(id);
      set({ currentIssue: issue, error: null });
      return issue;
    } catch (error) {
      set({ error: error.message || 'Failed to fetch issue' });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  // Create a new issue
  createIssue: async (issueData) => {
    set({ loading: true, error: null });
    try {
      const newIssue = await issuesAPI.create(issueData);
      set(state => ({
        issues: [newIssue, ...state.issues],
        error: null
      }));
      return newIssue;
    } catch (error) {
      set({ error: error.message || 'Failed to create issue' });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  // Update an existing issue
  updateIssue: async (id, updates) => {
    set({ loading: true, error: null });
    try {
      const updatedIssue = await issuesAPI.update(id, updates);
      set(state => ({
        issues: state.issues.map(issue => 
          issue.id === id ? updatedIssue : issue
        ),
        currentIssue: state.currentIssue?.id === id ? updatedIssue : state.currentIssue,
        error: null
      }));
      return updatedIssue;
    } catch (error) {
      set({ error: error.message || 'Failed to update issue' });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  // Delete an issue
  deleteIssue: async (id) => {
    set({ loading: true, error: null });
    try {
      await issuesAPI.delete(id);
      set(state => ({
        issues: state.issues.filter(issue => issue.id !== id),
        currentIssue: state.currentIssue?.id === id ? null : state.currentIssue,
        error: null
      }));
    } catch (error) {
      set({ error: error.message || 'Failed to delete issue' });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  // Upload a photo for an issue
  uploadIssuePhoto: async (file) => {
    set({ loading: true, error: null });
    try {
      const { filePath } = await issuesAPI.uploadPhoto(file);
      return filePath;
    } catch (error) {
      set({ error: error.message || 'Failed to upload photo' });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  // Clear the current issue from state
  clearCurrentIssue: () => {
    set({ currentIssue: null });
  },
}));
