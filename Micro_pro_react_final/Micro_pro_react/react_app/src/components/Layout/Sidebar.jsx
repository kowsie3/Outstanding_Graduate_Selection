// src/components/Layout/Sidebar.jsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = ({ adminLoggedIn }) => {
  const location = useLocation();

  const studentMenu = [
    { path: '/', icon: '🏠', label: 'Home' },
    { path: '/student-details', icon: '👤', label: 'Student Details' },
    { path: '/activities', icon: '📝', label: 'Activities' },
    { path: '/dashboard', icon: '📊', label: 'Dashboard' }
  ];

  const adminMenu = [
    { path: '/', icon: '🏠', label: 'Home' },
    { path: '/admin-review', icon: '📋', label: 'Review Panel' },
    { path: '/dashboard', icon: '📊', label: 'Dashboard' }
  ];

  const menuItems = adminLoggedIn ? adminMenu : studentMenu;

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h5 className="text-center mb-0 py-3 border-bottom">
          {adminLoggedIn ? 'Admin Panel' : 'Student Panel'}
        </h5>
      </div>
      <ul className="sidebar-menu">
        {menuItems.map((item) => (
          <li key={item.path} className="sidebar-item">
            <Link 
              to={item.path} 
              className={`sidebar-link ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span className="sidebar-label">{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="sidebar-footer p-3 border-top">
        <small className="text-muted">
          {adminLoggedIn ? 'Administrator Mode' : 'Student Mode'}
        </small>
      </div>
    </div>
  );
};

export default Sidebar;