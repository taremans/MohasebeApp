import React, { useContext } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AuthContext } from '../context/AuthContext';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import HistoryScreen from '../screens/HistoryScreen';
import TeamScreen from '../screens/TeamScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const TeamStack = createNativeStackNavigator();

// Stack Navigator for Team Tab (Team List -> Member History)
const TeamStackNavigator = () => {
    return (
        <TeamStack.Navigator>
            <TeamStack.Screen
                name="TeamList"
                component={TeamScreen}
                options={{ title: 'My Team' }}
            />
            <TeamStack.Screen
                name="MemberHistory"
                component={HistoryScreen}
                options={({ route }) => ({ title: route.params?.userName || 'History' })}
            />
        </TeamStack.Navigator>
    );
};

const AuthenticatedTabs = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                headerStyle: { backgroundColor: '#fff' },
                headerShadowVisible: false,
                headerTitleStyle: { fontWeight: 'bold' },
                tabBarStyle: { height: 60, paddingBottom: 10, paddingTop: 10 },
                tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
            }}
        >
            <Tab.Screen
                name="Dashboard"
                component={HomeScreen}
                options={{
                    title: 'Today',
                }}
            />
            <Tab.Screen
                name="History"
                component={HistoryScreen}
                options={{
                    title: 'My History'
                }}
            />
            <Tab.Screen
                name="Team"
                component={TeamStackNavigator}
                options={{
                    title: 'Team',
                    headerShown: false // Hide Tab header, show Stack header
                }}
            />
        </Tab.Navigator>
    );
};

const AppNavigator = () => {
    const { userToken, isLoading } = useContext(AuthContext);

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#4F46E5" />
            </View>
        )
    }

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {userToken == null ? (
                    <Stack.Screen name="Login" component={LoginScreen} />
                ) : (
                    <Stack.Screen name="Main" component={AuthenticatedTabs} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
