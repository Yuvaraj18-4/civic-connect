/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useContext } from 'react';
import { STORAGE_KEYS } from '../config/constants';
import { fetchCurrentUser, loginUser, registerUser } from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
            const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
            if (token && storedUser) {
                return JSON.parse(storedUser);
            }
        } catch (e) {
            console.error('Error parsing stored user:', e);
        }
        return null;
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const handleAuthLogout = () => {
            setUser(null);
        };
        window.addEventListener('auth-logout', handleAuthLogout);

        const verifyAuth = async () => {
            const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
            if (!token) {
                setUser(null);
                setLoading(false);
                return;
            }

            try {
                const res = await fetchCurrentUser();
                setUser(res.data);
                localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(res.data));
            } catch (err) {
                console.warn('Session verification failed, logging out:', err);
                localStorage.removeItem(STORAGE_KEYS.TOKEN);
                localStorage.removeItem(STORAGE_KEYS.USER);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        verifyAuth();

        return () => {
            window.removeEventListener('auth-logout', handleAuthLogout);
        };
    }, []);

    const login = async (email, password) => {
        const res = await loginUser(email, password);
        localStorage.setItem(STORAGE_KEYS.TOKEN, res.data.token);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(res.data.user));
        setUser(res.data.user);
        return res.data.user;
    };

    const register = async (userData) => {
        const res = await registerUser(userData);
        localStorage.setItem(STORAGE_KEYS.TOKEN, res.data.token);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(res.data.user));
        setUser(res.data.user);
        return res.data.user;
    };

    const updateUser = (updatedUser) => {
        const merged = { ...user, ...updatedUser };
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(merged));
        setUser(merged);
        return merged;
    };

    const logout = () => {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, updateUser, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
