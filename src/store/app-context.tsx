import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import type { Booking, Coach, PageId, UserProfile } from '../types';

interface AppState {
  activeTab: PageId;
  history: PageId[];
  user: UserProfile;
  selectedCoach: Coach | null;
  activeBookings: Booking[];
  isCoachMode: boolean;
}

type AppAction =
  | { type: 'NAVIGATE_TO'; page: PageId }
  | { type: 'GO_BACK' }
  | { type: 'SET_TAB'; tab: PageId }
  | { type: 'SELECT_COACH'; coach: Coach }
  | { type: 'CLEAR_COACH' }
  | { type: 'TOGGLE_COACH_MODE' }
  | { type: 'UPDATE_USER'; user: Partial<UserProfile> }
  | { type: 'SET_BOOKINGS'; bookings: Booking[] };

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'NAVIGATE_TO':
      return {
        ...state,
        activeTab: action.page,
        history: [...state.history, action.page],
      };
    case 'GO_BACK': {
      if (state.history.length <= 1) return state;
      const newHistory = state.history.slice(0, -1);
      const prevPage = newHistory[newHistory.length - 1];
      return {
        ...state,
        history: newHistory,
        activeTab: prevPage,
        selectedCoach:
          prevPage === 'coach-profile' ? state.selectedCoach : null,
      };
    }
    case 'SET_TAB':
      return {
        ...state,
        activeTab: action.tab,
        history: [action.tab],
        selectedCoach: null,
      };
    case 'SELECT_COACH':
      return { ...state, selectedCoach: action.coach };
    case 'CLEAR_COACH':
      return { ...state, selectedCoach: null };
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
    activeTab: 'home',
    history: ['home'],
    user: initialUser,
    selectedCoach: null,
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
