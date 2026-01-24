import React, { createContext, useState, useContext, useEffect } from 'react';
import { I18nManager, Alert } from 'react-native';
import * as Updates from 'expo-updates';
import i18n, { loadLanguage, saveLanguage as saveLanguageToStorage, getCurrentLanguage, isRTL } from '../i18n';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());

    useEffect(() => {
        loadLanguage().then(() => {
            setCurrentLanguage(getCurrentLanguage());
            // Ensure RTL matches the loaded language
            const shouldBeRTL = isRTL();
            if (I18nManager.isRTL !== shouldBeRTL) {
                I18nManager.forceRTL(shouldBeRTL);
            }
        });
    }, []);

    const changeLanguage = async (languageCode) => {
        await saveLanguageToStorage(languageCode);
        setCurrentLanguage(languageCode);

        // Check if RTL needs to change
        const shouldBeRTL = languageCode === 'ar';
        if (I18nManager.isRTL !== shouldBeRTL) {
            I18nManager.forceRTL(shouldBeRTL);

            // Alert user that app needs to reload
            Alert.alert(
                i18n.t('settings.restartRequired') || 'Restart Required',
                i18n.t('settings.restartMessage') || 'The app needs to restart to apply the new language direction.',
                [
                    {
                        text: i18n.t('common.cancel') || 'Cancel',
                        style: 'cancel'
                    },
                    {
                        text: i18n.t('settings.restart') || 'Restart',
                        onPress: async () => {
                            try {
                                await Updates.reloadAsync();
                            } catch (e) {
                                console.log('Update reload error:', e);
                            }
                        }
                    }
                ]
            );
        }
    };

    return (
        <LanguageContext.Provider value={{ currentLanguage, changeLanguage, i18n }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};
