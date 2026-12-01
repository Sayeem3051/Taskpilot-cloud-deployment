import React from 'react';
import { ArrowUpRightIcon, CheckSquareIcon, FolderPlusIcon } from 'lucide-react';

const QuickActions = ({ onCreateProject, onCreateTask }) => {
  const actions = [
    {
      title: 'New project',
      description: 'Organize related work',
      icon: FolderPlusIcon,
      onClick: onCreateProject,
    },
    {
      title: 'New task',
      description: 'Add a next step',
      icon: CheckSquareIcon,
      onClick: onCreateTask,
    },
  ];

  return (
    <section className="overview-panel">
      <div className="overview-header">
        <h2>Quick actions</h2>
      </div>
      <div className="quick-action-list">
        {actions.map((action) => (
          <button
            key={action.title}
            type="button"
            onClick={action.onClick}
            className="quick-action"
          >
            <span className="quick-action-icon">
              <action.icon size={17} aria-hidden="true" />
            </span>
            <span className="quick-action-copy">
              <span className="quick-action-title">{action.title}</span>
              <span className="quick-action-description">{action.description}</span>
            </span>
            <ArrowUpRightIcon size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
};

export default QuickActions;
