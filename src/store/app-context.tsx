import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import type { Booking, UserProfile } from '../types';

const DEFAULT_STORE_ID = 'store-001';

interface AppState {
  user: UserProfile;
  activeBookings: Booking[];
  isCoachMode: boolean;
  currentStoreId: string;
}

type AppAction =
  | { type: 'TOGGLE_COACH_MODE' }
  | { type: 'UPDATE_USER'; user: Partial<UserProfile> }
  | { type: 'SET_BOOKINGS'; bookings: Booking[] }
  | { type: 'ADD_BOOKING'; booking: Booking }
  | { type: 'CANCEL_BOOKING'; bookingId: string }
  | { type: 'SET_CURRENT_STORE'; storeId: string }
  | { type: 'ADD_BALANCE'; delta: number }
  | { type: 'ADD_POINTS'; delta: number };

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'TOGGLE_COACH_MODE':
      return { ...state, isCoachMode: !state.isCoachMode };
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.user } };
    case 'SET_BOOKINGS':
      return { ...state, activeBookings: action.bookings };
    case 'ADD_BOOKING':
      return { ...state, activeBookings: [action.booking, ...state.activeBookings] };
    case 'CANCEL_BOOKING':
      return {
        ...state,
        activeBookings: state.activeBookings.map((b) =>
          b.id === action.bookingId ? { ...b, status: 'cancelled' as const } : b,
        ),
      };
    case 'SET_CURRENT_STORE':
      return { ...state, currentStoreId: action.storeId };
    case 'ADD_BALANCE':
      return {
        ...state,
        user: { ...state.user, balance: Math.max(0, state.user.balance + action.delta) },
      };
    case 'ADD_POINTS': {
      const newPoints = Math.max(0, state.user.battlePoints + action.delta);
      return {
        ...state,
        user: { ...state.user, battlePoints: newPoints },
      };
    }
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
  initialStoreId = DEFAULT_STORE_ID,
}: {
  children: ReactNode;
  initialUser: UserProfile;
  initialBookings?: Booking[];
  initialStoreId?: string;
}) {
  const [state, dispatch] = useReducer(appReducer, {
    user: initialUser,
    activeBookings: initialBookings,
    isCoachMode: false,
    currentStoreId: initialStoreId,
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
