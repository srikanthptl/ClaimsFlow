import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/api';

interface User {
  userId: number;
  username: string;
  role: string;
  fullName: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  loginDemo: (role: 'admin' | 'agent') => void;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      authService.getCurrentUser()
        .then((userData) => {
          setUser({
            userId: userData.id,
            username: userData.username,
            role: userData.role,
            fullName: userData.fullName,
          });
        })
        .catch(() => {
          localStorage.removeItem('token');
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (username: string, password: string) => {
    const response = await authService.login(username, password);
    localStorage.setItem('token', response.token);
    setUser({
      userId: response.userId,
      username: response.username,
      role: response.role,
      fullName: response.fullName,
    });
  };

  const loginDemo = (role: 'admin' | 'agent') => {
    const demoUser = role === 'admin' 
      ? {
          userId: 1,
          username: 'demo-admin',
          role: 'Admin',
          fullName: 'Demo Administrator',
        }
      : {
          userId: 2,
          username: 'demo-agent',
          role: 'Agent',
          fullName: 'Demo Agent',
        };
    
    localStorage.setItem('token', 'demo-token');
    setUser(demoUser);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  if (loading) {
    return <div className="d-flex justify-content-center align-items-center vh-100">
      <div className="spinner-border" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        loginDemo,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'Admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
