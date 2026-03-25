import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const Layout: React.FC = () => {
  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-brand">
          <span className="brand-icon">📚</span>
          <span>LMS Portal</span>
        </div>
        <ul className="nav-links">
          <li><NavLink to="/parents" className={({ isActive }) => isActive ? 'active' : ''}>Parents</NavLink></li>
          <li><NavLink to="/students" className={({ isActive }) => isActive ? 'active' : ''}>Students</NavLink></li>
          <li><NavLink to="/classes" className={({ isActive }) => isActive ? 'active' : ''}>Classes</NavLink></li>
          <li><NavLink to="/schedule" className={({ isActive }) => isActive ? 'active' : ''}>Schedule</NavLink></li>
          <li><NavLink to="/subscriptions" className={({ isActive }) => isActive ? 'active' : ''}>Subscriptions</NavLink></li>
        </ul>
      </nav>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
