import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API, useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';

export default function Dashboard() {
  const { user } = useAuth();
  const [myPosts, setMyPosts] = useState([]);
  const [myComments, setMyComments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const promises = [];
        if (user.role === 'author' || user.role === 'admin') {
          promises.push(API.get('/posts', { params: { author: user._id, limit: 20 } }));
        }
        const results = await Promise.all(promises);
        if (results[0]) setMyPosts(results[0].data.posts);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await API.delete(`/posts/${id}`);
      setMyPosts(myPosts.filter(p => p._id !== id));
    } catch (err) { alert('Error deleting'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">My Dashboard</h1>
        <p className="page-subtitle">Manage your content and activity</p>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-value">{myPosts.length}</div>
          <div className="stat-label">Posts Published</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--author-color)' }}>{user.role}</div>
          <div className="stat-label">Your Role</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {myPosts.filter(p => p.summary).length}
          </div>
          <div className="stat-label">AI Summaries Generated</div>
        </div>
      </div>

      {(user.role === 'author' || user.role === 'admin') && (
        <>
          <div className="flex justify-between items-center" style={{ marginBottom: '1rem' }}>
            <h2 className="font-serif" style={{ fontSize: '1.3rem' }}>Your Posts</h2>
            <Link to="/create" className="btn btn-primary btn-sm">+ New Post</Link>
          </div>
          {myPosts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">✦</div>
              <p>You haven't written any posts yet.</p>
              <Link to="/create" className="btn btn-primary" style={{ marginTop: '1rem' }}>Write your first post</Link>
            </div>
          ) : (
            <div className="card" style={{ overflow: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>AI Summary</th>
                    <th>Published</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {myPosts.map(post => (
                    <tr key={post._id}>
                      <td>
                        <Link to={`/post/${post._id}`} style={{ color: 'var(--text)', textDecoration: 'none', fontWeight: 500 }}>
                          {post.title}
                        </Link>
                      </td>
                      <td>
                        {post.summary
                          ? <span className="ai-badge">✦ Generated</span>
                          : <span className="text-muted text-sm">—</span>
                        }
                      </td>
                      <td className="text-muted text-sm">
                        {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <Link to={`/edit/${post._id}`} className="btn btn-outline btn-sm">Edit</Link>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(post._id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {user.role === 'viewer' && (
        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            As a Viewer, you can read all posts and leave comments. Want to publish?
          </p>
          <p className="text-sm text-muted">Ask an admin to upgrade your role to Author.</p>
        </div>
      )}
    </div>
  );
}
