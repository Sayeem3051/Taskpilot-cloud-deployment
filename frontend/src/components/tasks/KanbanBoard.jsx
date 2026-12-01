import React, { useState } from 'react';
import {
  CalendarIcon,
  CheckSquareIcon,
  EditIcon,
  FolderIcon,
  MoreHorizontalIcon,
  PlusIcon,
  TrashIcon,
  UserIcon,
} from 'lucide-react';
import TaskCard from './TaskCard';
import Button from '../ui/Button';
import { StatusSelector, PrioritySelector } from './TaskQuickActions';

const playStatusSound = (status) => {
  const AudioContextConstructor = window.AudioContext;
  if (!AudioContextConstructor) return;

  const audioContext = new AudioContextConstructor();
  const frequencies = status === 'completed'
    ? [659.25, 783.99, 987.77]
    : [440, 554.37];

  frequencies.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const startTime = audioContext.currentTime + index * 0.075;

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.045, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.19);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.2);

    if (index === frequencies.length - 1) {
      oscillator.addEventListener('ended', () => {
        void audioContext.close();
      }, { once: true });
    }
  });
};

const KanbanBoard = ({ 
  tasks, 
  onTaskMove, 
  onTaskEdit, 
  onTaskDelete, 
  onTaskView, 
  onCreateTask,
  onStatusChange,
  onPriorityChange 
}) => {
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  // Group tasks by status
  const columns = {
    todo: {
      id: 'todo',
      title: 'To Do',
      color: 'bg-gray-50 border-gray-200',
      headerColor: 'bg-gray-100',
      tasks: tasks.filter(task => task.status === 'todo')
    },
    in_progress: {
      id: 'in_progress',
      title: 'In Progress',
      color: 'bg-blue-50 border-blue-200 kanban-progress-column',
      headerColor: 'bg-blue-100 kanban-progress-header',
      tasks: tasks.filter(task => task.status === 'in_progress')
    },
    completed: {
      id: 'completed',
      title: 'Completed',
      color: 'bg-green-50 border-green-200',
      headerColor: 'bg-green-100',
      tasks: tasks.filter(task => task.status === 'completed')
    }
  };

  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target.outerHTML);
    e.dataTransfer.setDragImage(e.target, 0, 0);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (e, columnId) => {
    e.preventDefault();
    setDragOverColumn(columnId);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    // Only clear if we're leaving the column entirely
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragOverColumn(null);
    }
  };

  const handleDrop = (e, columnId) => {
    e.preventDefault();
    setDragOverColumn(null);
    
    if (draggedTask && draggedTask.status !== columnId) {
      onTaskMove(draggedTask.id, columnId);
      if (columnId === 'in_progress' || columnId === 'completed') {
        playStatusSound(columnId);
      }
    }
    setDraggedTask(null);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setDragOverColumn(null);
  };

  const KanbanColumn = ({ column }) => (
    <div className={`flex-1 min-w-80 ${column.color} border rounded-lg`}>
      {/* Column Header */}
      <div className={`${column.headerColor} p-4 rounded-t-lg border-b`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h3 className="font-semibold text-gray-900">{column.title}</h3>
            <span className="bg-white text-gray-600 text-xs px-2 py-1 rounded-full">
              {column.tasks.length}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            icon={PlusIcon}
            onClick={() => onCreateTask(column.id)}
            className="text-gray-600 hover:text-gray-900"
          >
            Add
          </Button>
        </div>
      </div>

      {/* Column Content */}
      <div
        className={`p-4 min-h-96 transition-colors ${
          dragOverColumn === column.id ? 'bg-blue-100' : ''
        }`}
        onDragOver={handleDragOver}
        onDragEnter={(e) => handleDragEnter(e, column.id)}
        onDragLeave={handleDragLeave}
        onDrop={(e) => handleDrop(e, column.id)}
      >
        <div className="space-y-3">
          {column.tasks.map((task) => (
            <KanbanTaskCard
              key={task.id}
              task={task}
              onEdit={onTaskEdit}
              onDelete={onTaskDelete}
              onView={onTaskView}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onStatusChange={onStatusChange}
              onPriorityChange={onPriorityChange}
              isDragging={draggedTask?.id === task.id}
            />
          ))}
        </div>

        {/* Empty State */}
        {column.tasks.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <CheckSquareIcon className="h-5 w-5 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm">No tasks in {column.title.toLowerCase()}</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCreateTask(column.id)}
              className="mt-2 text-gray-600 hover:text-gray-900"
            >
              Add first task
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex gap-6 overflow-x-auto pb-6">
      {Object.values(columns).map(column => (
        <KanbanColumn key={column.id} column={column} />
      ))}
    </div>
  );
};

// Specialized task card for Kanban board
const KanbanTaskCard = ({ task, onEdit, onDelete, onView, onDragStart, onDragEnd, onStatusChange, onPriorityChange, isDragging }) => {
  const [showMenu, setShowMenu] = useState(false);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'border-l-red-500 bg-red-50';
      case 'high': return 'border-l-orange-500 bg-orange-50';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50';
      case 'low': return 'border-l-green-500 bg-green-50';
      default: return 'border-l-gray-500 bg-gray-50';
    }
  };

  const formatDate = (dateString, taskStatus) => {
    if (!dateString) return null;
    
    // Don't show due date warnings for completed tasks
    if (taskStatus === 'completed') {
      const date = new Date(dateString);
      return { 
        text: `Was due ${date.toLocaleDateString()}`, 
        color: 'text-gray-500' 
      };
    }
    
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = date - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { text: `${Math.abs(diffDays)}d overdue`, color: 'text-red-600' };
    if (diffDays === 0) return { text: 'Due today', color: 'text-orange-600' };
    if (diffDays === 1) return { text: 'Due tomorrow', color: 'text-yellow-600' };
    return { text: `Due in ${diffDays}d`, color: 'text-gray-600' };
  };

  const dueDate = formatDate(task.due_date, task.status);

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onDragEnd={onDragEnd}
      className={`bg-white rounded-lg border-l-4 shadow-sm hover:shadow-md transition-all duration-200 cursor-move ${
        getPriorityColor(task.priority)
      } ${isDragging ? 'opacity-50 transform rotate-2 scale-105' : ''}`}
      onClick={() => onView(task)}
    >
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <h4 className="font-medium text-gray-900 text-sm line-clamp-2 flex-1">
            {task.title}
          </h4>
          <div className="relative ml-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1 rounded hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100"
            >
              <MoreHorizontalIcon className="h-4 w-4 text-gray-400" />
            </button>
            
            {showMenu && (
              <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(task);
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                >
                  <EditIcon className="h-3 w-3 mr-2" />
                  Edit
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
                  Delete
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

        {/* Project */}
        {task.project && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
            <FolderIcon size={13} aria-hidden="true" />
            {task.project.name}
          </div>
        )}

        {/* Due Date */}
        {dueDate && (
          <div className={`flex items-center gap-1.5 text-xs ${dueDate.color} mb-2`}>
            <CalendarIcon size={13} aria-hidden="true" />
            {dueDate.text}
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <StatusSelector 
              currentStatus={task.status}
              onStatusChange={(status) => onStatusChange(task.id, status)}
            />
            <PrioritySelector 
              currentPriority={task.priority}
              onPriorityChange={(priority) => onPriorityChange(task.id, priority)}
            />
          </div>
          
          {task.assignee && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <UserIcon size={13} aria-hidden="true" />
              {task.assignee.full_name || task.assignee.username}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KanbanBoard;