import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../services/api';

const HistoryScreen = ({ route }) => {
    const { userId, userName } = route.params || {};

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [weeklyData, setWeeklyData] = useState([]);

    // We don't really need 'dates' state if we just calculate it in render or fetch
    // but improving logic:

    const getLast7Days = () => {
        const result = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            result.push(d);
        }
        return result.reverse();
    };

    const fetchHistory = useCallback(async () => {
        try {
            const days = getLast7Days();

            const startDate = days[0].toISOString();
            const endDate = days[6].toISOString();

            const params = {
                StartDate: startDate,
                EndDate: endDate,
                MaxResultCount: 10
            };

            if (userId) {
                params.UserId = userId;
            }

            const response = await api.get('/api/app/daily-activity-log', { params });

            const items = response.data.items || [];

            const mappedData = days.map(date => {
                const dateStr = date.toISOString().split('T')[0];
                const log = items.find(item => item.date.startsWith(dateStr));
                return {
                    date: date,
                    log: log || null
                };
            });

            setWeeklyData(mappedData);

        } catch (error) {
            console.log('Error fetching history', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [userId]);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchHistory();
    };

    const renderCell = (active, label) => (
        <View style={[styles.cell, active && styles.activeCell]}>
            {active && <Text style={styles.checkMark}>✓</Text>}
        </View>
    );

    const renderRow = (dayData) => {
        const d = dayData.date;
        const log = dayData.log || {};
        const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });

        return (
            <View key={d.toISOString()} style={styles.row}>
                <View style={[styles.cell, styles.dateCell]}>
                    <Text style={styles.dayText}>{dayName}</Text>
                    <Text style={styles.dateText}>{d.getDate()}</Text>
                </View>

                {renderCell(log.fajr)}
                {renderCell(log.dhuhr)}
                {renderCell(log.asr)}
                {renderCell(log.maghrib)}
                {renderCell(log.isha)}

                {renderCell(log.sunan)}
                {renderCell(log.duha)}
                {renderCell(log.qiyamWitr)}

                {renderCell(log.wird)}
                {renderCell(log.sadaqah)}
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#4F46E5" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {userName && (
                    <View style={styles.userHeader}>
                        <Text style={styles.userHeaderText}>Viewing logs for: {userName}</Text>
                    </View>
                )}
                <ScrollView
                    horizontal
                    contentContainerStyle={styles.horizontalScroll}
                >
                    <ScrollView
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    >
                        {/* Header Row */}
                        <View style={[styles.row, styles.headerRow]}>
                            <View style={[styles.cell, styles.dateCell]}>
                                <Text style={styles.headerText}>Date</Text>
                            </View>
                            <Text style={[styles.cell, styles.headerText]}>Fajr</Text>
                            <Text style={[styles.cell, styles.headerText]}>Dhuhr</Text>
                            <Text style={[styles.cell, styles.headerText]}>Asr</Text>
                            <Text style={[styles.cell, styles.headerText]}>Magh</Text>
                            <Text style={[styles.cell, styles.headerText]}>Isha</Text>
                            <Text style={[styles.cell, styles.headerText]}>Sunan</Text>
                            <Text style={[styles.cell, styles.headerText]}>Duha</Text>
                            <Text style={[styles.cell, styles.headerText]}>Witr</Text>
                            <Text style={[styles.cell, styles.headerText]}>Wird</Text>
                            <Text style={[styles.cell, styles.headerText]}>Sadq</Text>
                        </View>

                        {/* Data Rows */}
                        {weeklyData.map(renderRow)}
                    </ScrollView>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fff',
    },
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    horizontalScroll: {
        padding: 16,
    },
    userHeader: {
        padding: 16,
        backgroundColor: '#EEF2FF',
        borderBottomWidth: 1,
        borderBottomColor: '#E0E7FF',
    },
    userHeaderText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#4338CA',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    headerRow: {
        backgroundColor: '#F9FAFB',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    cell: {
        width: 50,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        borderRightWidth: 1,
        borderRightColor: '#E5E7EB',
    },
    dateCell: {
        width: 60,
        backgroundColor: '#F3F4F6',
    },
    activeCell: {
        backgroundColor: '#D1FAE5',
    },
    checkMark: {
        color: '#059669',
        fontWeight: 'bold',
    },
    headerText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#374151',
        textAlign: 'center',
    },
    dayText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#111827',
    },
    dateText: {
        fontSize: 10,
        color: '#6B7280',
    },
});

export default HistoryScreen;
