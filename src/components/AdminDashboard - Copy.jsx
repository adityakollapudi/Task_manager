import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import TaskModal from './TaskModal';
import NotificationList from './NotificationList';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const { tasks, users, notifications, updateTask, deleteTask, completeTask, markNotificationRead, fetchTasks } = useData();
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [activeTab, setActiveTab] = useState('tasks');
  const [showNotifications, setShowNotifications] = useState(false);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });

  const employees = users.filter(u => u.role === 'employee');
  const allTasks = tasks;
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const completedTasks = tasks.filter(t => t.status === 'completed');
  const unreadCount = notifications.filter(n => n.userId === user._id && !n.read).length;

  const handleCreateTask = () => {
    setEditingTask(null);
    setShowTaskModal(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await deleteTask(taskId);
    }
  };

  const handleCompleteByAdmin = async (taskId) => {
    const task = tasks.find(t => t._id === taskId);
    if (task && window.confirm(`Mark "${task.title}" as completed?`)) {
      await completeTask(taskId, user._id, user.name);
    }
  };

  const getUserName = (userId) => {
    if (!userId) return 'Unassigned';
    const found = users.find(u => u._id === userId);
    return found ? found.name : 'Unknown';
  };

  const applyFilters = () => {
    const cleanFilters = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== ''));
    fetchTasks(cleanFilters);
  };

  const resetFilters = () => {
    setFilters({ status: '', priority: '', search: '' });
    fetchTasks({});
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="dashboard admin-dashboard">
      <nav className="navbar">
        <div className="logo">TaskFlow <span className="role-badge">Admin Portal</span></div>
        <div className="nav-right">
          <div className="notification-bell" onClick={() => setShowNotifications(!showNotifications)}>
            🔔
            {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
          </div>
          <div className="user-info">
            <span>👋 {user?.name}</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </div>
      </nav>

      {showNotifications && (
        <div className="notification-dropdown">
          <NotificationList 
            notifications={notifications.filter(n => n.userId === user._id)}
            onMarkRead={markNotificationRead}
            onClose={() => setShowNotifications(false)}
          />
        </div>
      )}

      <div className="dashboard-container">
        <aside className="sidebar">
          <button className="create-task-btn" onClick={handleCreateTask}>+ New Task</button>
          <ul className="nav-tabs">
            <li className={activeTab === 'tasks' ? 'active' : ''} onClick={() => setActiveTab('tasks')}>
              📋 All Tasks
            </li>
            <li className={activeTab === 'pending' ? 'active' : ''} onClick={() => setActiveTab('pending')}>
              ⏳ Pending ({pendingTasks.length})
            </li>
            <li className={activeTab === 'completed' ? 'active' : ''} onClick={() => setActiveTab('completed')}>
              ✅ Completed ({completedTasks.length})
            </li>
            <li className={activeTab === 'notifications' ? 'active' : ''} onClick={() => setActiveTab('notifications')}>
              🔔 Notifications ({unreadCount})
            </li>
          </ul>
        </aside>

        <main className="main-content">
          {activeTab === 'tasks' && (
            <div className="tasks-section">
              <h2>All Tasks</h2>
              <div className="filter-bar">
                <input
                  type="text"
                  name="search"
                  placeholder="Search..."
                  value={filters.search}
                  onChange={handleFilterChange}
                  className="filter-input"
                />
                <select name="status" value={filters.status} onChange={handleFilterChange} className="filter-select">
                  <option value="">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                </select>
                <select name="priority" value={filters.priority} onChange={handleFilterChange} className="filter-select">
                  <option value="">All Priorities</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
                <button onClick={applyFilters} className="btn-primary">Apply</button>
                <button onClick={resetFilters} className="btn-secondary">Reset</button>
              </div>
              <div className="tasks-table-container">
                <table className="tasks-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Description</th>
                      <th>Assigned To</th>
                      <th>Priority</th>
                      <th>Deadline</th>
                      <th>Status</th>
                      <th>Created By</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allTasks.map(task => (
                      <tr key={task._id} className={task.status === 'completed' ? 'completed-row' : ''}>
                        <td><strong>{task.title}</strong></td>
                        <td>{task.description?.substring(0, 50)}...</td>
                        <td>{task.assignedToName || getUserName(task.assignedTo)}</td>
                        <td><span className={`priority-badge ${task.priority || 'medium'}`}>{task.priority || 'medium'}</span></td>
                        <td>{task.deadline ? new Date(task.deadline).toLocaleDateString() : '—'}</td>
                        <td><span className={`status-badge ${task.status}`}>{task.status === 'pending' ? 'Pending' : 'Completed'}</span></td>
                        <td>{task.createdByName || getUserName(task.createdBy)}</td>
                        <td className="actions">
                          <button onClick={() => handleEditTask(task)} className="icon-btn edit">✏️</button>
                          <button onClick={() => handleDeleteTask(task._id)} className="icon-btn delete">🗑️</button>
                          {task.status === 'pending' && (
                            <button onClick={() => handleCompleteByAdmin(task._id)} className="icon-btn complete">✅</button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {allTasks.length === 0 && (
                      <tr><td colSpan="8" className="empty-state">No tasks found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'pending' && (
            <div className="tasks-section">
              <h2>Pending Tasks</h2>
              <div className="task-cards">
                {pendingTasks.map(task => (
                  <div key={task._id} className="task-card">
                    <h3>{task.title}</h3>
                    <p>{task.description}</p>
                    <div className="task-meta">
                      <span>👤 {task.assignedToName || getUserName(task.assignedTo)}</span>
                      <span>📅 {new Date(task.createdAt).toLocaleDateString()}</span>
                      <span className={`priority-badge ${task.priority || 'medium'}`}>{task.priority || 'medium'}</span>
                    </div>
                    <div className="card-actions">
                      <button onClick={() => handleEditTask(task)} className="btn-sm">Edit</button>
                      <button onClick={() => handleCompleteByAdmin(task._id)} className="btn-sm success">Complete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'completed' && (
            <div className="tasks-section">
              <h2>Completed Tasks</h2>
              <div className="task-cards">
                {completedTasks.map(task => (
                  <div key={task._id} className="task-card completed-card">
                    <h3>✓ {task.title}</h3>
                    <p>{task.description}</p>
                    <div className="task-meta">
                      <span>👤 {task.assignedToName || getUserName(task.assignedTo)}</span>
                      <span>✅ Completed</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="notifications-section">
              <h2>All Notifications</h2>
              <NotificationList 
                notifications={notifications.filter(n => n.userId === user._id)}
                onMarkRead={markNotificationRead}
                showAll={true}
              />
            </div>
          )}
        </main>
      </div>

      {showTaskModal && (
        <TaskModal
          onClose={() => setShowTaskModal(false)}
          editingTask={editingTask}
          employees={employees}
          currentUser={user}
        />
      )}
    </div>
  );
};

export default AdminDashboard;