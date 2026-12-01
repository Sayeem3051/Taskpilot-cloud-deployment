import React from 'react';
import { CalendarIcon, AlertCircleIcon } from 'lucide-react';

const DueDateIndicator = ({ dueDate, size = 'md' }) => {
  if (!dueDate) return null;

  const formatDueDate = (date) => {
    const now = new Date();
    const due = new Date(date);
    const diffInDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
    
    if (diffInDays < 0) {
      return {
        text: `Overdue by ${Math.abs(diffInDays)} day${Math.abs(diffInDays) !== 1 ? 's' : ''}`,
        className: 'text-red-600 bg-red-50 border-red-200',
        icon: AlertCircleIcon,
        urgent: true,
      };
    }
    
    if (diffInDays === 0) {
      return {
        text: 'Due today',
        className: 'text-orange-600 bg-orange-50 border-orange-200',
        icon: AlertCircleIcon,
        urgent: true,
      };
    }
    
    if (diffInDays === 1) {
      return {
        text: 'Due tomorrow',
        className: 'text-yellow-600 bg-yellow-50 border-yellow-200',
        icon: CalendarIcon,
        urgent: false,
      };
    }
    
    if (diffInDays <= 7) {
      return {
        text: `Due in ${diffInDays} days`,
        className: 'text-blue-600 bg-blue-50 border-blue-200',
        icon: CalendarIcon,
        urgent: false,
      };
    }
    
    return {
      text: due.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: due.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      }),
      className: 'text-gray-600 bg-gray-50 border-gray-200',
      icon: CalendarIcon,
      urgent: false,
    };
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

  const dueDateInfo = formatDueDate(dueDate);
  const Icon = dueDateInfo.icon;

  return (
    <span className={`inline-flex items-center rounded-full border font-medium ${dueDateInfo.className} ${sizeClasses[size]}`}>
      <Icon className={`mr-1 ${iconSizes[size]} ${dueDateInfo.urgent ? 'animate-pulse' : ''}`} />
      {dueDateInfo.text}
    </span>
  );
};

export default DueDateIndicator;