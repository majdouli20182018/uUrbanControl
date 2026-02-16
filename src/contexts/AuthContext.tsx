import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { User, UserRole } from '@/types';
import { mockUsers } from '@/data/mockData';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  hasRole: (roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Permissions par rôle
const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  super_admin: ['create', 'read', 'update', 'delete', 'validate', 'export', 'manage_users', 'configure', 'all'],
  admin: ['create', 'read', 'update', 'delete', 'validate', 'export', 'manage_users', 'configure', 'all'],
  chef_service: ['create', 'read', 'update', 'validate', 'export', 'assign', 'close', 'all'],
  agent_controle: ['create', 'read', 'update_own', 'upload', 'field_work'],
  autorite_locale: ['read', 'validate_local', 'export_local'],
  consultation: ['read', 'export_limited']
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Vérifier s'il y a une session existante au chargement
  useEffect(() => {
    const storedUser = localStorage.getItem('urbanisme_user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      } catch (e) {
        localStorage.removeItem('urbanisme_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, _password: string): Promise<boolean> => {
    // Simulation de connexion - en production, appel API
    const foundUser = mockUsers.find(u => u.email === email && u.actif);
    
    if (foundUser) {
      // Simuler un délai de connexion
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mettre à jour la dernière connexion
      const updatedUser = { ...foundUser, derniereConnexion: new Date() };
      setUser(updatedUser);
      localStorage.setItem('urbanisme_user', JSON.stringify(updatedUser));
      return true;
    }
    
    return false;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('urbanisme_user');
  }, []);

  const hasPermission = useCallback((permission: string): boolean => {
    if (!user) return false;
    const permissions = ROLE_PERMISSIONS[user.role];
    return permissions.includes(permission) || permissions.includes('all');
  }, [user]);

  const hasRole = useCallback((roles: UserRole[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  }, [user]);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    hasPermission,
    hasRole
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
