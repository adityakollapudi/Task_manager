import React, { createContext, useContext, useEffect, useState } from 'react';
import API from '../services/api';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [socket, setSocket] = useState(null);

  // Socket connection
  useEffect(() => {
    if (user) {
      const newSocket = io('http://localhost:5000', { query: { userId: user._id } });
      setSocket(newSocket);
      newSocket.on('new_notification', (notif) => {
        setNotifications(prev => [notif, ...prev]);
      });
      return () => newSocket.disconnect();
    }
  }, [user]);

  // Fetch initial data
  const fetchTasks = async (filters = {}) => {
    try {
      const params = new URLSearchParams(filters).toString();
      const res = await API.get(`/tasks${params ? `?${params}` : ''}`);
      setTasks(res.data);
    } catch (error) {
      console.error('Fetch tasks error:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await API.get('/users');
      setUsers(res.data);
    } catch (error) {
      console.error('Fetch users error:', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await API.get('/notifications');
      setNotifications(res.data);
    } catch (error) {
      console.error('Fetch notifications error:', error);
    }
  };

  useEffect(() => {
    if (user) {
      fetchTasks();
      if (user.role !== 'employee') fetchUsers();
      fetchNotifications();
    }
  }, [user]);

  // CRUD operations
  const createTask = async (taskData) => {
    try {
      const res = await API.post('/tasks', taskData);
      setTasks(prev => [res.data, ...prev]);
    } catch (error) {
      console.error('Create task error:', error);
    }
  };

  const updateTask = async (id, data) => {
    try {
      const res = await API.put(`/tasks/${id}`, data);
      setTasks(prev => prev.map(t => (t._id === id ? res.data : t)));
    } catch (error) {
      console.error('Update task error:', error);
    }
  };

  const deleteTask = async (id) => {
    try {
      await API.delete(`/tasks/${id}`);
      setTasks(prev => prev.filter(t => t._id !== id));
    } catch (error) {
      console.error('Delete task error:', error);
    }
  };

  const completeTask = async (id, userId, userName) => {
    await updateTask(id, { status: 'completed' });
    // Optionally, you can also send a separate notification here if needed
  };

  const markNotificationRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => (n._id === id ? { ...n, read: true } : n)));
    } catch (error) {
      console.error('Mark read error:', error);
    }
  };

  const addUser = async (userData) => {
    try {
      const res = await API.post('/users', userData);
      setUsers(prev => [...prev, res.data]);
    } catch (error) {
      console.error('Add user error:', error);
    }
  };

  const deleteUser = async (id) => {
    try {
      await API.delete(`/users/${id}`);
      setUsers(prev => prev.filter(u => u._id !== id));
    } catch (error) {
      console.error('Delete user error:', error);
    }
  };

  const value = {
    tasks,
    users,
    notifications,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    markNotificationRead,
    addUser,
    deleteUser,
    fetchTasks,
  };

  

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};