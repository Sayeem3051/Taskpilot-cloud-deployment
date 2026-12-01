import React, { useState } from 'react';
import { 
  MoreHorizontalIcon, 
  EditIcon, 
  TrashIcon, 
  UserIcon,
  FolderIcon
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import DueDateIndicator from './DueDateIndicator';
import { StatusSelector, PrioritySelector } from './TaskQuickActions';

const TaskCard = ({ task, onEdit, onDelete, onStatusChange, onPriorityChange, onView }) => {
  const [showMenu, setShowMenu] = useState(false);

  const handleStatusClick = (e) => {
    e.stopPropagation();
    const statusOrder = ['todo', 'in_progress', 'completed'];
    const currentIndex = statusOrder.indexOf(task.status);
    const nextStatus = statusOrder[(currentIndex + 1) % statusOrder.length];
    onStatusChange(task.id, nextStatus);
  };

  return (
    <div 
      className="task-card rounded-xl p-4 group cursor-pointer"
      onClick={() => onView(task)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 truncate mb-1">
            {task.title}
          </h3>
          {task.project && (
            <div className="flex items-center text-xs text-gray-500 mb-2">
              <FolderIcon className="h-3 w-3 mr-1" />
              {task.project.name || `Project ${task.project_id}`}
            </div>
          )}
        </div>
        
        <div className="relative ml-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-1 rounded-lg hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100"
          >
            <MoreHorizontalIcon className="h-4 w-4 text-gray-400" />
          </button>
          
          {showMenu && (
            <div className="task-card-menu absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(task);
                  setShowMenu(false);
                }}
                className="w-full flex items-center px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
              >
                <EditIcon className="h-3 w-3 mr-2" />
                Edit Task
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(task);
                  setShowMenu(false);
                }}
                className="w-full flex items-center px-3 py-2 text-xs text-red-600 hover:bg-red-50"
              >
                <TrashIcon className="h-3 w-3 mr-2" />
                Delete Task
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-gray-600 mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Status and Priority - Quick Actions */}
      <div className="flex items-center gap-2 mb-3">
        <StatusSelector 
          currentStatus={task.status}
          onStatusChange={(status) => onStatusChange(task.id, status)}
        />
        <PrioritySelector 
          currentPriority={task.priority}
          onPriorityChange={(priority) => onPriorityChange(task.id, priority)}
        />
      </div>

      {/* Due Date */}
      {task.due_date && (
        <div className="mb-3">
          <DueDateIndicator dueDate={task.due_date} size="sm" />
        </div>
      )}

      {/* Assignee */}
      {task.assignee && (
        <div className="flex items-center text-xs text-gray-500">
          <UserIcon className="h-3 w-3 mr-1" />
          <span>Assigned to {task.assignee.full_name || task.assignee.username}</span>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-3">
        <span className="text-xs text-gray-400">
          {new Date(task.created_at).toLocaleDateString()}
        </span>
        {task.completed_at && (
          <span className="text-xs text-green-600">
            Completed {new Date(task.completed_at).toLocaleDateString()}
          </span>
        )}
      </div>
    </div>
  );
};

export default TaskCard;