import { createContext, useContext, useEffect, useState } from 'react';
import { parseApiJson } from '../utils/helpers';

const AuthContext = createContext(null);
const USER_KEY = 'buybazaar_user';
const LOCAL_USERS_KEY = 'buybazaar_local_users';
const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

// Default accounts used automatically if MySQL backend is offline
const DEFAULT_USERS = [
  {
    id: 1,
    name: 'BuyBazaar Admin',
    email: 'admin@buybazaar.com',
    password: 'Admin123!',
    role: 'admin',
    phone: '+1 (555) 900-1122',
    address: '100 Market Street, San Francisco, CA',
  },
  {
    id: 2,
    name: 'Aarav Mehta',
    email: 'demo@buybazaar.com',
    password: 'BuyBazaar123!',
    role: 'customer',
    phone: '+1 (555) 234-8910',
    address: '742 Evergreen Terrace, San Francisco, CA',
  },
];

function getLocalUsers() {
  try {
    const saved = localStorage.getItem(LOCAL_USERS_KEY);
    if (!saved) {
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : DEFAULT_USERS;
  } catch {
    return DEFAULT_USERS;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }, [user]);

  // Login using Express + MySQL (falls back to LocalStorage if server is offline)
  async function login({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      const data = await parseApiJson(res);
      if (!res.ok) throw new Error(data.message || 'Invalid email or password.');
      setUser(data);
      return data;
    } catch (err) {
      // Only fall back when network/server is unreachable
      if (!(err instanceof TypeError)) throw err;

      const users = getLocalUsers();
      const matched = users.find(
        (u) => u.email.toLowerCase() === cleanEmail && u.password === password
      );
      if (!matched) {
        throw new Error('Invalid email or password.');
      }
      const { password: _, ...safeUser } = matched;
      setUser(safeUser);
      return safeUser;
    }
  }

  // Register new user into MySQL (falls back to LocalStorage if server is offline)
  async function register({ name, email, password, phone = '', address = '' }) {
    const cleanEmail = email.trim().toLowerCase();

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email: cleanEmail, password, phone, address }),
      });
      const data = await parseApiJson(res);
      if (!res.ok) throw new Error(data.message || 'Registration failed.');
      setUser(data);
      return data;
    } catch (err) {
      if (!(err instanceof TypeError)) throw err;

      const users = getLocalUsers();
      if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        throw new Error('Email is already registered.');
      }
      const newUser = {
        id: Date.now(),
        name: name.trim(),
        email: cleanEmail,
        password,
        role: 'customer',
        phone: phone.trim(),
        address: address.trim(),
      };
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify([...users, newUser]));
      const { password: _, ...safeUser } = newUser;
      setUser(safeUser);
      return safeUser;
    }
  }

  // Update profile in MySQL (falls back to LocalStorage if server is offline)
  async function updateProfile({ name, phone, address }) {
    if (!user) return null;

    try {
      const res = await fetch(`${API_URL}/auth/profile/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, address }),
      });
      const data = await parseApiJson(res);
      if (!res.ok) throw new Error(data.message || 'Could not update profile.');
      setUser(data);
      return data;
    } catch (err) {
      if (!(err instanceof TypeError)) throw err;

      const updated = { ...user, name: name.trim(), phone: phone.trim(), address: address.trim() };
      setUser(updated);
      const users = getLocalUsers().map((u) => (u.id === user.id ? { ...u, ...updated } : u));
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
      return updated;
    }
  }

  function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
