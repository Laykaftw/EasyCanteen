import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';
import { useEffect, useState } from 'react';
import { SafeAreaView, Text, View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DailyMenuScreen } from './src/screens/student/DailyMenuScreen';
import { PreOrderScreen } from './src/screens/student/PreOrderScreen';
import { PreordersScreen } from './src/screens/student/PreordersScreen';
import { CreateMenuScreen } from './src/screens/chef/CreateMenuScreen';
import { DashboardScreen } from './src/screens/admin/DashboardScreen';
import { PreordersScreen as AdminPreordersScreen } from './src/screens/admin/PreordersScreen';
import { ManageUsersScreen } from './src/screens/admin/ManageUsersScreen';
import { AnalyticsScreen } from './src/screens/admin/AnalyticsScreen';
import { AuthGateScreen } from './src/screens/auth/AuthGateScreen';
import { StudentStackParamList, ChefStackParamList, AdminStackParamList } from './src/screens/types';
import { AuthProvider, useAuth } from './src/services/AuthContext';
import { colors } from './src/utils/theme';

const StudentStack = createNativeStackNavigator<StudentStackParamList>();
const ChefStack = createNativeStackNavigator<ChefStackParamList>();
const AdminStack = createNativeStackNavigator<AdminStackParamList>();
const RootStack = createNativeStackNavigator();

const StudentNavigator = () => (
  <StudentStack.Navigator screenOptions={{ headerShown: false }}>
    <StudentStack.Screen
      name="DailyMenu"
      component={DailyMenuScreen}
      options={{ title: 'Menu' }}
    />
    <StudentStack.Screen
      name="Preorders"
      component={PreordersScreen}
      options={{ title: 'My Orders' }}
    />
    <StudentStack.Screen
      name="PreOrder"
      component={PreOrderScreen}
      options={{ title: 'Preorder', presentation: 'modal' }}
    />
  </StudentStack.Navigator>
);

const ChefNavigator = () => (
  <ChefStack.Navigator screenOptions={{ headerShown: true, headerTintColor: colors.primary }}>
    <ChefStack.Screen
      name="CreateMenu"
      component={CreateMenuScreen}
      options={{ title: 'Create Menu', headerLargeTitle: true }}
    />
  </ChefStack.Navigator>
);

const AdminNavigator = () => (
  <AdminStack.Navigator screenOptions={{ headerShown: true, headerTintColor: colors.primary }}>
    <AdminStack.Screen
      name="Dashboard"
      component={DashboardScreen}
      options={{ title: 'Admin Dashboard', headerLargeTitle: true }}
    />
    <AdminStack.Screen
      name="Preorders"
      component={AdminPreordersScreen}
      options={{ title: 'All Preorders' }}
    />
    <AdminStack.Screen
      name="ManageUsers"
      component={ManageUsersScreen}
      options={{ title: 'Manage Users' }}
    />
    <AdminStack.Screen
      name="Analytics"
      component={AnalyticsScreen}
      options={{ title: 'Analytics' }}
    />
  </AdminStack.Navigator>
);

const RootNavigator = () => {
  const { session, role, loading } = useAuth();

  console.log('RootNavigator render - session:', session ? 'exists' : 'null', 'role:', role, 'loading:', loading);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.white }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 12, color: colors.gray600 }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {!session ? (
          <RootStack.Screen name="Auth" component={AuthGateScreen} />
        ) : role === 'student' ? (
          <RootStack.Screen name="StudentApp" component={StudentNavigator} />
        ) : role === 'chef' ? (
          <RootStack.Screen name="ChefApp" component={ChefNavigator} />
        ) : role === 'admin' ? (
          <RootStack.Screen name="AdminApp" component={AdminNavigator} />
        ) : (
          // Default to student if role is null/undefined
          <RootStack.Screen name="StudentApp" component={StudentNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}
