import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../context/LanguageContext';
import { AuthContext } from '../context/AuthContext';
import { colors, spacing, typography, shadows } from '../theme/theme';

const SettingsScreen = ({ navigation }) => {
    const { currentLanguage, changeLanguage, i18n } = useLanguage();
    const { logout } = useContext(AuthContext);

    const languages = [
        { code: 'ar', name: 'العربية', flag: '🇸🇦' },
        { code: 'en', name: 'English', flag: '🇺🇸' },
        { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
        { code: 'fr', name: 'Français', flag: '🇫🇷' },
    ];

    const handleLanguageChange = async (languageCode) => {
        await changeLanguage(languageCode);
    };

    const handleLogout = () => {
        Alert.alert(
            i18n.t('settings.logout'),
            i18n.t('settings.logoutConfirm'),
            [
                { text: i18n.t('common.cancel'), style: 'cancel' },
                {
                    text: i18n.t('settings.logout'),
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <Text style={styles.title}>{i18n.t('settings.language')}</Text>
                    <Text style={styles.subtitle}>{i18n.t('settings.selectLanguage')}</Text>
                </View>

                <View style={styles.languageList}>
                    {languages.map((lang) => (
                        <TouchableOpacity
                            key={lang.code}
                            style={[
                                styles.languageItem,
                                currentLanguage === lang.code && styles.languageItemActive
                            ]}
                            onPress={() => handleLanguageChange(lang.code)}
                            activeOpacity={0.7}
                        >
                            <View style={styles.languageInfo}>
                                <Text style={styles.flag}>{lang.flag}</Text>
                                <Text style={[
                                    styles.languageName,
                                    currentLanguage === lang.code && styles.languageNameActive
                                ]}>
                                    {lang.name}
                                </Text>
                            </View>
                            {currentLanguage === lang.code && (
                                <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                            )}
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.note}>
                    <Ionicons name="information-circle-outline" size={20} color={colors.textSecondary} />
                    <Text style={styles.noteText}>
                        The app will refresh after changing the language.
                    </Text>
                </View>

                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={handleLogout}
                    activeOpacity={0.7}
                >
                    <Ionicons name="log-out-outline" size={24} color={colors.error} />
                    <Text style={styles.logoutText}>{i18n.t('settings.logout')}</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        padding: spacing.m,
    },
    header: {
        marginBottom: spacing.xl,
    },
    title: {
        ...typography.h2,
        color: colors.text,
        marginBottom: spacing.xs,
    },
    subtitle: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    languageList: {
        marginBottom: spacing.xl,
    },
    languageItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.surface,
        padding: spacing.m,
        borderRadius: 16,
        marginBottom: spacing.m,
        borderWidth: 2,
        borderColor: 'transparent',
        ...shadows.small,
    },
    languageItemActive: {
        borderColor: colors.primary,
        backgroundColor: colors.primaryLight + '20',
    },
    languageInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    flag: {
        fontSize: 32,
        marginRight: spacing.m,
    },
    languageName: {
        ...typography.body,
        fontSize: 18,
        fontWeight: '500',
        color: colors.text,
    },
    languageNameActive: {
        color: colors.primary,
        fontWeight: '700',
    },
    note: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: colors.primaryLight + '30',
        padding: spacing.m,
        borderRadius: 12,
        marginTop: spacing.l,
    },
    noteText: {
        ...typography.caption,
        color: colors.textSecondary,
        marginLeft: spacing.s,
        flex: 1,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.surface,
        padding: spacing.m,
        borderRadius: 16,
        marginTop: spacing.xxl,
        marginBottom: spacing.xl,
        borderWidth: 1,
        borderColor: colors.error + '40',
        ...shadows.small,
    },
    logoutText: {
        ...typography.body,
        color: colors.error,
        fontWeight: '600',
        marginLeft: spacing.s,
    },
});

export default SettingsScreen;
