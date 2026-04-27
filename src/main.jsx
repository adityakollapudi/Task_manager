import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './App.css';   // or './assets/App.css' depending on your path

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);