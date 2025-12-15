import { createContext, useContext } from "react";

export interface SessionContextProps {
  // checks if user is logged in 
  isLoggedIn: boolean;
  // current user role 
  role: string | null;
  // current user id
  accountId: number | null;
  // updated that the function is logged in 
  setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
  // updates the role 
  setRole: React.Dispatch<React.SetStateAction<string | null>>;
  // updates the id
  setAccountId: React.Dispatch<React.SetStateAction<number | null>>;
  // the async function gets the backend 
  refreshSession: () => Promise<void>;
  // log out for manage events to prevent it from goingto landing page 
  logout: () => void;
}

//global context - ensure the session is stored regardless
export const SessionContext = createContext<SessionContextProps>({
  // becomes these defaults if useSession is NOT wrapped with session provider
  isLoggedIn: false,
  role: null,
  accountId: null,
  setIsLoggedIn: () => { },
  setRole: () => { },
  setAccountId: () => { },
  refreshSession: async () => { },
  logout: () => { },
});

// hook is created - custom to ensure session remains regardless of reloading the page 
export const useSession = () => useContext(SessionContext);
