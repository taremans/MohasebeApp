import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, StatusBar, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ActivityCheckbox from '../components/ActivityCheckbox';
import api from '../services/api';

const HomeScreen = () => {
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
            // Get today's log. Backend should handle creation if not exists or return empty DTO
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
            // Optional: Alert.alert('Error', 'Failed to load daily activities');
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
                // If logId exists, we are updating. But AppService CreateAsync handles check? 
                // My AppService has CreateAsync and UpdateAsync. 
                // GetByDateAsync returns DTO with ID if exists.
            };

            if (logId && logId !== '00000000-0000-0000-0000-000000000000') {
                await api.put(`/api/app/daily-activity-log/${logId}`, payload);
            } else {
                // First time interaction for today (if GetByDate returned empty DTO without ID)
                const response = await api.post('/api/app/daily-activity-log', payload);
                setLogId(response.data.id);
            }
        } catch (error) {
            console.log('Error updating log', error);
            Alert.alert('Error', 'Failed to save changes');
            setActivities(previousState); // Revert
        }
    };

    const getDayName = () => {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return days[new Date().getDay()];
    };

    const prayers = [
        { key: 'fajr', label: 'Fajr (Congregational)' },
        { key: 'dhuhr', label: 'Dhuhr (Congregational)' },
        { key: 'asr', label: 'Asr (Congregational)' },
        { key: 'maghrib', label: 'Maghrib (Congregational)' },
        { key: 'isha', label: 'Isha (Congregational)' },
    ];

    const sunnahs = [
        { key: 'sunan', label: 'Rawatib Sunan' },
        { key: 'duha', label: 'Duha Prayer' },
        { key: 'qiyamWitr', label: 'Qiyam / Witr' },
    ];

    const others = [
        { key: 'wird', label: 'Daily Quran Wird' },
        { key: 'sadaqah', label: 'Sadaqah (Charity)' },
        { key: 'dua', label: 'Dua (Supplication)' },
        { key: 'azkarMorning', label: 'Morning Azkar' },
        { key: 'azkarEvening', label: 'Evening Azkar' },
    ];

    const renderSection = (title, items, color) => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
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
            <StatusBar barStyle="dark-content" />
            <ScrollView
                contentContainerStyle={styles.container}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                <View style={styles.header}>
                    <Text style={styles.date}>{new Date().toLocaleDateString()}</Text>
                    <Text style={styles.dayName}>{getDayName()}</Text>
                    <Text style={styles.subHeader}>Track your daily habits</Text>
                </View>

                {renderSection('Congregational Prayers', prayers, '#10B981')}
                {renderSection('Sunnah Prayers', sunnahs, '#3B82F6')}
                {renderSection('Daily Habits', others, '#8B5CF6')}

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    container: {
        padding: 20,
        paddingBottom: 40,
    },
    header: {
        marginBottom: 24,
    },
    date: {
        fontSize: 14,
        color: '#6B7280',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    dayName: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#111827',
    },
    subHeader: {
        fontSize: 16,
        color: '#4B5563',
        marginTop: 4,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 12,
        marginLeft: 4,
    },
});

export default HomeScreen;
