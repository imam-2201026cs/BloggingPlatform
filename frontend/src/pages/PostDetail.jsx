import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { API, useAuth } from '../context/AuthContext';
import { formatDistanceToNow, format } from 'date-fns';

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [commenting, setCommenting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postRes, commentsRes] = await Promise.all([
          API.get(`/posts/${id}`),
          API.get(`/comments/post/${id}`)
        ]);
        setPost(postRes.data.post);
        setComments(commentsRes.data.comments);
      } catch (err) {
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommenting(true);
    try {
      const res = await API.post('/comments', { post_id: id, comment_text: commentText });
      setComments([res.data.comment, ...comments]);
      setCommentText('');
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding comment');
    } finally {
      setCommenting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await API.delete(`/comments/${commentId}`);
      setComments(comments.filter(c => c._id !== commentId));
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await API.delete(`/posts/${id}`);
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const canEdit = user && (user.role === 'admin' || (user.role === 'author' && post?.author_id?._id === user._id));

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;
  if (!post) return null;

  return (
    <div className="post-detail">
      {post.image_url && (
        <img src={post.image_url} alt={post.title} className="post-detail-hero"
          onError={e => e.target.style.display = 'none'} />
      )}

      <div className="flex justify-between items-center" style={{ marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.88rem', textDecoration: 'none' }}>
          ← Back to Journal
        </Link>
        {canEdit && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to={`/edit/${id}`} className="btn btn-outline btn-sm">Edit Post</Link>
            <button className="btn btn-danger btn-sm" onClick={handleDeletePost}>Delete</button>
          </div>
        )}
      </div>

      <h1 className="post-detail-title">{post.title}</h1>

      <div className="post-detail-meta">
        <span>By <strong>{post.author_id?.name}</strong></span>
        <span>·</span>
        <span>{format(new Date(post.createdAt), 'MMMM d, yyyy')}</span>
        {post.updatedAt !== post.createdAt && (
          <><span>·</span><span>Updated {formatDistanceToNow(new Date(post.updatedAt), { addSuffix: true })}</span></>
        )}
      </div>

      {post.summary && (
        <div className="post-summary-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span className="ai-badge">✦ AI Summary</span>
          </div>
          <p>{post.summary}</p>
        </div>
      )}

      {post.tags?.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          {post.tags.map(tag => <span key={tag} className="tag">#{tag}</span>)}
        </div>
      )}

      <div className="post-body">
        {post.body.split('\n').map((para, i) =>
          para.trim() ? <p key={i}>{para}</p> : <br key={i} />
        )}
      </div>

      {/* Comments Section */}
      <div className="comments-section">
        <h3 className="font-serif" style={{ fontSize: '1.3rem', marginBottom: '1.5rem' }}>
          Comments ({comments.length})
        </h3>

        {user ? (
          <form onSubmit={handleComment} style={{ marginBottom: '2rem' }}>
            <div className="form-group">
              <textarea
                className="form-textarea" placeholder="Share your thoughts…"
                style={{ minHeight: '100px' }}
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={commenting}>
              {commenting ? 'Posting…' : 'Post Comment'}
            </button>
          </form>
        ) : (
          <div style={{ marginBottom: '2rem', padding: '1rem', background: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <p className="text-muted text-sm">
              <Link to="/login" style={{ color: 'var(--accent)' }}>Sign in</Link> to leave a comment.
            </p>
          </div>
        )}

        {comments.length === 0 ? (
          <p className="text-muted text-sm">No comments yet. Be the first!</p>
        ) : (
          comments.map(comment => (
            <div key={comment._id} className="comment-item">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span className="comment-author">{comment.user_id?.name}</span>
                  <span style={{ marginLeft: '0.5rem' }} className={`nav-badge badge-${comment.user_id?.role}`}>
                    {comment.user_id?.role}
                  </span>
                </div>
                {user && (user._id === comment.user_id?._id || user.role === 'admin') && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleDeleteComment(comment._id)}>×</button>
                )}
              </div>
              <p className="comment-text">{comment.comment_text}</p>
              <p className="comment-date">{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
