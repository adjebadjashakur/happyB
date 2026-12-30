import './utils/gsapSetup.js';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { RootErrorBoundary } from './components/ErrorBoundary.jsx';
import './fonts.css';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </React.StrictMode>,
);
