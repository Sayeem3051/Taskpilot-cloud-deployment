import React from 'react';
import { XIcon } from 'lucide-react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import useForm, { validationRules } from '../../hooks/useForm';

const ProjectModal = ({ isOpen, onClose, onSubmit, project = null, loading = false }) => {
  const isEditing = !!project;
  const initializedRef = React.useRef(false);
  
  const {
    values,
    errors,
    handleChange,
    handleBlur,
    validateForm,
    reset,
  } = useForm(
    {
      name: '',
      description: '',
    },
    {
      name: [validationRules.required, validationRules.minLength(3)],
      description: [validationRules.maxLength(500)],
    }
  );

  React.useEffect(() => {
    if (isOpen && !initializedRef.current) {
      if (project) {
        // Reset form with project data when editing
        reset({
          name: project.name || '',
          description: project.description || '',
        });
      } else {
        // Reset form with empty data when creating
        reset({
          name: '',
          description: '',
        });
      }
      initializedRef.current = true;
    } else if (!isOpen) {
      initializedRef.current = false;
    }
  }, [isOpen, project?.id, reset]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    await onSubmit(values);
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
          className="dialog-backdrop fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={handleClose}
        />
        
        {/* Modal */}
        <div className="dialog-panel relative bg-white rounded-xl shadow-xl max-w-md w-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              {isEditing ? 'Edit Project' : 'Create New Project'}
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
            <Input
              label="Project Name"
              name="name"
              type="text"
              value={values.name}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.name}
              placeholder="Enter project name"
              autoFocus
            />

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
                placeholder="Enter project description (optional)"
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
                {isEditing ? 'Update Project' : 'Create Project'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProjectModal;