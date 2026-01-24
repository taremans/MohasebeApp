import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Modal, TextInput, Switch, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { colors, spacing, typography, shadows } from '../theme/theme';

const TeamScreen = ({ navigation }) => {
    const { i18n } = useLanguage();
    const [loading, setLoading] = useState(true);
    const [teams, setTeams] = useState([]);
    const [selectedTeam, setSelectedTeam] = useState(null);
    const [members, setMembers] = useState([]);
    const [error, setError] = useState(null);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isCreating, setIsCreating] = useState(false);

    // Form settings
    const [formData, setFormData] = useState({
        userName: '',
        name: '',
        surname: '',
        email: '',
        role: 'Member'
    });

    useEffect(() => {
        fetchTeams();
    }, []);

    const fetchTeams = async () => {
        setLoading(true);
        try {
            const response = await api.get('/api/app/organization-unit');
            setTeams(response.data);

            // If only one team, select it automatically
            if (response.data.length === 1) {
                fetchMembers(response.data[0]);
            } else {
                setLoading(false);
            }
        } catch (err) {
            console.log(err);
            setError(i18n.t('teamScreen.failedToLoad'));
            setLoading(false);
        }
    };

    const fetchMembers = async (team) => {
        setLoading(true);
        setSelectedTeam(team);
        try {
            const response = await api.get(`/api/app/organization-unit/${team.id}/members`);
            setMembers(response.data);
        } catch (err) {
            setError(i18n.t('teamScreen.failedToLoad'));
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        setSelectedTeam(null);
        setMembers([]);
    };

    const handleCreateUser = async () => {
        if (!formData.userName || !formData.name || !formData.surname || !formData.email) {
            Alert.alert(i18n.t('common.error'), i18n.t('login.missingFields'));
            return;
        }

        setIsCreating(true);
        try {
            const response = await api.post(`/api/app/organization-unit/${selectedTeam.id}/create-and-add-member`, formData);
            setMembers([response.data, ...members]);
            setIsModalVisible(false);
            setFormData({
                userName: '',
                name: '',
                surname: '',
                email: '',
                role: 'Member'
            });
        } catch (err) {
            console.log(err.response?.data || err);
            const errorMessage = err.response?.data?.error?.message || "Failed to create user";
            Alert.alert(i18n.t('common.error'), errorMessage);
        } finally {
            setIsCreating(false);
        }
    };

    const renderTeamItem = ({ item }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => fetchMembers(item)}
            activeOpacity={0.7}
        >
            <View style={[styles.avatar, { backgroundColor: colors.secondaryLight }]}>
                <Ionicons name="people" size={24} color={colors.secondary} />
            </View>
            <View style={styles.info}>
                <Text style={styles.name}>{item.displayName}</Text>
                <Text style={styles.username}>{i18n.t('teamScreen.members', { count: item.memberCount })}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
    );

    const renderMemberItem = ({ item }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('MemberHistory', { userId: item.id, userName: item.userName })}
            activeOpacity={0.7}
        >
            <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.userName.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.info}>
                <View style={styles.nameRow}>
                    <Text style={styles.name}>{item.name} {item.surname}</Text>
                    {item.isTeamLeader && (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{i18n.t('teamScreen.leader')}</Text>
                        </View>
                    )}
                </View>
                <Text style={styles.username}>@{item.userName}</Text>
                {item.email && <Text style={styles.email}>{item.email}</Text>}
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.center}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={fetchTeams}>
                    <Text style={styles.retryText}>{i18n.t('common.retry')}</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTitleRow}>
                    {selectedTeam && (
                        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                            <Ionicons name="arrow-back" size={24} color={colors.primary} />
                        </TouchableOpacity>
                    )}
                    <Text style={styles.title}>
                        {selectedTeam ? selectedTeam.displayName : i18n.t('teamScreen.myTeams')}
                    </Text>
                </View>
                <View style={styles.headerRightRow}>
                    <Text style={styles.subtitle}>
                        {selectedTeam
                            ? i18n.t('teamScreen.members', { count: members.length })
                            : i18n.t('teamScreen.teams', { count: teams.length })
                        }
                    </Text>
                    {selectedTeam && (
                        <TouchableOpacity
                            style={styles.addButton}
                            onPress={() => setIsModalVisible(true)}
                        >
                            <Ionicons name="add-circle" size={32} color={colors.primary} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
            <FlatList
                data={selectedTeam ? members : teams}
                renderItem={selectedTeam ? renderMemberItem : renderTeamItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>
                        {selectedTeam ? i18n.t('teamScreen.noTeamMembers') : i18n.t('teamScreen.noTeams')}
                    </Text>
                }
            />

            <Modal
                visible={isModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{i18n.t('teamScreen.addUser')}</Text>
                            <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                                <Ionicons name="close" size={24} color={colors.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalForm}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>{i18n.t('teamScreen.username')}</Text>
                                <TextInput
                                    style={styles.input}
                                    value={formData.userName}
                                    onChangeText={(text) => setFormData({ ...formData, userName: text })}
                                    autoCapitalize="none"
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>{i18n.t('teamScreen.name')}</Text>
                                <TextInput
                                    style={styles.input}
                                    value={formData.name}
                                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>{i18n.t('teamScreen.surname')}</Text>
                                <TextInput
                                    style={styles.input}
                                    value={formData.surname}
                                    onChangeText={(text) => setFormData({ ...formData, surname: text })}
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>{i18n.t('teamScreen.email')}</Text>
                                <TextInput
                                    style={styles.input}
                                    value={formData.email}
                                    onChangeText={(text) => setFormData({ ...formData, email: text })}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>{i18n.t('teamScreen.role')}</Text>
                                <View style={styles.roleSelector}>
                                    {[
                                        { id: 'Manager', label: i18n.t('teamScreen.manager') },
                                        { id: 'TeamLeader', label: i18n.t('teamScreen.teamLeader') },
                                        { id: 'Member', label: i18n.t('teamScreen.member') },
                                    ].map((role) => (
                                        <TouchableOpacity
                                            key={role.id}
                                            style={[
                                                styles.roleButton,
                                                formData.role === role.id && styles.roleButtonActive
                                            ]}
                                            onPress={() => setFormData({ ...formData, role: role.id })}
                                        >
                                            <Text style={[
                                                styles.roleButtonText,
                                                formData.role === role.id && styles.roleButtonTextActive
                                            ]}>
                                                {role.label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <TouchableOpacity
                                style={[styles.createButton, isCreating && styles.buttonDisabled]}
                                onPress={handleCreateUser}
                                disabled={isCreating}
                            >
                                {isCreating ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text style={styles.createButtonText}>{i18n.t('teamScreen.create')}</Text>
                                )}
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        padding: spacing.m,
        paddingBottom: spacing.s,
    },
    headerTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    headerRightRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 4,
    },
    addButton: {
        padding: 4,
    },
    title: {
        ...typography.h2,
        color: colors.text,
        flex: 1,
    },
    subtitle: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.l,
        backgroundColor: colors.background,
    },
    list: {
        padding: spacing.m,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        padding: spacing.m,
        borderRadius: 16,
        marginBottom: spacing.m,
        ...shadows.small,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.m,
    },
    avatarText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.primary,
    },
    info: {
        flex: 1,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    name: {
        ...typography.body,
        fontWeight: 'bold',
        color: colors.text,
    },
    badge: {
        backgroundColor: colors.primary + '20',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        marginLeft: 8,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: colors.primary,
    },
    username: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    email: {
        ...typography.caption,
        fontSize: 12,
        color: colors.textSecondary,
        marginTop: 2,
    },
    errorText: {
        ...typography.body,
        color: colors.error,
        marginBottom: spacing.m,
        textAlign: 'center',
    },
    retryButton: {
        paddingVertical: 12,
        paddingHorizontal: spacing.l,
        backgroundColor: colors.primary,
        borderRadius: 12,
        ...shadows.small,
    },
    retryText: {
        ...typography.body,
        color: 'white',
        fontWeight: 'bold',
    },
    emptyText: {
        ...typography.body,
        textAlign: 'center',
        marginTop: spacing.xxl,
        color: colors.textSecondary,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: colors.background,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: spacing.l,
        maxHeight: '85%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.l,
    },
    modalTitle: {
        ...typography.h2,
        color: colors.text,
    },
    modalForm: {
        marginBottom: spacing.l,
    },
    inputLabel: {
        ...typography.caption,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: spacing.xs,
        marginLeft: spacing.xs,
    },
    input: {
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: spacing.m,
        marginBottom: spacing.m,
        borderWidth: 1,
        borderColor: colors.border,
        color: colors.text,
    },
    roleSelector: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: spacing.l,
    },
    roleButton: {
        paddingHorizontal: spacing.m,
        paddingVertical: spacing.s,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        marginRight: spacing.s,
        marginBottom: spacing.s,
        backgroundColor: colors.surface,
    },
    roleButtonActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    roleButtonText: {
        ...typography.caption,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    roleButtonTextActive: {
        color: 'white',
    },
    createButton: {
        backgroundColor: colors.primary,
        borderRadius: 16,
        padding: spacing.m,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.medium,
        marginBottom: spacing.xl,
    },
    createButtonText: {
        ...typography.body,
        color: 'white',
        fontWeight: 'bold',
    },
    buttonDisabled: {
        opacity: 0.7,
    },
});

export default TeamScreen;

