import React, { useState, useEffect } from 'react';
import { projectsAPI, tasksAPI } from '../services/api';
import StatsCard from '../components/dashboard/StatsCard';
import QuickActions from '../components/dashboard/QuickActions';
import RecentActivity from '../components/dashboard/RecentActivity';
import ProjectsOverview from '../components/dashboard/ProjectsOverview';
import TasksOverview from '../components/dashboard/TasksOverview';
import TaskModal from '../components/tasks/TaskModal';
import ProjectModal from '../components/projects/ProjectModal';

const DashboardPage = () => {
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
  });
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch projects and tasks in parallel
        const [projectsResponse, tasksResponse] = await Promise.all([
          projectsAPI.getAll(),
          tasksAPI.getAll(),
        ]);

        const projectsData = projectsResponse.data;
        const tasksData = tasksResponse.data;

        setProjects(projectsData);
        setTasks(tasksData);

        // Generate recent activities from projects and tasks
        const recentActivities = generateRecentActivities(projectsData, tasksData);
        setActivities(recentActivities);

        // Calculate stats
        const completedTasks = tasksData.filter(task => task.status === 'completed').length;
        const inProgressTasks = tasksData.filter(task => task.status === 'in_progress').length;

        setStats({
          totalProjects: projectsData.length,
          totalTasks: tasksData.length,
          completedTasks,
          inProgressTasks,
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Generate recent activities from projects and tasks
  const generateRecentActivities = (projects, tasks) => {
    const activities = [];

    // Add recent project creations
    projects.forEach(project => {
      activities.push({
        id: `project-${project.id}`,
        type: 'project_created',
        title: 'Created new project',
        description: project.name,
        time: project.created_at,
        user: 'You',
      });
    });

    // Add recent task completions
    tasks
      .filter(task => task.status === 'completed' && task.completed_at)
      .forEach(task => {
        activities.push({
          id: `task-${task.id}`,
          type: 'task_completed',
          title: `Completed "${task.title}"`,
          description: task.project?.name ? `in ${task.project.name}` : '',
          time: task.completed_at,
          user: 'You',
        });
      });

    // Add recent task creations
    tasks
      .filter(task => task.status !== 'completed')
      .forEach(task => {
        activities.push({
          id: `task-created-${task.id}`,
          type: 'task_created',
          title: `Created task "${task.title}"`,
          description: task.project?.name ? `in ${task.project.name}` : '',
          time: task.created_at,
          user: 'You',
        });
      });

    // Sort by time (most recent first) and take top 5
    return activities
      .sort((a, b) => new Date(b.time) - new Date(a.time))
      .slice(0, 5);
  };

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskModalLoading, setTaskModalLoading] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projectModalLoading, setProjectModalLoading] = useState(false);

  const handleCreateProject = () => {
    setShowProjectModal(true);
  };

  const handleCreateTask = () => {
    setShowTaskModal(true);
  };

  // Handle task status change
  const handleTaskStatusChange = async (taskId, newStatus) => {
    try {
      const response = await tasksAPI.update(taskId, { 
        status: newStatus,
        completed_at: newStatus === 'completed' ? new Date().toISOString() : null
      });
      setTasks(prev => prev.map(t => t.id === taskId ? response.data : t));
      
      // Update stats
      const updatedTasks = tasks.map(t => t.id === taskId ? response.data : t);
      const completedTasks = updatedTasks.filter(task => task.status === 'completed').length;
      const inProgressTasks = updatedTasks.filter(task => task.status === 'in_progress').length;
      
      setStats(prev => ({
        ...prev,
        completedTasks,
        inProgressTasks,
      }));
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  // Handle task priority change
  const handleTaskPriorityChange = async (taskId, newPriority) => {
    try {
      const response = await tasksAPI.update(taskId, { priority: newPriority });
      setTasks(prev => prev.map(t => t.id === taskId ? response.data : t));
    } catch (error) {
      console.error('Error updating task priority:', error);
    }
  };

  const handleTaskSubmit = async (taskData) => {
    try {
      setTaskModalLoading(true);
      const response = await tasksAPI.create(taskData);
      
      // Update tasks list
      setTasks(prev => [response.data, ...prev]);
      
      // Update stats
      setStats(prev => ({
        ...prev,
        totalTasks: prev.totalTasks + 1,
        inProgressTasks: taskData.status === 'in_progress' ? prev.inProgressTasks + 1 : prev.inProgressTasks,
      }));

      // Update activities
      const newActivity = {
        id: `task-created-${response.data.id}`,
        type: 'task_created',
        title: `Created task "${response.data.title}"`,
        description: response.data.project?.name ? `in ${response.data.project.name}` : '',
        time: response.data.created_at,
        user: 'You',
      };
      setActivities(prev => [newActivity, ...prev.slice(0, 4)]);
      
      setShowTaskModal(false);
    } catch (error) {
      console.error('Error creating task:', error);
    } finally {
      setTaskModalLoading(false);
    }
  };

  const handleProjectSubmit = async (projectData) => {
    try {
      setProjectModalLoading(true);
      const response = await projectsAPI.create(projectData);
      
      // Update projects list
      setProjects(prev => [response.data, ...prev]);
      
      // Update stats
      setStats(prev => ({
        ...prev,
        totalProjects: prev.totalProjects + 1,
      }));

      // Update activities
      const newActivity = {
        id: `project-${response.data.id}`,
        type: 'project_created',
        title: 'Created new project',
        description: response.data.name,
        time: response.data.created_at,
        user: 'You',
      };
      setActivities(prev => [newActivity, ...prev.slice(0, 4)]);
      
      setShowProjectModal(false);
    } catch (error) {
      console.error('Error creating project:', error);
    } finally {
      setProjectModalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-skeleton" role="status">
        <span className="sr-only">Loading dashboard</span>
        <div>
          <div className="skeleton-heading" />
          <div className="skeleton-subheading" />
        </div>
        <div className="stat-grid" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => <div key={index} className="skeleton-stat" />)}
        </div>
        <div className="dashboard-grid" aria-hidden="true">
          <div className="skeleton-panel" />
          <div className="skeleton-panel" />
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="page-heading dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Projects and tasks, at a glance</p>
        </div>
      </div>

      <div className="stat-grid">
        <StatsCard
          title="Total Projects"
          value={stats.totalProjects}
        />
        <StatsCard
          title="Total Tasks"
          value={stats.totalTasks}
        />
        <StatsCard
          title="Completed"
          value={stats.completedTasks}
        />
        <StatsCard
          title="In Progress"
          value={stats.inProgressTasks}
        />
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-primary">
          <ProjectsOverview projects={projects} />
          <TasksOverview 
            tasks={tasks} 
            onStatusChange={handleTaskStatusChange}
            onPriorityChange={handleTaskPriorityChange}
          />
        </div>

        <div className="dashboard-secondary">
          <QuickActions
            onCreateProject={handleCreateProject}
            onCreateTask={handleCreateTask}
          />
          <RecentActivity activities={activities} />
        </div>
      </div>

      <TaskModal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        onSubmit={handleTaskSubmit}
        loading={taskModalLoading}
      />

      <ProjectModal
        isOpen={showProjectModal}
        onClose={() => setShowProjectModal(false)}
        onSubmit={handleProjectSubmit}
        loading={projectModalLoading}
      />
    </div>
  );
};

export default DashboardPage;