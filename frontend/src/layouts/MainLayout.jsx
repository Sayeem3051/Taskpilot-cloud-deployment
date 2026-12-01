import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

const MainLayout = ({ theme, onThemeToggle }) => {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <Header theme={theme} onThemeToggle={onThemeToggle} />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;