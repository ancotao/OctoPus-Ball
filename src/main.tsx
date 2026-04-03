import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AppProvider } from './store/app-context';
import { mockUser } from './data';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider initialUser={mockUser}>
      <App />
    </AppProvider>
  </StrictMode>,
);
