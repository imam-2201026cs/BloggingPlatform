import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const roleClass = user ? `badge-${user.role}` : '';

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">Ink<span>Flow</span></Link>

      <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
        Blog
      </NavLink>

      {user && (user.role === 'author' || user.role === 'admin') && (
        <NavLink to="/create" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          + Write
        </NavLink>
      )}

      {user && (
        <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Dashboard
        </NavLink>
      )}

      {user?.role === 'admin' && (
        <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Admin
        </NavLink>
      )}

      {user ? (
        <>
          <span className={`nav-badge ${roleClass}`}>{user.name.split(' ')[0]} · {user.role}</span>
          <button className="btn btn-outline btn-sm" onClick={handleLogout}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/login" className="nav-link">Login</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Join</Link>
        </>
      )}
    </nav>
  );
}
