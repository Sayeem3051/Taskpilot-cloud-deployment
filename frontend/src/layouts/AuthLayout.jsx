import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CheckCircleIcon, CheckSquareIcon, FolderIcon } from 'lucide-react';
import AnimatedThemeToggleButton from '../components/ui/AnimatedThemeToggleButton';

const AuthLayout = ({ theme, onThemeToggle }) => {
  const { pathname } = useLocation();
  const isRegister = pathname.endsWith('/register');

  return (
    <div className="auth-shell">
      <div className="auth-layout">
        <section className="auth-primary">
          <div className="auth-brand">
            <div className="auth-brand-identity">
              <span className="brand-mark" aria-hidden="true">
                <CheckSquareIcon size={18} strokeWidth={1.8} />
              </span>
              <span className="brand-name">TaskPilot</span>
            </div>
            <AnimatedThemeToggleButton theme={theme} onToggle={onThemeToggle} />
          </div>

          <div className="auth-main">
            <div className="auth-intro">
              <p className="auth-eyebrow">Project and task management</p>
              <h1>{isRegister ? 'Give your team a clearer plan' : 'Pick up where your work left off'}</h1>
              <p>Keep projects organized and make the next task easy to see.</p>
            </div>
            <div className="auth-form-card">
              <Outlet />
            </div>
          </div>

          <p className="auth-footer">A steady place to move work forward</p>
        </section>

        <aside className="auth-aside" aria-label="How TaskPilot organizes work">
          <div className="auth-aside-content">
            <p className="auth-aside-eyebrow">From plan to progress</p>
            <h2>Make the work visible</h2>
            <p className="auth-aside-description">
              Group related work, focus on the next task, and keep progress in view.
            </p>

            <div className="auth-sequence">
              <div className="auth-sequence-item">
                <span className="auth-sequence-icon"><FolderIcon size={18} /></span>
                <span className="auth-sequence-step">01</span>
                <span className="auth-sequence-name">Projects</span>
              </div>
              <div className="auth-sequence-item">
                <span className="auth-sequence-icon"><CheckSquareIcon size={18} /></span>
                <span className="auth-sequence-step">02</span>
                <span className="auth-sequence-name">Tasks</span>
              </div>
              <div className="auth-sequence-item">
                <span className="auth-sequence-icon"><CheckCircleIcon size={18} /></span>
                <span className="auth-sequence-step">03</span>
                <span className="auth-sequence-name">Progress</span>
              </div>
            </div>

            <div className="auth-aside-rule" />
            <p className="auth-aside-note">One view for what’s planned, in progress, and done</p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default AuthLayout;