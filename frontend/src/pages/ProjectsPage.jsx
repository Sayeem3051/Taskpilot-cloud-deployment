import React, { useState, useEffect } from 'react';
import { PlusIcon, FolderIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { projectsAPI } from '../services/api';
import Button from '../components/ui/Button';
import ProjectCard from '../components/projects/ProjectCard';
import ProjectModal from '../components/projects/ProjectModal';
import ProjectFilters from '../components/projects/ProjectFilters';
import DeleteProjectModal from '../components/projects/DeleteProjectModal';
import LoadingSpinner from '../components/LoadingSpinner';

const ProjectsPage = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalLoading, setModalLoading] = useState(false);
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('-created_at');
  const [filterBy, setFilterBy] = useState('all');

  // Fetch projects
  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await projectsAPI.getAll();
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Filter and sort projects
  useEffect(() => {
    let filtered = [...projects];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(project =>
        project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply category filter
    if (filterBy !== 'all') {
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      switch (filterBy) {
        case 'active':
          filtered = filtered.filter(project => {
            const completedTasks = project.tasks?.filter(task => task.status === 'completed').length || 0;
            const totalTasks = project.tasks?.length || 0;
            return totalTasks === 0 || completedTasks < totalTasks;
          });
          break;
        case 'completed':
          filtered = filtered.filter(project => {
            const completedTasks = project.tasks?.filter(task => task.status === 'completed').length || 0;
            const totalTasks = project.tasks?.length || 0;
            return totalTasks > 0 && completedTasks === totalTasks;
          });
          break;
        case 'recent':
          filtered = filtered.filter(project => new Date(project.created_at) > weekAgo);
          break;
      }
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case '-name':
          return b.name.localeCompare(a.name);
        case 'created_at':
          return new Date(a.created_at) - new Date(b.created_at);
        case '-created_at':
          return new Date(b.created_at) - new Date(a.created_at);
        case 'updated_at':
          return new Date(a.updated_at) - new Date(b.updated_at);
        case '-updated_at':
          return new Date(b.updated_at) - new Date(a.updated_at);
        default:
          return 0;
      }
    });

    setFilteredProjects(filtered);
  }, [projects, searchTerm, sortBy, filterBy]);

  // Handle create project
  const handleCreateProject = async (projectData) => {
    try {
      setModalLoading(true);
      const response = await projectsAPI.create(projectData);
      setProjects(prev => [response.data, ...prev]);
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating project:', error);
    } finally {
      setModalLoading(false);
    }
  };

  // Handle edit project
  const handleEditProject = async (projectData) => {
    try {
      setModalLoading(true);
      const response = await projectsAPI.update(selectedProject.id, projectData);
      setProjects(prev => prev.map(p => p.id === selectedProject.id ? response.data : p));
      setShowEditModal(false);
      setSelectedProject(null);
    } catch (error) {
      console.error('Error updating project:', error);
    } finally {
      setModalLoading(false);
    }
  };

  // Handle delete project
  const handleDeleteProject = async (projectId) => {
    try {
      setModalLoading(true);
      await projectsAPI.delete(projectId);
      setProjects(prev => prev.filter(p => p.id !== projectId));
      setShowDeleteModal(false);
      setSelectedProject(null);
    } catch (error) {
      console.error('Error deleting project:', error);
    } finally {
      setModalLoading(false);
    }
  };

  // Handle project actions
  const handleEditClick = (project) => {
    setSelectedProject(project);
    setShowEditModal(true);
  };

  const handleDeleteClick = (project) => {
    setSelectedProject(project);
    setShowDeleteModal(true);
  };

  const handleViewProject = (project) => {
    // Navigate to project detail view
    navigate(`/projects/${project.id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="projects-page space-y-6">
      {/* Header */}
      <div className="projects-page-heading flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
          <p className="text-gray-600 mt-1">
            Manage your projects and track progress
          </p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          icon={PlusIcon}
          variant="primary"
        >
          New Project
        </Button>
      </div>

      {/* Filters */}
      <div className="projects-page-filters">
        <ProjectFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          sortBy={sortBy}
          onSortChange={setSortBy}
          filterBy={filterBy}
          onFilterChange={setFilterBy}
        />
      </div>

      {/* Projects Grid */}
      {filteredProjects.length > 0 ? (
        <div className="projects-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
              onView={handleViewProject}
            />
          ))}
        </div>
      ) : (
        <div className="projects-empty-state text-center py-12">
          <FolderIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm || filterBy !== 'all' ? 'No projects found' : 'No projects yet'}
          </h3>
          <p className="text-gray-500 mb-6">
            {searchTerm || filterBy !== 'all' 
              ? 'Try adjusting your search or filter criteria.'
              : 'Get started by creating your first project.'
            }
          </p>
          {(!searchTerm && filterBy === 'all') && (
            <Button
              onClick={() => setShowCreateModal(true)}
              icon={PlusIcon}
              variant="primary"
            >
              Create Your First Project
            </Button>
          )}
        </div>
      )}

      {/* Modals */}
      <ProjectModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateProject}
        loading={modalLoading}
      />

      <ProjectModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedProject(null);
        }}
        onSubmit={handleEditProject}
        project={selectedProject}
        loading={modalLoading}
      />

      <DeleteProjectModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedProject(null);
        }}
        onConfirm={handleDeleteProject}
        project={selectedProject}
        loading={modalLoading}
      />
    </div>
  );
};

export default ProjectsPage;