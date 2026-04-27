import React, { useEffect, useState } from 'react';
import API from '../services/api';

const Reports = () => {
  const [report, setReport] = useState(null);

  useEffect(() => {
    API.get('/reports/completion').then(res => setReport(res.data));
  }, []);

  if (!report) return <div>Loading...</div>;

  return (
    <div className="reports">
      <h2>Task Completion Report</h2>
      <div>Total Tasks: {report.totalTasks}</div>
      <div>Completed: {report.completedTasks}</div>
      <div>Pending: {report.pendingTasks}</div>
      <div>Completion Rate: {report.completionRate}%</div>
      <h3>Priority Breakdown</h3>
      <ul>
        {report.priorityStats.map(p => <li key={p._id}>{p._id}: {p.count} tasks ({p.completed} completed)</li>)}
      </ul>
    </div>
  );
};
export default Reports;