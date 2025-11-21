
import React, { createContext, useState, ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, AdminUser } from '../types';
import { adminUsers } from '../data/adminMockData';

interface RegisteredUser extends User {
    password_hash: string; 
    status: 'Active' | 'Suspended' | 'Inactive';
    membership: 'None' | 'Gold' | 'Platinum';
    loyaltyPoints: number;
    lastLogin: string;
    joinedDate: string;
    verification: { email: boolean; phone: boolean };
    avatar: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password?: string) => User | null;
  register: (name: string, email: string, password: string) => { success: boolean, message: string };
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  // Admin features
  allUsers: AdminUser[];
  deleteUser: (id: number | string) => void;
  updateUser: (id: number | string, userData: Partial<AdminUser>) => void;
  addUser: (user: AdminUser) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Merge Mock Data with Admin Mock Data structure for initial state
const initialUsers: AdminUser[] = adminUsers;

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<AdminUser[]>(initialUsers);
  const navigate = useNavigate();

  useEffect(() => {
      // Persist session
      const storedUser = localStorage.getItem('somahar-user');
      if (storedUser) {
          setUser(JSON.parse(storedUser));
      }
      // Persist all users (simulate DB)
      const storedAllUsers = localStorage.getItem('somahar-all-users');
      if (storedAllUsers) {
          setAllUsers(JSON.parse(storedAllUsers));
      }
  }, []);

  useEffect(() => {
      if (user) localStorage.setItem('somahar-user', JSON.stringify(user));
      else localStorage.removeItem('somahar-user');
  }, [user]);

  useEffect(() => {
      localStorage.setItem('somahar-all-users', JSON.stringify(allUsers));
  }, [allUsers]);
  
  const login = (email: string, password?: string): User | null => {
    // Simplified login logic - in real app check hash
    // Allow generic login for mock purposes or check specific mock users
    const foundUser = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    // For this demo, we accept any password for non-admin if it's not strictly defined, 
    // but strictly check admin.
    if (foundUser) {
        if (foundUser.role === 'Admin' && password !== 'admin') return null;
        
        const userToSet: User = {
            id: String(foundUser.id),
            name: foundUser.name,
            email: foundUser.email,
            role: foundUser.role.toLowerCase() as 'admin' | 'user' | 'Staff' | 'VIP',
        };
        setUser(userToSet);
        
        // Update last login
        const now = new Date().toLocaleString();
        updateUser(foundUser.id, { lastLogin: now });
        
        return userToSet;
    }
    return null;
  };

  const register = (name: string, email: string, password: string): { success: boolean; message: string } => {
    const existingUser = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
        return { success: false, message: 'An account with this email already exists.' };
    }
    
    const newUser: AdminUser = {
        id: Date.now(),
        name,
        email,
        role: 'Customer',
        status: 'Active',
        membership: 'None',
        loyaltyPoints: 0,
        lastLogin: 'Never',
        joinedDate: new Date().toISOString().split('T')[0],
        verification: { email: false, phone: false },
        loginHistory: [],
        adminNotes: '',
        avatar: `https://i.pravatar.cc/150?u=${email}`
    };
    
    setAllUsers(prev => [...prev, newUser]);
    return { success: true, message: 'Registration successful! Please log in.' };
  };

  const logout = () => {
    setUser(null);
    navigate('/login');
  };

  // Admin Functions
  const deleteUser = (id: number | string) => {
      setAllUsers(prev => prev.filter(u => String(u.id) !== String(id)));
  };

  const updateUser = (id: number | string, userData: Partial<AdminUser>) => {
      setAllUsers(prev => prev.map(u => String(u.id) === String(id) ? { ...u, ...userData } : u));
  };

  const addUser = (user: AdminUser) => {
      setAllUsers(prev => [...prev, user]);
  }

  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated, isAdmin, allUsers, deleteUser, updateUser, addUser }}>
      {children}
    </AuthContext.Provider>
  );
};
