import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ChevronDownIcon, LogOutIcon, UserIcon } from 'lucide-react';
import AnimatedThemeToggleButton from './ui/AnimatedThemeToggleButton';

const Header = ({ theme, onThemeToggle }) => {
  const { user, logout } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const { pathname } = useLocation();

  const pageTitle = pathname.startsWith('/projects/')
    ? 'Project details'
    : pathname.slice(1).replace(/^./, (letter) => letter.toUpperCase()) || 'Dashboard';
  const initials = user?.full_name
    ? user.full_name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
    : 'TP';

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
  };

  return (
    <header className="topbar">
      <div className="topbar-breadcrumb" aria-label="Breadcrumb">
        <span>TaskPilot</span>
        <span className="breadcrumb-divider">/</span>
        <span className="breadcrumb-current">{pageTitle}</span>
      </div>

      <div className="topbar-actions">
        <AnimatedThemeToggleButton theme={theme} onToggle={onThemeToggle} />
        <div className="topbar-account" ref={menuRef}>
          <button
            type="button"
            className="account-trigger"
            aria-expanded={userMenuOpen}
            aria-haspopup="menu"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
          >
            <span className="account-avatar" aria-hidden="true">{initials}</span>
            <span className="account-name">{user?.full_name || 'Account'}</span>
            <ChevronDownIcon size={16} aria-hidden="true" />
          </button>

          {userMenuOpen && (
            <div className="account-menu" role="menu">
              <div className="account-menu-profile">
                <p>{user?.full_name}</p>
                <span>{user?.email}</span>
              </div>
              <Link
                to="/profile"
                role="menuitem"
                className="account-menu-item"
                onClick={() => setUserMenuOpen(false)}
              >
                <UserIcon size={16} aria-hidden="true" />
                Your profile
              </Link>
              <button
                type="button"
                className="account-menu-item"
                role="menuitem"
                onClick={handleLogout}
              >
                <LogOutIcon size={16} aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;