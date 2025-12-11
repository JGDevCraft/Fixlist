import { create } from 'zustand';
import { commentsAPI } from '../services/api';

export const useComments = create((set, get) => ({
  comments: {},
  loading: false,
  error: null,

  // Fetch comments for an issue
  fetchComments: async (issueId) => {
    set({ loading: true, error: null });
    try {
      const comments = await commentsAPI.getAll(issueId);
      set(state => ({
        comments: {
          ...state.comments,
          [issueId]: comments
        },
        error: null
      }));
      return comments;
    } catch (error) {
      set({ error: error.message || 'Failed to fetch comments' });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  // Add a comment to an issue
  addComment: async (issueId, content) => {
    set({ loading: true, error: null });
    try {
      const newComment = await commentsAPI.create(issueId, content);
      set(state => ({
        comments: {
          ...state.comments,
          [issueId]: [
            ...(state.comments[issueId] || []),
            newComment
          ]
        },
        error: null
      }));
      return newComment;
    } catch (error) {
      set({ error: error.message || 'Failed to add comment' });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  // Update a comment
  updateComment: async (commentId, content) => {
    set({ loading: true, error: null });
    try {
      const updatedComment = await commentsAPI.update(commentId, content);
      
      // Find which issue this comment belongs to
      const issueId = Object.keys(get().comments).find(issueId => 
        get().comments[issueId].some(c => c.id === commentId)
      );

      if (issueId) {
        set(state => ({
          comments: {
            ...state.comments,
            [issueId]: state.comments[issueId].map(comment => 
              comment.id === commentId ? updatedComment : comment
            )
          },
          error: null
        }));
      }
      
      return updatedComment;
    } catch (error) {
      set({ error: error.message || 'Failed to update comment' });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  // Delete a comment
  deleteComment: async (commentId) => {
    set({ loading: true, error: null });
    try {
      await commentsAPI.delete(commentId);
      
      // Find and remove the comment from state
      const issueId = Object.keys(get().comments).find(issueId => 
        get().comments[issueId].some(c => c.id === commentId)
      );

      if (issueId) {
        set(state => ({
          comments: {
            ...state.comments,
            [issueId]: state.comments[issueId].filter(
              comment => comment.id !== commentId
            )
          },
          error: null
        }));
      }
    } catch (error) {
      set({ error: error.message || 'Failed to delete comment' });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  // Clear comments for a specific issue
  clearComments: (issueId) => {
    set(state => {
      const newComments = { ...state.comments };
      delete newComments[issueId];
      return { comments: newComments };
    });
  },
}));
