// src/components/SuperAdminDashboard.jsx
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import TaskModal from './TaskModal';
import NotificationList from './NotificationList';
import UserManagement from './UserManagement';

const SuperAdminDashboard = () => {
  const { user, logout } = useAuth();
  const { tasks, users, notifications, updateTask, deleteTask, completeTask, markNotificationRead } = useData();
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [activeTab, setActiveTab] = useState('tasks');
  const [showNotifications, setShowNotifications] = useState(false);

  const employees = users.filter(u => u.role === 'employee');
  const allTasks = tasks;
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const completedTasks = tasks.filter(t => t.status === 'completed');
  const allNotifications = notifications;
  const unreadCount = notifications.filter(n => n.userId === user.id && !n.read).length;

  const handleCreateTask = () => {
    setEditingTask(null);
    setShowTaskModal(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleDeleteTask = (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteTask(taskId);
    }
  };

  const handleCompleteByAdmin = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (task && window.confirm(`Mark "${task.title}" as completed?`)) {
      completeTask(taskId, user.id, user.name);
    }
  };

  const getUserName = (userId) => {
    const found = users.find(u => u.id === userId);
    return found ? found.name : 'Unknown';
  };

  return (
    <div className="dashboard superadmin-dashboard">
      <nav className="navbar">
        <div className="logo">TaskFlow <span className="role-badge">Super Admin Portal</span></div>
        <div className="nav-right">
          <div className="notification-bell" onClick={() => setShowNotifications(!showNotifications)}>
            🔔
            {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
          </div>
          <div className="user-info">
            <span>👑 {user?.name}</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </div>
      </nav>

      {showNotifications && (
        <div className="notification-dropdown">
          <NotificationList 
            notifications={allNotifications}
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
            <li className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>
              👥 Manage Users
            </li>
            <li className={activeTab === 'notifications' ? 'active' : ''} onClick={() => setActiveTab('notifications')}>
              🔔 All Notifications ({allNotifications.length})
            </li>
          </ul>
        </aside>

        <main className="main-content">
          {(activeTab === 'tasks' || activeTab === 'pending' || activeTab === 'completed') && (
            <div className="tasks-section">
              <h2>{activeTab === 'tasks' ? 'All Tasks' : activeTab === 'pending' ? 'Pending Tasks' : 'Completed Tasks'}</h2>
              <div className="tasks-table-container">
                <table className="tasks-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Description</th>
                      <th>Assigned To</th>
                      <th>Status</th>
                      <th>Created By</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(activeTab === 'tasks' ? allTasks : activeTab === 'pending' ? pendingTasks : completedTasks).map(task => (
                      <tr key={task.id} className={task.status === 'completed' ? 'completed-row' : ''}>
                        <td><strong>{task.title}</strong></td>
                        <td>{task.description?.substring(0, 50)}...</td>
                        <td>{task.assignedToName || getUserName(task.assignedTo)}</td>
                        <td>
                          <span className={`status-badge ${task.status}`}>
                            {task.status === 'pending' ? 'Pending' : 'Completed'}
                          </span>
                        </td>
                        <td>{task.createdByName || getUserName(task.createdBy)}</td>
                        <td className="actions">
                          <button onClick={() => handleEditTask(task)} className="icon-btn edit">✏️</button>
                          <button onClick={() => handleDeleteTask(task.id)} className="icon-btn delete">🗑️</button>
                          {task.status === 'pending' && (
                            <button onClick={() => handleCompleteByAdmin(task.id)} className="icon-btn complete">✅</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'users' && <UserManagement />}

          {activeTab === 'notifications' && (
            <div className="notifications-section">
              <h2>All System Notifications</h2>
              <NotificationList 
                notifications={allNotifications}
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

export default SuperAdminDashboard;