import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { colors, spacing, typography, shadows } from '../theme/theme';
import { Ionicons } from '@expo/vector-icons';

const HistoryScreen = ({ route }) => {
    const { i18n } = useLanguage();
    const { userId, userName } = route.params || {};

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [weeklyData, setWeeklyData] = useState([]);
    const [viewMode, setViewMode] = useState('week'); // 'week' or 'month'
    const [referenceDate, setReferenceDate] = useState(new Date());

    const formatDate = (date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const getPeriodRange = () => {
        const days = [];
        const start = new Date(referenceDate);

        if (viewMode === 'week') {
            // Start of the week (7 days ending at referenceDate, newest first)
            for (let i = 0; i < 7; i++) {
                const d = new Date(start);
                d.setDate(d.getDate() - i);
                days.push(d);
            }
        } else {
            // Full month based on referenceDate, newest first
            const year = start.getFullYear();
            const month = start.getMonth();
            const lastDay = new Date(year, month + 1, 0).getDate();
            for (let i = lastDay; i >= 1; i--) {
                days.push(new Date(year, month, i));
            }
        }
        return days;
    };

    const fetchHistory = useCallback(async () => {
        try {
            const days = getPeriodRange();

            // For API, we need a range. getPeriodRange returns newest first, so [0] is max, [last] is min.
            // But we add 1 day to end date to ensure the whole last day is included in UTC filtering if backend is strict.
            const minDate = new Date(days[days.length - 1]);
            const maxDate = new Date(days[0]);

            const params = {
                StartDate: minDate.toISOString(),
                EndDate: maxDate.toISOString(),
                MaxResultCount: 100
            };

            if (userId) {
                params.UserId = userId;
            }

            const response = await api.get('/api/app/daily-activity-log', { params });
            const items = response.data.items || [];

            const mappedData = days.map(date => {
                const dateStr = formatDate(date);
                // The item.date from backend usually comes as YYYY-MM-DDTHH:mm:ss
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
    }, [userId, viewMode, referenceDate]);

    useFocusEffect(
        useCallback(() => {
            fetchHistory();
        }, [fetchHistory])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchHistory();
    };

    const navigatePeriod = (direction) => {
        const newDate = new Date(referenceDate);
        if (viewMode === 'week') {
            newDate.setDate(newDate.getDate() + (direction * 7));
        } else {
            newDate.setMonth(newDate.getMonth() + direction);
        }
        setReferenceDate(newDate);
    };

    const getPeriodLabel = () => {
        const locale = i18n.locale.startsWith('ar') ? 'ar-EG' : 'en-US';
        if (viewMode === 'week') {
            const end = new Date(referenceDate);
            const start = new Date(end);
            start.setDate(start.getDate() - 6);
            return `${start.toLocaleDateString(locale, { day: 'numeric', month: 'short' })} - ${end.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}`;
        } else {
            return referenceDate.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
        }
    };

    const renderCell = (active, label) => (
        <View style={[styles.cell, active && styles.activeCell]}>
            {active && <Text style={styles.checkMark}>✓</Text>}
        </View>
    );

    const renderRow = (dayData) => {
        const d = dayData.date;
        const log = dayData.log || {};
        const daysShort = [
            i18n.t('days.sun'),
            i18n.t('days.mon'),
            i18n.t('days.tue'),
            i18n.t('days.wed'),
            i18n.t('days.thu'),
            i18n.t('days.fri'),
            i18n.t('days.sat'),
        ];
        const dayName = daysShort[d.getDay()];
        const isToday = d.toDateString() === new Date().toDateString();

        return (
            <View key={d.toISOString()} style={[styles.row, isToday && styles.todayRow]}>
                <View style={[styles.cell, styles.dateCell, isToday && styles.todayDateCell]}>
                    <Text style={[styles.dayText, isToday && styles.todayText]}>{dayName}</Text>
                    <Text style={[styles.dateText, isToday && styles.todayText]}>{d.getDate()}</Text>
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
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {userName && (
                    <View style={styles.userHeader}>
                        <Text style={styles.userHeaderText}>{i18n.t('historyScreen.viewingLogs', { name: userName })}</Text>
                    </View>
                )}

                <View style={styles.titleContainer}>
                    <View style={styles.titleRow}>
                        <View>
                            <Text style={styles.title}>{i18n.t('historyScreen.title')}</Text>
                            <Text style={styles.subtitle}>{i18n.t('historyScreen.subtitle')}</Text>
                        </View>
                        <View style={styles.modeSwitcher}>
                            <TouchableOpacity
                                style={[styles.modeButton, viewMode === 'week' && styles.modeButtonActive]}
                                onPress={() => setViewMode('week')}
                            >
                                <Text style={[styles.modeButtonText, viewMode === 'week' && styles.modeButtonTextActive]}>
                                    {i18n.t('historyScreen.week')}
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modeButton, viewMode === 'month' && styles.modeButtonActive]}
                                onPress={() => setViewMode('month')}
                            >
                                <Text style={[styles.modeButtonText, viewMode === 'month' && styles.modeButtonTextActive]}>
                                    {i18n.t('historyScreen.month')}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.navigationRow}>
                        <TouchableOpacity style={styles.navBtn} onPress={() => navigatePeriod(-1)}>
                            <Ionicons name="chevron-back" size={24} color={colors.primary} />
                        </TouchableOpacity>
                        <Text style={styles.periodLabel}>{getPeriodLabel()}</Text>
                        <TouchableOpacity style={styles.navBtn} onPress={() => navigatePeriod(1)}>
                            <Ionicons name="chevron-forward" size={24} color={colors.primary} />
                        </TouchableOpacity>
                    </View>
                </View>

                <ScrollView
                    horizontal
                    contentContainerStyle={styles.horizontalScroll}
                    showsHorizontalScrollIndicator={false}
                >
                    <ScrollView
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
                    >
                        {/* Header Row */}
                        <View style={[styles.row, styles.headerRow]}>
                            <View style={[styles.cell, styles.dateCell]}>
                                <Text style={styles.headerText}>{i18n.t('historyScreen.date')}</Text>
                            </View>
                            <Text style={[styles.cell, styles.headerText]}>{i18n.t('historyScreen.fajr')}</Text>
                            <Text style={[styles.cell, styles.headerText]}>{i18n.t('historyScreen.dhuhr')}</Text>
                            <Text style={[styles.cell, styles.headerText]}>{i18n.t('historyScreen.asr')}</Text>
                            <Text style={[styles.cell, styles.headerText]}>{i18n.t('historyScreen.magh')}</Text>
                            <Text style={[styles.cell, styles.headerText]}>{i18n.t('historyScreen.isha')}</Text>
                            <Text style={[styles.cell, styles.headerText]}>{i18n.t('historyScreen.sunan')}</Text>
                            <Text style={[styles.cell, styles.headerText]}>{i18n.t('historyScreen.duha')}</Text>
                            <Text style={[styles.cell, styles.headerText]}>{i18n.t('historyScreen.witr')}</Text>
                            <Text style={[styles.cell, styles.headerText]}>{i18n.t('historyScreen.wird')}</Text>
                            <Text style={[styles.cell, styles.headerText]}>{i18n.t('historyScreen.sadq')}</Text>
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
        backgroundColor: colors.background,
    },
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
    titleContainer: {
        padding: spacing.m,
        paddingBottom: spacing.s,
    },
    title: {
        ...typography.h2,
        color: colors.text,
    },
    subtitle: {
        ...typography.caption,
        color: colors.textSecondary,
        marginTop: 4,
    },
    horizontalScroll: {
        padding: spacing.m,
        paddingTop: 0,
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.m,
    },
    modeSwitcher: {
        flexDirection: 'row',
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: 4,
        borderWidth: 1,
        borderColor: colors.border,
    },
    modeButton: {
        paddingHorizontal: spacing.m,
        paddingVertical: 6,
        borderRadius: 8,
    },
    modeButtonActive: {
        backgroundColor: colors.primary,
    },
    modeButtonText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.textSecondary,
    },
    modeButtonTextActive: {
        color: 'white',
    },
    navigationRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.s,
    },
    navBtn: {
        padding: spacing.s,
    },
    periodLabel: {
        ...typography.body,
        fontWeight: 'bold',
        color: colors.text,
        marginHorizontal: spacing.m,
        minWidth: 150,
        textAlign: 'center',
    },
    userHeader: {
        padding: spacing.m,
        backgroundColor: colors.primaryLight,
        borderBottomWidth: 1,
        borderBottomColor: colors.primary,
    },
    userHeaderText: {
        ...typography.body,
        fontWeight: '600',
        color: colors.primaryDark,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        backgroundColor: colors.surface,
    },
    todayRow: {
        backgroundColor: colors.primaryLight + '40',
    },
    headerRow: {
        backgroundColor: colors.primary,
        borderTopWidth: 0,
        borderBottomWidth: 2,
        borderBottomColor: colors.primaryDark,
    },
    cell: {
        width: 50,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        borderRightWidth: 1,
        borderRightColor: colors.border,
    },
    dateCell: {
        width: 70,
        backgroundColor: colors.background,
    },
    todayDateCell: {
        backgroundColor: colors.primary,
    },
    activeCell: {
        backgroundColor: colors.primaryLight,
    },
    checkMark: {
        color: colors.primary,
        fontWeight: 'bold',
        fontSize: 18,
    },
    headerText: {
        fontSize: 11,
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
    },
    dayText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: colors.text,
    },
    todayText: {
        color: 'white',
    },
    dateText: {
        fontSize: 10,
        color: colors.textSecondary,
    },
});

export default HistoryScreen;

