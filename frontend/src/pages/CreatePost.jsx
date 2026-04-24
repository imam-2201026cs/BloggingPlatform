import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../context/AuthContext';

export default function CreatePost() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', body: '', image_url: '', tags: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      const res = await API.post('/posts', { ...form, tags });
      navigate(`/post/${res.data.post._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="form-container" style={{ maxWidth: '800px' }}>
        <h2 className="form-title">Write a New Post</h2>
        <p className="text-muted text-sm" style={{ marginBottom: '1.5rem' }}>
          ✦ An AI-powered summary (~200 words) will be generated automatically when you publish.
        </p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-input" type="text" placeholder="A compelling headline…"
              value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Featured Image URL</label>
            <input className="form-input" type="url" placeholder="https://example.com/image.jpg"
              value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} />
            {form.image_url && (
              <img src={form.image_url} alt="Preview"
                style={{ marginTop: '0.75rem', width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border)' }}
                onError={e => e.target.style.display = 'none'}
              />
            )}
          </div>
          <div className="form-group">
            <label className="form-label">Body Content *</label>
            <textarea className="form-textarea" placeholder="Write your story…"
              style={{ minHeight: '300px' }}
              value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input className="form-input" type="text" placeholder="technology, design, culture"
              value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '✦ Generating AI Summary & Publishing…' : '✦ Publish Post'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
