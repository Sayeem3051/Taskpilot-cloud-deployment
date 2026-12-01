import React from 'react';
import {
  CheckCircleIcon,
  ClockIcon,
  FolderIcon,
  PlusIcon,
  UserPlusIcon,
} from 'lucide-react';

const RecentActivity = ({ activities = [] }) => {
  const getActivityIcon = (type) => {
    switch (type) {
      case 'task_completed':
        return CheckCircleIcon;
      case 'task_created':
        return PlusIcon;
      case 'project_created':
        return FolderIcon;
      case 'user_joined':
        return UserPlusIcon;
      default:
        return ClockIcon;
    }
  };

  const formatTimeAgo = (value) => {
    if (!value || Number.isNaN(new Date(value).getTime())) return 'Unknown time';

    const hours = Math.floor((Date.now() - new Date(value).getTime()) / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <section className="overview-panel">
      <div className="overview-header">
        <h2>Recent activity</h2>
      </div>

      <div className="activity-list">
        {activities.map((activity) => {
          const Icon = getActivityIcon(activity.type);

          return (
            <div key={activity.id} className="activity-row">
              <span className={`activity-mark${activity.type === 'task_completed' ? ' is-completed' : ''}`}>
                <Icon size={15} aria-hidden="true" />
              </span>
              <span className="activity-copy">
                <span className="activity-title">{activity.title}</span>
                {activity.description && (
                  <span className="activity-meta">{activity.description}</span>
                )}
                <span className="activity-meta">
                  {formatTimeAgo(activity.time)} · {activity.user}
                </span>
              </span>
            </div>
          );
        })}
      </div>

      {activities.length === 0 && (
        <div className="empty-state">
          <ClockIcon size={20} aria-hidden="true" />
          <p>No recent activity</p>
        </div>
      )}
    </section>
  );
};

export default RecentActivity;
