import React, { useState } from 'react';
import { ChevronDownIcon, CheckCircleIcon, ClockIcon, PlayIcon } from 'lucide-react';

const TaskStatusDropdown = ({ currentStatus, onStatusChange, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);

  const statusOptions = [
    {
      value: 'todo',
      label: 'To Do',
      icon: ClockIcon,
      className: 'text-gray-700 hover:bg-gray-50',
    },
    {
      value: 'in_progress',
      label: 'In Progress',
      icon: PlayIcon,
      className: 'text-blue-700 hover:bg-blue-50',
    },
    {
      value: 'completed',
      label: 'Completed',
      icon: CheckCircleIcon,
      className: 'text-green-700 hover:bg-green-50',
    },
  ];

  const currentStatusConfig = statusOptions.find(option => option.value === currentStatus);
  const CurrentIcon = currentStatusConfig?.icon || ClockIcon;

  const handleStatusSelect = (status) => {
    onStatusChange(status);
    setIsOpen(false);
  };

  if (disabled) {
    return (
      <div className="inline-flex items-center px-3 py-2 text-sm text-gray-500 bg-gray-100 rounded-lg">
        <CurrentIcon className="h-4 w-4 mr-2" />
        {currentStatusConfig?.label || 'To Do'}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
      >
        <CurrentIcon className="h-4 w-4 mr-2" />
        {currentStatusConfig?.label || 'To Do'}
        <ChevronDownIcon className="h-4 w-4 ml-2" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
          {statusOptions.map((option) => {
            const Icon = option.icon;
            const isSelected = option.value === currentStatus;
            
            return (
              <button
                key={option.value}
                onClick={() => handleStatusSelect(option.value)}
                className={`w-full flex items-center px-4 py-2 text-sm ${option.className} ${
                  isSelected ? 'bg-gray-100 font-medium' : ''
                }`}
              >
                <Icon className="h-4 w-4 mr-3" />
                {option.label}
                {isSelected && (
                  <CheckCircleIcon className="h-4 w-4 ml-auto text-blue-600" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TaskStatusDropdown;