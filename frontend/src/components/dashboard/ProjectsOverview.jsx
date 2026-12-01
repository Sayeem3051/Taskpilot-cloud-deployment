import React from 'react';
import { ArrowRightIcon, FolderIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const ProjectsOverview = ({ projects = [] }) => {
  const getProgress = (project) => {
    if (project.tasks?.length) {
      const completed = project.tasks.filter((task) => task.status === 'completed').length;
      return Math.round((completed / project.tasks.length) * 100);
    }

    if (!project.total_tasks) return 0;
    return Math.round(((project.completed_tasks || 0) / project.total_tasks) * 100);
  };

  const formatTimeAgo = (value) => {
    if (!value) return 'Unknown';

    const updatedAt = new Date(value);
    if (Number.isNaN(updatedAt.getTime())) return 'Unknown';

    const hours = Math.floor((Date.now() - updatedAt.getTime()) / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <section className="overview-panel">
      <div className="overview-header">
        <h2>Recent projects</h2>
        <Link to="/projects" className="overview-link">
          View all
          <ArrowRightIcon size={15} aria-hidden="true" />
        </Link>
      </div>

      <div className="project-list">
        {projects.slice(0, 3).map((project) => {
          const progress = getProgress(project);
          const totalTasks = project.tasks?.length ?? project.total_tasks ?? 0;
          const completedTasks = project.tasks
            ? project.tasks.filter((task) => task.status === 'completed').length
            : project.completed_tasks ?? 0;

          return (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="project-row"
            >
              <span className="project-mark" aria-hidden="true">
                <FolderIcon size={18} />
              </span>
              <span className="project-row-content">
                <span className="project-row-top">
                  <span className="project-row-title">{project.name}</span>
                  <span className="project-row-time">{formatTimeAgo(project.updated_at)}</span>
                </span>
                <span className="project-row-description">
                  {project.description || 'No description'}
                </span>
                <span className="project-progress-meta">
                  <span>{completedTasks} of {totalTasks} tasks complete</span>
                  <span>{progress}%</span>
                </span>
                <span
                  className="progress-track"
                  role="progressbar"
                  aria-label={`${project.name} completion`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                >
                  <span className="progress-fill" style={{ width: `${progress}%` }} />
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      {projects.length === 0 && (
        <div className="empty-state">
          <FolderIcon size={20} aria-hidden="true" />
          <p>No projects yet</p>
          <Link to="/projects" className="overview-link">Create a project</Link>
        </div>
      )}
    </section>
  );
};

export default ProjectsOverview;
