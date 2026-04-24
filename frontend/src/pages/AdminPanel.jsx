import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [tab, setTab] = useState('users');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [usersRes, postsRes, commentsRes] = await Promise.all([
          API.get('/users'),
          API.get('/posts', { params: { limit: 50 } }),
          API.get('/comments/all')
        ]);
        setUsers(usersRes.data.users);
        setPosts(postsRes.data.posts);
        setComments(commentsRes.data.comments);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await API.put(`/users/${userId}/role`, { role: newRole });
      setUsers(users.map(u => u._id === userId ? res.data.user : u));
    } catch (err) { alert('Error updating role'); }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await API.delete(`/posts/${postId}`);
      setPosts(posts.filter(p => p._id !== postId));
    } catch (err) { alert('Error'); }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await API.delete(`/comments/${commentId}`);
      setComments(comments.filter(c => c._id !== commentId));
    } catch (err) { alert('Error'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;

  const tabs = ['users', 'posts', 'comments'];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Admin Panel</h1>
        <p className="page-subtitle">Manage users, posts, and comments</p>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-value">{users.length}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{posts.length}</div>
          <div className="stat-label">Total Posts</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{comments.length}</div>
          <div className="stat-label">Total Comments</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {posts.filter(p => p.summary).length}
          </div>
          <div className="stat-label">AI Summaries</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1px' }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{
              background: 'none', border: 'none', padding: '0.6rem 1.2rem', cursor: 'pointer',
              color: tab === t ? 'var(--accent)' : 'var(--text-muted)',
              borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
              fontFamily: 'var(--font-sans)', fontWeight: 500, fontSize: '0.9rem', textTransform: 'capitalize',
              marginBottom: '-1px'
            }}>
            {t} ({t === 'users' ? users.length : t === 'posts' ? posts.length : comments.length})
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="card" style={{ overflow: 'auto' }}>
          <table className="table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Change Role</th></tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 500 }}>{u.name}</td>
                  <td className="text-muted text-sm">{u.email}</td>
                  <td><span className={`nav-badge badge-${u.role}`}>{u.role}</span></td>
                  <td className="text-muted text-sm">{formatDistanceToNow(new Date(u.createdAt), { addSuffix: true })}</td>
                  <td>
                    <select className="form-select" style={{ padding: '0.3rem 0.6rem', fontSize: '0.82rem' }}
                      value={u.role} onChange={e => handleRoleChange(u._id, e.target.value)}>
                      <option value="viewer">viewer</option>
                      <option value="author">author</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'posts' && (
        <div className="card" style={{ overflow: 'auto' }}>
          <table className="table">
            <thead>
              <tr><th>Title</th><th>Author</th><th>AI Summary</th><th>Created</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {posts.map(p => (
                <tr key={p._id}>
                  <td>
                    <Link to={`/post/${p._id}`} style={{ color: 'var(--text)', textDecoration: 'none', fontWeight: 500 }}>
                      {p.title.length > 45 ? p.title.slice(0, 45) + '…' : p.title}
                    </Link>
                  </td>
                  <td className="text-muted text-sm">{p.author_id?.name}</td>
                  <td>{p.summary ? <span className="ai-badge">✦ Yes</span> : <span className="text-muted text-sm">—</span>}</td>
                  <td className="text-muted text-sm">{formatDistanceToNow(new Date(p.createdAt), { addSuffix: true })}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link to={`/edit/${p._id}`} className="btn btn-outline btn-sm">Edit</Link>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeletePost(p._id)}>Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'comments' && (
        <div className="card" style={{ overflow: 'auto' }}>
          <table className="table">
            <thead>
              <tr><th>Comment</th><th>By</th><th>Post</th><th>Date</th><th>Action</th></tr>
            </thead>
            <tbody>
              {comments.map(c => (
                <tr key={c._id}>
                  <td className="text-sm" style={{ maxWidth: '260px' }}>
                    {c.comment_text.length > 80 ? c.comment_text.slice(0, 80) + '…' : c.comment_text}
                  </td>
                  <td className="text-muted text-sm">{c.user_id?.name}</td>
                  <td className="text-sm">
                    <Link to={`/post/${c.post_id?._id}`} style={{ color: 'var(--accent)', textDecoration: 'none' }}>
                      {c.post_id?.title?.slice(0, 30)}…
                    </Link>
                  </td>
                  <td className="text-muted text-sm">{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteComment(c._id)}>Del</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
