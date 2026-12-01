import React, { useState } from 'react';
import {
  BarChart3Icon,
  CalendarIcon,
  EditIcon,
  FolderIcon,
  MoreHorizontalIcon,
  TrashIcon,
} from 'lucide-react';

const ProjectCard = ({ project, onEdit, onDelete, onView }) => {
  const [showMenu, setShowMenu] = useState(false);
  const totalTasks = project.tasks?.length ?? project.total_tasks ?? 0;
  const completedTasks = project.tasks
    ? project.tasks.filter((task) => task.status === 'completed').length
    : project.completed_tasks ?? 0;
  const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const formatDate = (dateString) => {
    if (!dateString || Number.isNaN(new Date(dateString).getTime())) return 'Unknown date';

    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="project-card group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3 min-w-0">
          <div className="project-card-mark rounded-lg p-2">
            <FolderIcon className="project-card-icon h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <button
              type="button"
              className="project-card-title text-left text-lg font-medium transition-colors"
              onClick={() => onView(project)}
            >
              {project.name}
            </button>
            <p className="text-sm text-gray-500">
              Created {formatDate(project.created_at)}
            </p>
          </div>
        </div>

        <div className="relative">
          <button
            type="button"
            aria-label={`Actions for ${project.name}`}
            aria-expanded={showMenu}
            onClick={() => setShowMenu((open) => !open)}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
          >
            <MoreHorizontalIcon className="h-5 w-5" aria-hidden="true" />
          </button>

          {showMenu && (
            <div className="project-card-menu absolute right-0 top-full mt-1 w-44 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
              <button
                type="button"
                onClick={() => {
                  onEdit(project);
                  setShowMenu(false);
                }}
                className="w-full flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                <EditIcon className="h-4 w-4 mr-2" aria-hidden="true" />
                Edit project
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(project);
                  setShowMenu(false);
                }}
                className="w-full flex items-center px-3 py-2 text-sm text-red-700 hover:bg-red-50"
              >
                <TrashIcon className="h-4 w-4 mr-2" aria-hidden="true" />
                Delete project
              </button>
            </div>
          )}
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-5 line-clamp-2">
        {project.description || 'No description'}
      </p>

      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-700">Progress</span>
          <span className="text-sm text-gray-600 tabular-nums">{progress}%</span>
        </div>
        <div
          className="project-card-progress-track w-full rounded-full h-1.5"
          role="progressbar"
          aria-label={`${project.name} completion`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div
            className="project-card-progress-fill h-1.5 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
        <div>
          <div className="flex items-center gap-1.5 mb-1 text-gray-400">
            <BarChart3Icon className="h-4 w-4" aria-hidden="true" />
            <span className="text-xs text-gray-500">Tasks</span>
          </div>
          <p className="text-lg font-medium text-gray-900 tabular-nums">{totalTasks}</p>
        </div>
        <div>
          <div className="flex items-center gap-1.5 mb-1 text-gray-400">
            <CalendarIcon className="h-4 w-4" aria-hidden="true" />
            <span className="text-xs text-gray-500">Complete</span>
          </div>
          <p className="text-lg font-medium text-gray-900 tabular-nums">{completedTasks}</p>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
