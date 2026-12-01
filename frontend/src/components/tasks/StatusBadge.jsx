import React from 'react';
import { CheckCircleIcon, ClockIcon, PlayIcon } from 'lucide-react';

const StatusBadge = ({ status, size = 'md' }) => {
  const getStatusConfig = (status) => {
    switch (status) {
      case 'completed':
        return {
          label: 'Completed',
          icon: CheckCircleIcon,
          className: 'bg-green-100 text-green-800 border-green-200',
        };
      case 'in_progress':
        return {
          label: 'In Progress',
          icon: PlayIcon,
          className: 'bg-blue-100 text-blue-800 border-blue-200',
        };
      case 'todo':
      default:
        return {
          label: 'To Do',
          icon: ClockIcon,
          className: 'bg-gray-100 text-gray-800 border-gray-200',
        };
    }
  };

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center rounded-full border font-medium ${config.className} ${sizeClasses[size]}`}>
      <Icon className={`mr-1 ${iconSizes[size]}`} />
      {config.label}
    </span>
  );
};

export default StatusBadge;