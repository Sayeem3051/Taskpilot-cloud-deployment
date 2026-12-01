import React, { useState, useEffect } from 'react';
import { PlusIcon, CheckSquareIcon, GridIcon, ColumnsIcon } from 'lucide-react';
import { tasksAPI } from '../services/api';
import Button from '../components/ui/Button';
import TaskCard from '../components/tasks/TaskCard';
import TaskModal from '../components/tasks/TaskModal';
import TaskFilters from '../components/tasks/TaskFilters';
import KanbanBoard from '../components/tasks/KanbanBoard';
import LoadingSpinner from '../components/LoadingSpinner';

const TasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalLoading, setModalLoading] = useState(false);
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('-created_at');
  const [filterBy, setFilterBy] = useState('all');
  
  // View states
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'grid'
  const [defaultStatus, setDefaultStatus] = useState('todo');

  // Fetch tasks
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await tasksAPI.getAll();
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Filter and sort tasks
  useEffect(() => {
    let filtered = [...tasks];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.project?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (filterBy !== 'all') {
      switch (filterBy) {
        case 'todo':
          filtered = filtered.filter(task => task.status === 'todo');
          break;
        case 'in_progress':
          filtered = filtered.filter(task => task.status === 'in_progress');
          break;
        case 'completed':
          filtered = filtered.filter(task => task.status === 'completed');
          break;
        case 'my_tasks':
          // This would need user context to filter by current user
          break;
        case 'overdue':
          const now = new Date();
          filtered = filtered.filter(task => 
            task.due_date && new Date(task.due_date) < now && task.status !== 'completed'
          );
          break;
      }
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case '-title':
          return b.title.localeCompare(a.title);
        case 'created_at':
          return new Date(a.created_at) - new Date(b.created_at);
        case '-created_at':
          return new Date(b.created_at) - new Date(a.created_at);
        case 'due_date':
          if (!a.due_date && !b.due_date) return 0;
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return new Date(a.due_date) - new Date(b.due_date);
        case '-due_date':
          if (!a.due_date && !b.due_date) return 0;
          if (!a.due_date) return -1;
          if (!b.due_date) return 1;
          return new Date(b.due_date) - new Date(a.due_date);
        case 'priority':
          const priorityOrder = { low: 1, medium: 2, high: 3 };
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        case '-priority':
          const priorityOrderDesc = { low: 3, medium: 2, high: 1 };
          return priorityOrderDesc[a.priority] - priorityOrderDesc[b.priority];
        default:
          return 0;
      }
    });

    setFilteredTasks(filtered);
  }, [tasks, searchTerm, sortBy, filterBy]);

  // Handle create task
  const handleCreateTask = async (taskData) => {
    try {
      setModalLoading(true);
      const response = await tasksAPI.create(taskData);
      setTasks(prev => [response.data, ...prev]);
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating task:', error);
    } finally {
      setModalLoading(false);
    }
  };

  // Handle edit task
  const handleEditTask = async (taskData) => {
    try {
      setModalLoading(true);
      const response = await tasksAPI.update(selectedTask.id, taskData);
      setTasks(prev => prev.map(t => t.id === selectedTask.id ? response.data : t));
      setShowEditModal(false);
      setSelectedTask(null);
    } catch (error) {
      console.error('Error updating task:', error);
    } finally {
      setModalLoading(false);
    }
  };

  // Handle delete task
  const handleDeleteTask = async (taskId) => {
    try {
      await tasksAPI.delete(taskId);
      setTasks(prev => prev.filter(t => t.id !== taskId));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  // Handle status change
  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const response = await tasksAPI.update(taskId, { 
        status: newStatus,
        completed_at: newStatus === 'completed' ? new Date().toISOString() : null
      });
      setTasks(prev => prev.map(t => t.id === taskId ? response.data : t));
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  // Handle priority change
  const handlePriorityChange = async (taskId, newPriority) => {
    try {
      const response = await tasksAPI.update(taskId, { priority: newPriority });
      setTasks(prev => prev.map(t => t.id === taskId ? response.data : t));
    } catch (error) {
      console.error('Error updating task priority:', error);
    }
  };

  // Handle task move (for Kanban)
  const handleTaskMove = async (taskId, newStatus) => {
    try {
      // Optimistically update the UI
      setTasks(prev => prev.map(t => 
        t.id === taskId 
          ? { ...t, status: newStatus, completed_at: newStatus === 'completed' ? new Date().toISOString() : null }
          : t
      ));
      
      // Update on server
      await tasksAPI.update(taskId, { 
        status: newStatus,
        completed_at: newStatus === 'completed' ? new Date().toISOString() : null
      });
    } catch (error) {
      console.error('Error moving task:', error);
      // Revert on error
      fetchTasks();
    }
  };

  // Handle create task with default status
  const handleCreateTaskWithStatus = (status = 'todo') => {
    setDefaultStatus(status);
    setShowCreateModal(true);
  };

  // Handle task actions
  const handleEditClick = (task) => {
    setSelectedTask(task);
    setShowEditModal(true);
  };

  const handleDeleteClick = (task) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      handleDeleteTask(task.id);
    }
  };

  const handleViewTask = (task) => {
    // Could navigate to task detail view or open in modal
    console.log('View task:', task);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
          <p className="text-gray-600 mt-1">
            Manage your tasks and track progress
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {/* View Toggle */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <ColumnsIcon className="h-4 w-4 mr-2" />
              Kanban
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <GridIcon className="h-4 w-4 mr-2" />
              Grid
            </button>
          </div>
          
          <Button
            onClick={() => setShowCreateModal(true)}
            icon={PlusIcon}
            variant="primary"
          >
            New Task
          </Button>
        </div>
      </div>

      {/* Filters - Only show for grid view */}
      {viewMode === 'grid' && (
        <TaskFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          sortBy={sortBy}
          onSortChange={setSortBy}
          filterBy={filterBy}
          onFilterChange={setFilterBy}
          projectFilter="all"
          onProjectFilterChange={() => {}}
          statusFilter="all"
          onStatusFilterChange={() => {}}
          priorityFilter="all"
          onPriorityFilterChange={() => {}}
          projects={[]}
        />
      )}

      {/* Tasks Content */}
      {viewMode === 'kanban' ? (
        /* Kanban Board */
        <KanbanBoard
          tasks={filteredTasks}
          onTaskMove={handleTaskMove}
          onTaskEdit={handleEditClick}
          onTaskDelete={handleDeleteClick}
          onTaskView={handleViewTask}
          onCreateTask={handleCreateTaskWithStatus}
          onStatusChange={handleStatusChange}
          onPriorityChange={handlePriorityChange}
        />
      ) : (
        /* Grid View */
        filteredTasks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={handleEditClick}
                onDelete={handleDeleteClick}
                onStatusChange={handleStatusChange}
                onPriorityChange={handlePriorityChange}
                onView={handleViewTask}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <CheckSquareIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm || filterBy !== 'all' ? 'No tasks found' : 'No tasks yet'}
            </h3>
            <p className="text-gray-500 mb-6">
              {searchTerm || filterBy !== 'all' 
                ? 'Try adjusting your search or filter criteria.'
                : 'Get started by creating your first task.'
              }
            </p>
            {(!searchTerm && filterBy === 'all') && (
              <Button
                onClick={() => setShowCreateModal(true)}
                icon={PlusIcon}
                variant="primary"
              >
                Create Your First Task
              </Button>
            )}
          </div>
        )
      )}

      {/* Modals */}
      <TaskModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateTask}
        loading={modalLoading}
      />

      <TaskModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedTask(null);
        }}
        onSubmit={handleEditTask}
        task={selectedTask}
        loading={modalLoading}
      />
    </div>
  );
};

export default TasksPage;