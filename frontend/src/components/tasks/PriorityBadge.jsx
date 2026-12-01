import React from 'react';
import { AlertTriangleIcon, ArrowUpIcon, MinusIcon, ArrowDownIcon } from 'lucide-react';

const PriorityBadge = ({ priority, size = 'md' }) => {
  const getPriorityConfig = (priority) => {
    switch (priority) {
      case 'urgent':
        return {
          label: 'Urgent',
          icon: AlertTriangleIcon,
          className: 'bg-red-100 text-red-800 border-red-200',
        };
      case 'high':
        return {
          label: 'High',
          icon: ArrowUpIcon,
          className: 'bg-orange-100 text-orange-800 border-orange-200',
        };
      case 'medium':
        return {
          label: 'Medium',
          icon: MinusIcon,
          className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        };
      case 'low':
      default:
        return {
          label: 'Low',
          icon: ArrowDownIcon,
          className: 'bg-green-100 text-green-800 border-green-200',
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

  const config = getPriorityConfig(priority);
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center rounded-full border font-medium ${config.className} ${sizeClasses[size]}`}>
      <Icon className={`mr-1 ${iconSizes[size]}`} />
      {config.label}
    </span>
  );
};

export default PriorityBadge;