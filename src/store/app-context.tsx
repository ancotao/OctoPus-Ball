import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import type { Booking, UserProfile } from '../types';

interface AppState {
  user: UserProfile;
  activeBookings: Booking[];
  isCoachMode: boolean;
}

type AppAction =
  | { type: 'TOGGLE_COACH_MODE' }
  | { type: 'UPDATE_USER'; user: Partial<UserProfile> }
  | { type: 'SET_BOOKINGS'; bookings: Booking[] };

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'TOGGLE_COACH_MODE':
      return { ...state, isCoachMode: !state.isCoachMode };
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.user } };
    case 'SET_BOOKINGS':
      return { ...state, activeBookings: action.bookings };
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: Dispatch<AppAction>;
} | null>(null);

export function AppProvider({
  children,
  initialUser,
  initialBookings = [],
}: {
  children: ReactNode;
  initialUser: UserProfile;
  initialBookings?: Booking[];
}) {
  const [state, dispatch] = useReducer(appReducer, {
    user: initialUser,
    activeBookings: initialBookings,
    isCoachMode: false,
  });

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
