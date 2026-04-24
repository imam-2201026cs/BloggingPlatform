import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API, useAuth } from '../context/AuthContext';

export default function EditPost() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', body: '', image_url: '', tags: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    API.get(`/posts/${id}`)
      .then(res => {
        const p = res.data.post;
        // Check permission
        if (user?.role !== 'admin' && p.author_id?._id !== user?._id) {
          navigate('/');
          return;
        }
        setForm({ title: p.title, body: p.body, image_url: p.image_url || '', tags: (p.tags || []).join(', ') });
      })
      .catch(() => navigate('/'))
      .finally(() => setFetching(false));
  }, [id, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      await API.put(`/posts/${id}`, { ...form, tags });
      navigate(`/post/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update post');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="loading-screen"><div className="spinner"></div></div>;

  return (
    <div className="page-container">
      <div className="form-container" style={{ maxWidth: '800px' }}>
        <h2 className="form-title">Edit Post</h2>
        <p className="text-muted text-sm" style={{ marginBottom: '1.5rem' }}>
          ✦ If you update the body, an AI summary will be regenerated automatically.
        </p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-input" type="text"
              value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Featured Image URL</label>
            <input className="form-input" type="url"
              value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Body Content *</label>
            <textarea className="form-textarea" style={{ minHeight: '300px' }}
              value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input className="form-input" type="text"
              value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving…' : 'Save Changes'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => navigate(`/post/${id}`)}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
