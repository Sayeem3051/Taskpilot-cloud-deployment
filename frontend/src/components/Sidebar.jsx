import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  HomeIcon, 
  FolderIcon, 
  CheckSquareIcon, 
  UserIcon,
  MenuIcon,
  XIcon,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Projects', href: '/projects', icon: FolderIcon },
  { name: 'Tasks', href: '/tasks', icon: CheckSquareIcon },
  { name: 'Profile', href: '/profile', icon: UserIcon },
];

const Sidebar = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <div className="brand-mark" aria-hidden="true">
            <CheckSquareIcon size={18} strokeWidth={1.8} />
          </div>
          <span className="brand-name">TaskPilot</span>
          <button
            type="button"
            className="sidebar-close"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          >
            <XIcon size={18} />
          </button>
        </div>

        <p className="sidebar-section-label">Workspace</p>
        <nav className="sidebar-nav">
          {navigation.map(({ name, href, icon: Icon }) => (
            <NavLink
              key={name}
              to={href}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`}
            >
              <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
              <span>{name}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="sidebar-mobile-trigger">
        <button
          type="button"
          className="sidebar-trigger"
          aria-label="Open navigation"
          aria-expanded={sidebarOpen}
          onClick={() => setSidebarOpen(true)}
        >
          <MenuIcon size={20} />
        </button>
      </div>
    </>
  );
};

export default Sidebar;