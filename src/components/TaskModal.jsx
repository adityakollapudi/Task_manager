import React, { useState, useEffect } from 'react';
import { useData } from '../contexts/DataContext';

const TaskModal = ({ onClose, editingTask, employees, currentUser }) => {
  const { createTask, updateTask } = useData();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [priority, setPriority] = useState('medium');
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || '');
      setAssignedTo(editingTask.assignedTo?._id || editingTask.assignedTo || '');
      setPriority(editingTask.priority || 'medium');
      setDeadline(editingTask.deadline ? editingTask.deadline.slice(0, 10) : '');
    } else {
      // Reset form for new task
      setTitle('');
      setDescription('');
      setAssignedTo('');
      setPriority('medium');
      setDeadline('');
    }
  }, [editingTask]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const assignedUser = employees.find(emp => emp._id === assignedTo);
    const taskData = {
      title,
      description,
      assignedTo: assignedTo || null,
      assignedToName: assignedUser?.name || null,
      priority,
      deadline: deadline || null,
      createdBy: currentUser._id,
      createdByName: currentUser.name,
    };
    if (editingTask) {
      updateTask(editingTask._id, taskData);
    } else {
      createTask(taskData);
    }
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{editingTask ? 'Edit Task' : 'Create New Task'}</h3>
          <button className="close-modal" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Task Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter task description"
              rows="4"
            />
          </div>

          <div className="form-group">
            <label>Assign To</label>
            <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
              <option value="">-- Select Employee --</option>
              {employees.map(emp => (
                <option key={emp._id} value={emp._id}>{emp.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div className="form-group">
            <label>Deadline</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editingTask ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;