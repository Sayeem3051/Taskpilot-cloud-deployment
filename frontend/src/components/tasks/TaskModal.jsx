import React, { useState, useEffect } from 'react';
import { XIcon } from 'lucide-react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import useForm, { validationRules } from '../../hooks/useForm';
import { projectsAPI } from '../../services/api';

const TaskModal = ({ isOpen, onClose, onSubmit, task = null, loading = false }) => {
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const isEditing = !!task;
  const initializedRef = React.useRef(false);
  
  const {
    values,
    errors,
    handleChange,
    handleBlur,
    validateForm,
    reset,
    setFieldValue,
  } = useForm(
    {
      title: '',
      description: '',
      project_id: '',
      priority: 'medium',
      status: 'todo',
      due_date: '',
    },
    {
      title: [validationRules.required, validationRules.minLength(3)],
      project_id: [validationRules.required],
      description: [validationRules.maxLength(1000)],
    }
  );

  // Initialize form when modal opens
  useEffect(() => {
    if (isOpen && !initializedRef.current) {
      if (task) {
        // Reset form with task data when editing
        reset({
          title: task.title || '',
          description: task.description || '',
          project_id: task.project_id?.toString() || '',
          priority: task.priority || 'medium',
          status: task.status || 'todo',
          due_date: task.due_date ? new Date(task.due_date).toISOString().split('T')[0] : '',
        });
      } else {
        // Reset form with empty data when creating
        reset({
          title: '',
          description: '',
          project_id: '',
          priority: 'medium',
          status: 'todo',
          due_date: '',
        });
      }
      initializedRef.current = true;
    } else if (!isOpen) {
      initializedRef.current = false;
    }
  }, [isOpen, task?.id, reset]);

  // Fetch projects when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchProjects();
    }
  }, [isOpen]);

  const fetchProjects = async () => {
    try {
      setLoadingProjects(true);
      const response = await projectsAPI.getAll();
      setProjects(response.data);
      
      // If creating a new task and only one project exists, auto-select it
      if (!isEditing && response.data.length === 1) {
        setFieldValue('project_id', response.data[0].id.toString());
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoadingProjects(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Convert project_id to number and format due_date
    const taskData = {
      ...values,
      project_id: parseInt(values.project_id),
      due_date: values.due_date ? new Date(values.due_date).toISOString() : null,
    };

    await onSubmit(taskData);
  };

  const handleClose = () => {
    reset();
    initializedRef.current = false;
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="flex min-h-screen items-center justify-center p-4">
        <div 
          className="dialog-backdrop task-modal-backdrop fixed inset-0 transition-opacity"
          onClick={handleClose}
        />
        
        {/* Modal */}
        <div className="dialog-panel relative bg-white rounded-xl shadow-xl max-w-lg w-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              {isEditing ? 'Edit Task' : 'Create New Task'}
            </h3>
            <button
              onClick={handleClose}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <XIcon className="h-5 w-5 text-gray-400" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Task Title */}
            <Input
              label="Task Title"
              name="title"
              type="text"
              value={values.title}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.title}
              placeholder="Enter task title"
              autoFocus
            />

            {/* Project Selection */}
            <div className="space-y-2">
              <label className="field-label" htmlFor="project_id">
                Project *
              </label>
              <select
                id="project_id"
                name="project_id"
                value={values.project_id}
                onChange={handleChange}
                onBlur={handleBlur}
                className="field-input"
                disabled={loadingProjects}
              >
                <option value="">Select a project</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
              {errors.project_id && (
                <p className="text-sm text-red-600">{errors.project_id}</p>
              )}
            </div>

            {/* Priority and Status */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="field-label" htmlFor="priority">
                  Priority
                </label>
                <select
                  id="priority"
                  name="priority"
                  value={values.priority}
                  onChange={handleChange}
                  className="field-input"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="field-label" htmlFor="status">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={values.status}
                  onChange={handleChange}
                  className="field-input"
                >
                  <option value="todo">To do</option>
                  <option value="in_progress">In progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            {/* Due Date */}
            <div className="space-y-2">
              <label className="field-label" htmlFor="due_date">
                Due Date
              </label>
              <div className="relative">
                <input
                  id="due_date"
                  type="date"
                  name="due_date"
                  value={values.due_date}
                  onChange={handleChange}
                  className="field-input"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="field-label" htmlFor="description">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={values.description}
                onChange={handleChange}
                onBlur={handleBlur}
                rows={4}
                className="field-input"
                placeholder="Enter task description (optional)"
              />
              {errors.description && (
                <p className="text-sm text-red-600">{errors.description}</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={loading}
              >
                {isEditing ? 'Update Task' : 'Create Task'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;