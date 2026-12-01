import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeftIcon, 
  EditIcon, 
  TrashIcon, 
  PlusIcon,
  FolderIcon,
  CalendarIcon,
  UsersIcon,
  BarChart3Icon
} from 'lucide-react';
import { projectsAPI, tasksAPI } from '../services/api';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import TaskModal from '../components/tasks/TaskModal';
import ProjectModal from '../components/projects/ProjectModal';
import DeleteProjectModal from '../components/projects/DeleteProjectModal';

const ProjectDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalLoading, setModalLoading] = useState(false);
  
  // Modal states
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchProjectData();
  }, [id]);

  const fetchProjectData = async () => {
    try {
      setLoading(true);
      const [projectResponse, tasksResponse] = await Promise.all([
        projectsAPI.getById(id),
        tasksAPI.getAll({ project_id: id })
      ]);
      
      setProject(projectResponse.data);
      setTasks(tasksResponse.data);
    } catch (error) {
      console.error('Error fetching project data:', error);
      navigate('/projects'); // Redirect if project not found
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      setModalLoading(true);
      const response = await tasksAPI.create({
        ...taskData,
        project_id: parseInt(id)
      });
      setTasks(prev => [response.data, ...prev]);
      setShowTaskModal(false);
    } catch (error) {
      console.error('Error creating task:', error);
    } finally {
      setModalLoading(false);
    }
  };

  const handleEditProject = async (projectData) => {
    try {
      setModalLoading(true);
      const response = await projectsAPI.update(id, projectData);
      setProject(response.data);
      setShowEditModal(false);
    } catch (error) {
      console.error('Error updating project:', error);
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteProject = async () => {
    try {
      setModalLoading(true);
      await projectsAPI.delete(id);
      navigate('/projects');
    } catch (error) {
      console.error('Error deleting project:', error);
    } finally {
      setModalLoading(false);
    }
  };

  const getTaskStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(task => task.status === 'completed').length;
    const inProgress = tasks.filter(task => task.status === 'in_progress').length;
    const todo = tasks.filter(task => task.status === 'todo').length;
    
    return { total, completed, inProgress, todo };
  };

  const getProgressPercentage = () => {
    const stats = getTaskStats();
    if (stats.total === 0) return 0;
    return Math.round((stats.completed / stats.total) * 100);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'todo': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <FolderIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Project not found</h3>
        <Button onClick={() => navigate('/projects')} variant="primary">
          Back to Projects
        </Button>
      </div>
    );
  }

  const stats = getTaskStats();
  const progress = getProgressPercentage();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            onClick={() => navigate('/projects')}
            variant="ghost"
            icon={ArrowLeftIcon}
          >
            Back to Projects
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
            <p className="text-gray-600 mt-1">
              Created on {formatDate(project.created_at)}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            onClick={() => setShowTaskModal(true)}
            icon={PlusIcon}
            variant="primary"
          >
            New Task
          </Button>
          <Button
            onClick={() => setShowEditModal(true)}
            icon={EditIcon}
            variant="outline"
          >
            Edit
          </Button>
          <Button
            onClick={() => setShowDeleteModal(true)}
            icon={TrashIcon}
            variant="outline"
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Project Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Description */}
          <div className="lg:col-span-2">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
            <p className="text-gray-600">
              {project.description || 'No description provided for this project.'}
            </p>
          </div>
          
          {/* Stats */}
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Progress</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Completion</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                <p className="text-sm text-gray-500">Total Tasks</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                <p className="text-sm text-gray-500">Completed</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tasks */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Tasks</h3>
          <Button
            onClick={() => setShowTaskModal(true)}
            icon={PlusIcon}
            variant="outline"
            size="sm"
          >
            Add Task
          </Button>
        </div>
        
        {tasks.length > 0 ? (
          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{task.title}</h4>
                  {task.description && (
                    <p className="text-sm text-gray-500 mt-1">{task.description}</p>
                  )}
                  {task.due_date && (
                    <p className="text-xs text-gray-400 mt-1">
                      Due: {formatDate(task.due_date)}
                    </p>
                  )}
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 text-xs rounded-full border ${getPriorityColor(task.priority)}`}>
                    {task.priority}
                  </span>
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(task.status)}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <BarChart3Icon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">No tasks in this project yet</p>
            <Button
              onClick={() => setShowTaskModal(true)}
              icon={PlusIcon}
              variant="primary"
            >
              Create First Task
            </Button>
          </div>
        )}
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        onSubmit={handleCreateTask}
        loading={modalLoading}
      />

      <ProjectModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSubmit={handleEditProject}
        project={project}
        loading={modalLoading}
      />

      <DeleteProjectModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteProject}
        project={project}
        loading={modalLoading}
      />
    </div>
  );
};

export default ProjectDetailPage;