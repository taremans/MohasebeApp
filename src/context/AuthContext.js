import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [userToken, setUserToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const login = async (username, password) => {
        // isLoading can be handled in UI
        try {
            // ABP Default Token Endpoint
            const params = new URLSearchParams();
            params.append('grant_type', 'password');
            params.append('username', username);
            params.append('password', password);
            params.append('client_id', 'Mohasebe_App'); // Check your DbMigrator/appsettings.json
            params.append('scope', 'Mohasebe');

            const response = await api.post('/connect/token', params, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            const token = response.data.access_token;
            setUserToken(token);
            await AsyncStorage.setItem('access_token', token);

            return true;
        } catch (error) {
            console.log('Login error', error.response?.data || error);
            throw error;
        }
    };

    const logout = async () => {
        setUserToken(null);
        await AsyncStorage.removeItem('access_token');
    };

    const checkToken = async () => {
        try {
            const token = await AsyncStorage.getItem('access_token');
            // Ideally check if token is expired
            setUserToken(token);
        } catch (e) {
            console.log(e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        checkToken();
    }, []);

    return (
        <AuthContext.Provider value={{ userToken, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
