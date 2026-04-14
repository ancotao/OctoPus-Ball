import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AppProvider } from './store/app-context';
import { ToastProvider } from './components/toast-context';
import { mockBookings, mockGuestUser } from './data';

const initialBookings = mockBookings.filter((b) => b.userId === mockGuestUser.id);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <AppProvider initialUser={mockGuestUser} initialBookings={initialBookings}>
        <App />
      </AppProvider>
    </ToastProvider>
  </StrictMode>,
);
