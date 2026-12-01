import React from 'react';
import { AlertTriangleIcon, XIcon } from 'lucide-react';
import Button from '../ui/Button';

const DeleteProjectModal = ({ isOpen, onClose, onConfirm, project, loading = false }) => {
  if (!isOpen || !project) return null;

  const handleConfirm = () => {
    onConfirm(project.id);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="flex min-h-screen items-center justify-center p-4">
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        />
        
        {/* Modal */}
        <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-red-50 rounded-lg mr-3">
                <AlertTriangleIcon className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                Delete Project
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <XIcon className="h-5 w-5 text-gray-400" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            <p className="text-gray-600 mb-4">
              Are you sure you want to delete <strong>"{project.name}"</strong>? 
              This action cannot be undone and will permanently delete:
            </p>
            
            <ul className="list-disc list-inside text-sm text-gray-600 mb-6 space-y-1">
              <li>The project and all its data</li>
              <li>All tasks associated with this project</li>
              <li>All project history and comments</li>
            </ul>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-red-800">
                <strong>Warning:</strong> This action is permanent and cannot be reversed.
              </p>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                onClick={handleConfirm}
                loading={loading}
              >
                Delete Project
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteProjectModal;