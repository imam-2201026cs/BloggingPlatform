import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { API, useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';

export default function Home() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [searchInput, setSearchInput] = useState(search);
  const page = Number(searchParams.get('page') || 1);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get('/posts', { params: { page, limit: 6, search } });
      setPosts(res.data.posts);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setSearchParams(searchInput ? { search: searchInput, page: 1 } : { page: 1 });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await API.delete(`/posts/${id}`);
      fetchPosts();
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  const canEdit = (post) =>
    user && (user.role === 'admin' || (user.role === 'author' && post.author_id?._id === user._id));

  return (
    <div className="page-container">
      <div className="page-header flex justify-between items-center" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">The Journal</h1>
          <p className="page-subtitle">Ideas, stories, and perspectives — AI-summarized for you</p>
        </div>
        {user && (user.role === 'author' || user.role === 'admin') && (
          <Link to="/create" className="btn btn-primary">✦ Write Post</Link>
        )}
      </div>

      <form className="search-bar" onSubmit={handleSearch}>
        <input
          className="search-input"
          placeholder="Search posts by title, content, or summary…"
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">Search</button>
        {search && (
          <button type="button" className="btn btn-outline" onClick={() => {
            setSearch(''); setSearchInput(''); setSearchParams({});
          }}>Clear</button>
        )}
      </form>

      {loading ? (
        <div className="empty-state"><div className="spinner" style={{ margin: '0 auto' }}></div></div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">✦</div>
          <p>No posts found{search ? ` for "${search}"` : ''}.</p>
          {user && (user.role === 'author' || user.role === 'admin') && (
            <Link to="/create" className="btn btn-primary" style={{ marginTop: '1rem' }}>Write the first post</Link>
          )}
        </div>
      ) : (
        <>
          <div className="posts-grid">
            {posts.map(post => (
              <article key={post._id} className="card post-card">
                <div className="post-card-image">
                  {post.image_url
                    ? <img src={post.image_url} alt={post.title} onError={e => { e.target.style.display = 'none'; }} />
                    : <span>✦</span>
                  }
                </div>
                <div className="post-card-body">
                  <Link to={`/post/${post._id}`} className="post-card-title">{post.title}</Link>
                  {post.summary && (
                    <p className="post-card-summary">{post.summary}</p>
                  )}
                  <div className="post-card-meta">
                    <span>{post.author_id?.name}</span>
                    <span>·</span>
                    <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
                    {post.summary && <span className="ai-badge">✦ AI Summary</span>}
                    {canEdit(post) && (
                      <div className="post-card-actions">
                        <Link to={`/edit/${post._id}`} className="btn btn-outline btn-sm">Edit</Link>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(post._id)}>Del</button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                className="page-btn"
                disabled={page <= 1}
                onClick={() => setSearchParams({ page: page - 1, ...(search && { search }) })}
              >‹</button>
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`page-btn ${p === page ? 'active' : ''}`}
                  onClick={() => setSearchParams({ page: p, ...(search && { search }) })}
                >{p}</button>
              ))}
              <button
                className="page-btn"
                disabled={page >= pagination.pages}
                onClick={() => setSearchParams({ page: page + 1, ...(search && { search }) })}
              >›</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
