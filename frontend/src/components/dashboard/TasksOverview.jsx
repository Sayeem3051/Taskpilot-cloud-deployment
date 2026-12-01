import React from 'react';
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckSquareIcon,
  ClockIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const TasksOverview = ({ tasks = [] }) => {
  const statusDetails = {
    completed: { icon: CheckSquareIcon, label: 'Completed', className: 'is-completed' },
    in_progress: { icon: ClockIcon, label: 'In progress', className: 'is-in-progress' },
    todo: { icon: AlertCircleIcon, label: 'To do', className: '' },
  };

  const formatDueDate = (value) => {
    if (!value) return 'No due date';

    const dueDate = new Date(value);
    if (Number.isNaN(dueDate.getTime())) return 'Unknown due date';

    const days = Math.ceil((dueDate - new Date()) / (1000 * 60 * 60 * 24));
    if (days < 0) return 'Overdue';
    if (days === 0) return 'Due today';
    if (days === 1) return 'Due tomorrow';
    return `Due in ${days} days`;
  };

  return (
    <section className="overview-panel">
      <div className="overview-header">
        <h2>Tasks</h2>
        <Link to="/tasks" className="overview-link">
          View all
          <ArrowRightIcon size={15} aria-hidden="true" />
        </Link>
      </div>

      <div className="task-list">
        {tasks.slice(0, 4).map((task) => {
          const status = statusDetails[task.status] || statusDetails.todo;
          const StatusIcon = status.icon;
          const overdue = task.status !== 'completed'
            && task.due_date
            && new Date(task.due_date) < new Date();

          return (
            <article key={task.id} className="task-row">
              <span className={`task-status-mark ${status.className}`}>
                <StatusIcon size={15} aria-hidden="true" />
              </span>
              <span className="task-row-content">
                <span className="task-row-meta">
                  <span className="task-row-title">{task.title}</span>
                  <span className={`task-priority is-${task.priority || 'medium'}`}>
                    {task.priority || 'medium'}
                  </span>
                </span>
                <span className="task-row-meta">
                  <span>{status.label}</span>
                  <span className={`task-due${overdue ? ' is-overdue' : ''}`}>
                    {formatDueDate(task.due_date)}
                  </span>
                </span>
              </span>
            </article>
          );
        })}
      </div>

      {tasks.length === 0 && (
        <div className="empty-state">
          <CheckSquareIcon size={20} aria-hidden="true" />
          <p>No tasks yet</p>
          <Link to="/tasks" className="overview-link">Create a task</Link>
        </div>
      )}
    </section>
  );
};

export default TasksOverview;
