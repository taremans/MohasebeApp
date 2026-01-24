import { I18n } from 'i18n-js';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

import en from './en';
import ar from './ar';
import tr from './tr';
import fr from './fr';

const i18n = new I18n({
    en,
    ar,
    tr,
    fr,
});

// Get device locale - works with Expo SDK 54+
const getDeviceLocale = () => {
    try {
        const locales = Localization.getLocales();
        if (locales && locales.length > 0) {
            return locales[0].languageCode;
        }
    } catch (error) {
        console.log('Error getting locale:', error);
    }
    return 'ar'; // fallback to Arabic
};

// Set the locale once at the beginning of your app
i18n.locale = 'ar'; // Default to Arabic

// When a value is missing from a language it'll fallback to another language with the key present
i18n.enableFallback = true;
i18n.defaultLocale = 'ar';

// Store language preference
export const saveLanguage = async (languageCode) => {
    try {
        await AsyncStorage.setItem('userLanguage', languageCode);
        i18n.locale = languageCode;
    } catch (error) {
        console.error('Error saving language:', error);
    }
};

// Load language preference
export const loadLanguage = async () => {
    try {
        const savedLanguage = await AsyncStorage.getItem('userLanguage');
        if (savedLanguage) {
            i18n.locale = savedLanguage;
        } else {
            i18n.locale = getDeviceLocale();
        }
    } catch (error) {
        console.error('Error loading language:', error);
    }
};

// Get current language
export const getCurrentLanguage = () => {
    return i18n.locale.split('-')[0]; // Returns 'en' from 'en-US'
};

// Check if current language is RTL
export const isRTL = () => {
    const currentLang = getCurrentLanguage();
    return currentLang === 'ar';
};

export default i18n;
