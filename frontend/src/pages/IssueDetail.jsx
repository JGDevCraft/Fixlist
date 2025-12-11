import React, { useEffect, useState } from 'react';
import { useAuth } from '../store/auth.js';

export default function IssueDetail({ issue, onClose }) {
  const { token, user } = useAuth();
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [edit, setEdit] = useState({
    title: issue.title || '',
    description: issue.description || '',
    category: issue.category || '',
    urgency: issue.urgency || 'Low',
    dueDate: issue.dueDate ? issue.dueDate.slice(0,10) : '',
    status: issue.status || 'OPEN',
    assignedTo: issue.assignedTo || '',
    photoUrl: issue.photoUrl || '',
  });

  useEffect(() => {
    setEdit({
      title: issue.title || '',
      description: issue.description || '',
      category: issue.category || '',
      urgency: issue.urgency || 'Low',
      dueDate: issue.dueDate ? issue.dueDate.slice(0,10) : '',
      status: issue.status || 'OPEN',
      assignedTo: issue.assignedTo || '',
      photoUrl: issue.photoUrl || '',
    });
  }, [issue]);

  useEffect(() => {
    async function fetchComments() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/issues/${issue.id}/comments`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch comments');
        setComments(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchComments();
  }, [issue.id, token]);

  const handleComment = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`/api/issues/${issue.id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: comment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add comment');
      setComments([...comments, data]);
      setComment('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditChange = (e) => {
    setEdit({ ...edit, [e.target.name]: e.target.value });
  };

  // Quick field update (status, dueDate, assignedTo)
  const handleSaveQuick = async (field, value) => {
    setError('');
    try {
      setEdit(edit => ({ ...edit, [field]: value }));
      const res = await fetch(`/api/issues/${issue.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...edit, [field]: value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update');
      // Optionally update parent/dashboard UI here
      window.location.reload();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete issue
  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this issue?')) return;
    setError('');
    try {
      const res = await fetch(`/api/issues/${issue.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete issue');
      onClose();
      window.location.reload();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSave = async () => {
    setError('');
    try {
      const res = await fetch(`/api/issues/${issue.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(edit),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update issue');
      setEditMode(false);
      // Optionally update parent/dashboard UI here (emit event or reload)
      window.location.reload(); // Quick MVP: reload to reflect changes
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white rounded shadow p-6 w-full max-w-lg relative">
        <button className="absolute top-2 right-2 text-gray-500" onClick={onClose}>
          &times;
        </button>
        {editMode ? (
          <>
            <input
              name="title"
              value={edit.title}
              onChange={handleEditChange}
              className="w-full border px-2 py-1 rounded mb-2 font-bold text-xl"
              placeholder="Title"
            />
            <input
              name="category"
              value={edit.category}
              onChange={handleEditChange}
              className="w-full border px-2 py-1 rounded mb-2"
              placeholder="Category"
            />
            <select
              name="urgency"
              value={edit.urgency}
              onChange={handleEditChange}
              className="w-full border px-2 py-1 rounded mb-2"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
            <textarea
              name="description"
              value={edit.description}
              onChange={handleEditChange}
              className="w-full border px-2 py-1 rounded mb-2"
              placeholder="Description"
            />
            <input
              type="date"
              name="dueDate"
              value={edit.dueDate}
              onChange={handleEditChange}
              className="w-full border px-2 py-1 rounded mb-2"
            />
            <select
              name="status"
              value={edit.status}
              onChange={handleEditChange}
              className="w-full border px-2 py-1 rounded mb-2"
            >
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="CLOSED">Closed</option>
            </select>
            <input
              name="assignedTo"
              value={edit.assignedTo}
              onChange={handleEditChange}
              className="w-full border px-2 py-1 rounded mb-2"
              placeholder="Assignee User ID"
            />
            <input
              name="photoUrl"
              value={edit.photoUrl}
              onChange={handleEditChange}
              className="w-full border px-2 py-1 rounded mb-2"
              placeholder="Photo URL (optional)"
            />
            <div className="flex gap-2 mb-4">
              <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={handleSave} type="button">
                Save
              </button>
              <button className="bg-gray-300 px-3 py-1 rounded" onClick={() => setEditMode(false)} type="button">
                Cancel
              </button>
            </div>
          </>
        ) : (
          <>
            <h3 className="text-xl font-bold mb-2">{issue.title}</h3>
            <div className="text-gray-600 mb-2">{issue.category} | Urgency: {issue.urgency}</div>
            <div className="mb-2">{issue.description}</div>
            <div className="mb-2 text-xs text-gray-500 flex items-center gap-2">
              Status:
              <select
                value={edit.status}
                onChange={e => handleSaveQuick('status', e.target.value)}
                className="border px-1 py-0.5 rounded text-xs"
              >
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
            <div className="mb-2 text-xs text-gray-500 flex items-center gap-2">
              Due:
              <input
                type="date"
                value={edit.dueDate}
                onChange={e => handleSaveQuick('dueDate', e.target.value)}
                className="border px-1 py-0.5 rounded text-xs"
              />
            </div>
            <div className="mb-2 text-xs text-gray-500 flex items-center gap-2">
              Assigned To:
              <input
                value={edit.assignedTo}
                onChange={e => handleSaveQuick('assignedTo', e.target.value)}
                className="border px-1 py-0.5 rounded text-xs"
                placeholder="Assignee User ID"
              />
            </div>
            {issue.photoUrl && (
              <img src={issue.photoUrl} alt="Issue" className="mb-2 max-h-32 rounded" />
            )}
            <div className="flex gap-2 mb-4">
              <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={() => setEditMode(true)}>
                Edit
              </button>
              <button className="bg-red-500 text-white px-3 py-1 rounded" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </>
        )}
        <h4 className="font-semibold mt-4 mb-2">Comments</h4>
        {loading ? (
          <div className="text-gray-500">Loading comments...</div>
        ) : comments.length === 0 ? (
          <div className="text-gray-400 italic mb-2">No comments yet.</div>
        ) : (
          <ul className="mb-2 max-h-40 overflow-y-auto">
            {comments.map((c) => (
              <li key={c.id} className="py-1 border-b last:border-b-0 text-sm">
                <span className="font-semibold">{c.user?.name || 'User'}: </span>
                {c.content}
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={handleComment} className="flex gap-2 mt-2">
          <input
            className="border px-2 py-1 rounded flex-1"
            placeholder="Add a comment..."
            value={comment}
            onChange={e => setComment(e.target.value)}
            required
          />
          <button className="bg-blue-600 text-white px-3 py-1 rounded" type="submit">
            Send
          </button>
        </form>
        {error && <div className="text-red-600 text-sm mt-2">{error}</div>}
      </div>
    </div>
  );
}
