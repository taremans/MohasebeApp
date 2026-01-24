import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, StatusBar, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ActivityCheckbox from '../components/ActivityCheckbox';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { colors, spacing, typography, shadows } from '../theme/theme';

const HomeScreen = () => {
    const { i18n } = useLanguage();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [logId, setLogId] = useState(null);
    const [activities, setActivities] = useState({
        fajr: false,
        dhuhr: false,
        asr: false,
        maghrib: false,
        isha: false,
        sunan: false,
        duha: false,
        qiyamWitr: false,
        wird: false,
        sadaqah: false,
        dua: false,
        azkarMorning: false,
        azkarEvening: false,
    });

    const fetchDailyLog = useCallback(async () => {
        try {
            const today = new Date().toISOString();
            const response = await api.get(`/api/app/daily-activity-log/by-date?date=${today}`);

            const data = response.data;
            if (data) {
                setLogId(data.id);
                setActivities({
                    fajr: data.fajr,
                    dhuhr: data.dhuhr,
                    asr: data.asr,
                    maghrib: data.maghrib,
                    isha: data.isha,
                    sunan: data.sunan,
                    duha: data.duha,
                    qiyamWitr: data.qiyamWitr,
                    wird: data.wird,
                    sadaqah: data.sadaqah,
                    dua: data.dua,
                    azkarMorning: data.azkarMorning,
                    azkarEvening: data.azkarEvening,
                });
            }
        } catch (error) {
            console.log('Error fetching log', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchDailyLog();
    }, [fetchDailyLog]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchDailyLog();
    };

    const toggleActivity = async (key) => {
        // Optimistic update
        const previousState = { ...activities };
        const newState = { ...activities, [key]: !activities[key] };
        setActivities(newState);

        try {
            const today = new Date().toISOString();
            const payload = {
                ...newState,
                date: today,
            };

            if (logId && logId !== '00000000-0000-0000-0000-000000000000') {
                await api.put(`/api/app/daily-activity-log/${logId}`, payload);
            } else {
                const response = await api.post('/api/app/daily-activity-log', payload);
                setLogId(response.data.id);
            }
        } catch (error) {
            console.log('Error updating log', error);
            Alert.alert(i18n.t('common.error'), i18n.t('home.failedToSave'));
            setActivities(previousState);
        }
    };

    const getDayName = () => {
        const date = new Date();
        const days = [
            i18n.t('days.sunday'),
            i18n.t('days.monday'),
            i18n.t('days.tuesday'),
            i18n.t('days.wednesday'),
            i18n.t('days.thursday'),
            i18n.t('days.friday'),
            i18n.t('days.saturday'),
        ];
        return days[date.getDay()];
    };

    const getDateString = () => {
        const date = new Date();
        const locale = i18n.locale.startsWith('ar') ? 'ar-EG' :
            i18n.locale.startsWith('tr') ? 'tr-TR' :
                i18n.locale.startsWith('fr') ? 'fr-FR' : 'en-US';
        return date.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
    };

    const calculateProgress = () => {
        const total = Object.keys(activities).length;
        const completed = Object.values(activities).filter(v => v).length;
        return { total, completed, percentage: total === 0 ? 0 : completed / total };
    };

    const { completed, total, percentage } = calculateProgress();

    const prayers = [
        { key: 'fajr', label: i18n.t('activities.fajr') },
        { key: 'dhuhr', label: i18n.t('activities.dhuhr') },
        { key: 'asr', label: i18n.t('activities.asr') },
        { key: 'maghrib', label: i18n.t('activities.maghrib') },
        { key: 'isha', label: i18n.t('activities.isha') },
    ];

    const sunnahs = [
        { key: 'sunan', label: i18n.t('activities.sunan') },
        { key: 'duha', label: i18n.t('activities.duha') },
        { key: 'qiyamWitr', label: i18n.t('activities.qiyamWitr') },
    ];

    const others = [
        { key: 'wird', label: i18n.t('activities.wird') },
        { key: 'sadaqah', label: i18n.t('activities.sadaqah') },
        { key: 'dua', label: i18n.t('activities.dua') },
        { key: 'azkarMorning', label: i18n.t('activities.azkarMorning') },
        { key: 'azkarEvening', label: i18n.t('activities.azkarEvening') },
    ];

    const renderSection = (title, items, color) => (
        <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color }]}>{title}</Text>
            {items.map(item => (
                <ActivityCheckbox
                    key={item.key}
                    label={item.label}
                    checked={activities[item.key]}
                    onPress={() => toggleActivity(item.key)}
                    color={color}
                />
            ))}
        </View>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
            <ScrollView
                contentContainerStyle={styles.container}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
            >
                <View style={styles.header}>
                    <View>
                        <Text style={styles.date}>{getDateString()}</Text>
                        <Text style={styles.dayName}>{getDayName()}</Text>
                    </View>
                    <View style={styles.avatarPlaceholder} />
                </View>

                {/* Progress Card */}
                <View style={styles.progressCard}>
                    <Text style={styles.progressTitle}>{i18n.t('home.dailyProgress')}</Text>
                    <View style={styles.progressBarBackground}>
                        <View style={[styles.progressBarFill, { width: `${percentage * 100}%` }]} />
                    </View>
                    <Text style={styles.progressText}>{i18n.t('home.actsCompleted', { completed, total })}</Text>
                </View>

                {renderSection(i18n.t('home.congregationalPrayers'), prayers, colors.primary)}
                {renderSection(i18n.t('home.sunnahPrayers'), sunnahs, colors.secondary)}
                {renderSection(i18n.t('home.dailyHabits'), others, colors.accent)}

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    container: {
        padding: spacing.m,
        paddingBottom: spacing.xxl,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.l,
    },
    date: {
        ...typography.caption,
        color: colors.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    dayName: {
        ...typography.h1,
        color: colors.text,
    },
    avatarPlaceholder: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    progressCard: {
        backgroundColor: colors.primary,
        borderRadius: 20,
        padding: spacing.l,
        marginBottom: spacing.xl,
        ...shadows.medium,
    },
    progressTitle: {
        ...typography.h3,
        color: 'white',
        marginBottom: spacing.m,
    },
    progressBarBackground: {
        height: 8,
        backgroundColor: 'rgba(255,255,255,0.3)',
        borderRadius: 4,
        marginBottom: spacing.s,
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: 'white',
        borderRadius: 4,
    },
    progressText: {
        ...typography.caption,
        color: 'white',
        fontWeight: '600',
    },
    section: {
        marginBottom: spacing.l,
    },
    sectionTitle: {
        ...typography.h3,
        marginBottom: spacing.m,
        marginLeft: spacing.xs,
    },
});

export default HomeScreen;
