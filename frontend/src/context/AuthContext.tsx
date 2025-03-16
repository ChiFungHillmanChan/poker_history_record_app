import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { authService } from '../services/auth';
import api from '../services/api'; // Adjust the path if necessary

interface User {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
  is_admin: boolean; 
}

interface UserInfo {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
  is_admin: boolean; 
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const logDebug = (message: string, data?: any) => {
    if (process.env.NODE_ENV === 'development') {
      if (data) {
        console.log(`[Auth] ${message}`, data);
      } else {
        console.log(`[Auth] ${message}`);
      }
    }
  };

  useEffect(() => {
    // Check if user is logged in on page load
    const checkAuthStatus = async () => {
      logDebug('Checking authentication status');
      const token = localStorage.getItem('auth_token');
      
      if (token) {
        logDebug('Token found in localStorage');
        try {
          // Try to get the current user info from the backend
          const currentUser = await authService.getCurrentUser();
          logDebug('Current user retrieved successfully', currentUser);
          
          setUser(currentUser);
          setIsAuthenticated(true);
        } catch (error) {
          logDebug('Error getting current user', error);
          localStorage.removeItem('auth_token');
        }
      } else {
        logDebug('No token found, user is not authenticated');
      }
      
      setIsLoading(false);
    };

    checkAuthStatus();
  }, []);

  const login = async (email: string, password: string) => {
    logDebug(`Login attempt with email: ${email}`);
    setIsLoading(true);
    
    try {
      const authResponse = await authService.login(email, password);
      logDebug('Login successful', authResponse);
      
      // Store the token
      localStorage.setItem('auth_token', authResponse.access_token);
      
      // Get user info using the new token
      const userInfo = await authService.getCurrentUser();
      logDebug('Retrieved user info after login', userInfo);
      
      setUser(userInfo);
      setIsAuthenticated(true);
    } catch (error) {
      logDebug('Login error', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (username: string, email: string, password: string): Promise<User> => {
    logDebug(`Registration attempt for user: ${username}, email: ${email}`);
    setIsLoading(true);
    
    try {
      const userResponse = await api.post('/auth/register', { username, email, password });
      const userInfo: User = {
        ...userResponse.data,
        is_admin: false  // Default value for new registrations
      };
      logDebug('Registration successful', userInfo);
      
      return userInfo;
    } catch (error) {
      logDebug('Registration error', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    logDebug('Logging out user');
    localStorage.removeItem('auth_token');
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};