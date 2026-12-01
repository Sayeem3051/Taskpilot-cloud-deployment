import React, { useState } from 'react';
import { CheckIcon, ChevronDownIcon } from 'lucide-react';

const StatusSelector = ({ currentStatus, onStatusChange, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const options = [
    { value: 'todo', label: 'To do' },
    { value: 'in_progress', label: 'In progress' },
    { value: 'completed', label: 'Completed' },
  ];
  const current = options.find((option) => option.value === currentStatus) || options[0];

  const selectStatus = (value) => {
    if (value !== currentStatus) onStatusChange(value);
    setIsOpen(false);
  };

  return (
    <div className="selector-control">
      <button
        type="button"
        className={`selector-trigger status-trigger status-${current.value}`}
        aria-expanded={isOpen}
        disabled={disabled}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className={`selector-dot status-${current.value}`} aria-hidden="true" />
        {current.label}
        {!disabled && <ChevronDownIcon size={13} aria-hidden="true" />}
      </button>
      {isOpen && !disabled && (
        <>
          <button
            type="button"
            className="selector-backdrop"
            aria-label="Close status menu"
            onClick={() => setIsOpen(false)}
          />
          <div className="selector-menu" role="menu" aria-label="Task status">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                role="menuitem"
                className="selector-menu-item"
                onClick={() => selectStatus(option.value)}
              >
                <span className={`selector-dot status-${option.value}`} aria-hidden="true" />
                <span>{option.label}</span>
                {option.value === current.value && <CheckIcon size={14} aria-hidden="true" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const PrioritySelector = ({ currentPriority, onPriorityChange, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const options = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' },
  ];
  const current = options.find((option) => option.value === currentPriority) || options[1];

  const selectPriority = (value) => {
    if (value !== currentPriority) onPriorityChange(value);
    setIsOpen(false);
  };

  return (
    <div className="selector-control">
      <button
        type="button"
        className={`selector-trigger priority-trigger priority-${current.value}`}
        aria-expanded={isOpen}
        disabled={disabled}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className={`priority-mark priority-${current.value}`} aria-hidden="true" />
        {current.label}
        {!disabled && <ChevronDownIcon size={13} aria-hidden="true" />}
      </button>
      {isOpen && !disabled && (
        <>
          <button
            type="button"
            className="selector-backdrop"
            aria-label="Close priority menu"
            onClick={() => setIsOpen(false)}
          />
          <div className="selector-menu" role="menu" aria-label="Task priority">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                role="menuitem"
                className="selector-menu-item"
                onClick={() => selectPriority(option.value)}
              >
                <span className={`priority-mark priority-${option.value}`} aria-hidden="true" />
                <span>{option.label}</span>
                {option.value === current.value && <CheckIcon size={14} aria-hidden="true" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export { StatusSelector, PrioritySelector };

export const TaskQuickActions = ({
  task,
  onStatusChange,
  onPriorityChange,
  onEdit,
  onDelete,
  disabled = false,
}) => (
  <div className="flex items-center gap-2 p-3 bg-gray-50 border-t">
    <div className="flex items-center gap-2 flex-1">
      <StatusSelector
        currentStatus={task.status}
        onStatusChange={(status) => onStatusChange(task.id, status)}
        disabled={disabled}
      />
      <PrioritySelector
        currentPriority={task.priority}
        onPriorityChange={(priority) => onPriorityChange(task.id, priority)}
        disabled={disabled}
      />
    </div>
    <div className="flex items-center gap-1">
      <button type="button" onClick={() => onEdit(task)} disabled={disabled} className="quick-action-text">
        Edit
      </button>
      <button type="button" onClick={() => onDelete(task)} disabled={disabled} className="quick-action-text is-danger">
        Delete
      </button>
    </div>
  </div>
);
