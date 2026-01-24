import React, { useState, useContext } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    TouchableWithoutFeedback,
    Keyboard
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthContext } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { colors, spacing, typography, shadows } from '../theme/theme';

const LoginScreen = () => {
    const { i18n } = useLanguage();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useContext(AuthContext);

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert(i18n.t('common.error'), i18n.t('login.missingFields'));
            return;
        }

        setLoading(true);
        try {
            await login(username, password);
        } catch (error) {
            console.error('Login Failed:', error);
            if (error.response) {
                Alert.alert(i18n.t('login.loginFailed'), error.response.data.error_description || i18n.t('login.invalidCredentials'));
            } else if (error.request) {
                Alert.alert(i18n.t('login.loginFailed'), i18n.t('login.networkError'));
            } else {
                Alert.alert(i18n.t('login.loginFailed'), i18n.t('login.unexpectedError'));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardView}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={styles.inner}>
                        <View style={styles.header}>
                            <Text style={styles.title}>{i18n.t('login.title')}</Text>
                            <Text style={styles.subtitle}>{i18n.t('login.subtitle')}</Text>
                        </View>

                        <View style={styles.form}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>{i18n.t('login.username')}</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder={i18n.t('login.usernamePlaceholder')}
                                    placeholderTextColor={colors.textSecondary}
                                    value={username}
                                    onChangeText={setUsername}
                                    autoCapitalize="none"
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>{i18n.t('login.password')}</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder={i18n.t('login.passwordPlaceholder')}
                                    placeholderTextColor={colors.textSecondary}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.button, loading && styles.buttonDisabled]}
                                onPress={handleLogin}
                                disabled={loading}
                                activeOpacity={0.8}
                            >
                                {loading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text style={styles.buttonText}>{i18n.t('login.signIn')}</Text>
                                )}
                            </TouchableOpacity>
                        </View>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>
                                {i18n.t('login.footerQuote')}
                            </Text>
                            <Text style={styles.footerSubText}>
                                {i18n.t('login.footerTranslation')}
                            </Text>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    keyboardView: {
        flex: 1,
    },
    inner: {
        flex: 1,
        padding: spacing.l,
        justifyContent: 'center',
    },
    header: {
        marginBottom: spacing.xxl,
        alignItems: 'center',
    },
    title: {
        ...typography.h1,
        color: colors.primary,
        marginBottom: spacing.s,
    },
    subtitle: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
    },
    form: {
        width: '100%',
    },
    inputGroup: {
        marginBottom: spacing.m,
    },
    label: {
        ...typography.caption,
        fontWeight: '600',
        marginBottom: spacing.xs,
        marginLeft: spacing.xs,
    },
    input: {
        width: '100%',
        height: 56,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        paddingHorizontal: spacing.m,
        fontSize: 16,
        color: colors.text,
        ...shadows.small,
    },
    button: {
        width: '100%',
        height: 56,
        backgroundColor: colors.primary,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: spacing.m,
        ...shadows.medium,
    },
    buttonDisabled: {
        backgroundColor: colors.primaryLight,
    },
    buttonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    footer: {
        marginTop: spacing.xl,
        alignItems: 'center',
    },
    footerText: {
        ...typography.caption,
        fontStyle: 'italic',
        color: colors.primaryDark,
        textAlign: 'center',
    },
    footerSubText: {
        ...typography.caption,
        fontSize: 12,
        marginTop: 4,
        textAlign: 'center',
    },
});

export default LoginScreen;
