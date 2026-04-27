import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import NotificationList from './NotificationList';

const EmployeeDashboard = () => {
  const { user, logout } = useAuth();
  const { tasks, notifications, completeTask, markNotificationRead } = useData();
  const [activeTab, setActiveTab] = useState('assigned');
  const [showNotifications, setShowNotifications] = useState(false);

  // Fix: filter tasks where assignedTo matches user._id (handle both populated object and string)
  const myTasks = tasks.filter(task => {
    const assignedId = task.assignedTo?._id || task.assignedTo;
    return assignedId === user._id;
  });
  const pendingTasks = myTasks.filter(t => t.status === 'pending');
  const completedTasks = myTasks.filter(t => t.status === 'completed');
  const myNotifications = notifications.filter(n => n.userId === user._id);
  const unreadCount = myNotifications.filter(n => !n.read).length;

  const handleCompleteTask = async (taskId) => {
    if (window.confirm('Mark this task as completed?')) {
      await completeTask(taskId, user._id, user.name);
    }
  };

  return (
    <div className="dashboard employee-dashboard">
      <nav className="navbar">
        <div className="logo">TaskFlow <span className="role-badge">Employee Portal</span></div>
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
            notifications={myNotifications}
            onMarkRead={markNotificationRead}
            onClose={() => setShowNotifications(false)}
          />
        </div>
      )}

      <div className="dashboard-container">
        <aside className="sidebar">
          <div className="welcome-card">
            <h3>Welcome, {user?.name}!</h3>
            <p>You have {pendingTasks.length} pending tasks</p>
          </div>
          <ul className="nav-tabs">
            <li className={activeTab === 'assigned' ? 'active' : ''} onClick={() => setActiveTab('assigned')}>
              📋 My Tasks ({myTasks.length})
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
          {activeTab === 'assigned' && (
            <div className="tasks-section">
              <h2>All My Tasks</h2>
              <div className="task-cards">
                {myTasks.map(task => (
                  <div key={task._id} className={`task-card ${task.status === 'completed' ? 'completed-card' : ''}`}>
                    <h3>{task.title}</h3>
                    <p>{task.description}</p>
                    <div className="task-meta">
                      <span>📅 Created: {new Date(task.createdAt).toLocaleDateString()}</span>
                      <span>⚡ Priority: {task.priority || 'medium'}</span>
                      <span className={`status-badge ${task.status}`}>
                        {task.status === 'pending' ? 'Pending' : 'Completed'}
                      </span>
                    </div>
                    {task.status === 'pending' && (
                      <button onClick={() => handleCompleteTask(task._id)} className="complete-task-btn">
                        ✓ Mark as Complete
                      </button>
                    )}
                  </div>
                ))}
                {myTasks.length === 0 && (
                  <div className="empty-state">No tasks assigned yet.</div>
                )}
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
                      <span>📅 Created: {new Date(task.createdAt).toLocaleDateString()}</span>
                      <span>⚡ Priority: {task.priority || 'medium'}</span>
                    </div>
                    <button onClick={() => handleCompleteTask(task._id)} className="complete-task-btn">
                      ✓ Mark as Complete
                    </button>
                  </div>
                ))}
                {pendingTasks.length === 0 && (
                  <div className="empty-state">No pending tasks! Great job! 🎉</div>
                )}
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
                      <span>📅 Completed: {task.completedAt ? new Date(task.completedAt).toLocaleDateString() : 'Recently'}</span>
                    </div>
                  </div>
                ))}
                {completedTasks.length === 0 && (
                  <div className="empty-state">No completed tasks yet.</div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="notifications-section">
              <h2>My Notifications</h2>
              <NotificationList 
                notifications={myNotifications}
                onMarkRead={markNotificationRead}
                showAll={true}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default EmployeeDashboard;