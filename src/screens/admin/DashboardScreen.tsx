import { useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, SafeAreaView, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, spacing, typography } from '../../utils/theme';
import { useAuth } from '../../services/AuthContext';
import { Header } from '../../components/ui/Header';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { SupabaseAdminRepository } from '../../repositories/SupabaseRepository';
import { AdminStackParamList } from '../types';

type DashboardScreenNavigationProp = NativeStackNavigationProp<AdminStackParamList, 'Dashboard'>;

const adminRepo = new SupabaseAdminRepository();

export const DashboardScreen = ({ navigation }: { navigation: DashboardScreenNavigationProp }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<{ users: number; chefs: number; orders: number } | null>(null);
  const { signOut } = useAuth();

  const loadStats = async () => {
    try {
      const [userCount, chefCount, orderCount] = await Promise.all([
        adminRepo.getUserCount(),
        adminRepo.getChefCount(),
        adminRepo.getTodayOrderCount()
      ]);
      
      setStats({ 
        users: userCount, 
        chefs: chefCount, 
        orders: orderCount 
      });
    } catch (error) {
      console.error('Failed to load admin stats:', error);
      // Set to zero instead of null to show empty state
      setStats({ users: 0, chefs: 0, orders: 0 });
    }
  };

  useEffect(() => {
    const load = async () => {
      await loadStats();
      setLoading(false);
    };
    load();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!stats) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
        <View style={{ padding: spacing.lg, alignItems: 'center' }}>
          <Text style={[typography.h3, { color: colors.gray700 }]}>No data available</Text>
        </View>
      </SafeAreaView>
    );
  }

  const StatCard = ({ label, value, color: bgColor }: { label: string; value: number; color: string }) => (
    <View
      style={{
        backgroundColor: bgColor,
        borderRadius: 16,
        padding: spacing.xl,
        marginBottom: spacing.lg,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8
      }}
    >
      <Text style={[typography.small, { color: colors.white, marginBottom: spacing.sm, opacity: 0.9 }]}>
        {label}
      </Text>
      <Text style={[typography.h1, { color: colors.white, fontSize: 42, fontWeight: '700' }]}>
        {value}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray50 }}>
      <Header title="Admin Dashboard" right={<Button title="Logout" variant="ghost" onPress={handleLogout} />} />

      <ScrollView 
        contentContainerStyle={{ padding: spacing.lg }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
      >
        {/* Welcome Section */}
        <View style={{ marginBottom: spacing.xl }}>
          <Text style={[typography.h2, { color: colors.gray900, marginBottom: spacing.sm, fontSize: 28, fontWeight: '700' }]}>
            Welcome, Admin
          </Text>
          <Text style={[typography.body, { color: colors.gray600 }] }>
            Monitor your canteen operations at a glance
          </Text>
        </View>

        {/* Key Metrics */}
        <View style={{ marginBottom: spacing.xl }}>
          <Text style={[typography.bodyBold, { color: colors.gray900, marginBottom: spacing.md, fontSize: 18 }]}>
            ⚡ 📊 Overview
          </Text>
          <Card style={{ marginBottom: spacing.md }}>
            <StatCard label="Total Students" value={stats.users} color={colors.primary} />
          </Card>
          <Card style={{ marginBottom: spacing.md }}>
            <StatCard label="Chef Accounts" value={stats.chefs} color={colors.secondary} />
          </Card>
          <Card>
            <StatCard label="Preorders Today" value={stats.orders} color="#f59e0b" />
          </Card>
        </View>

        {/* Action Cards */}
        <View style={{ marginTop: spacing.xxxl }}>
          <Text style={[typography.bodyBold, { color: colors.gray900, marginBottom: spacing.lg }]}>
            Quick Actions
          </Text>

          <Card style={{ marginBottom: spacing.md }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={[typography.bodyBold, { color: colors.gray900 }]}>Manage Users</Text>
                <Text style={[typography.small, { color: colors.gray600, marginTop: spacing.sm }]}>Add, edit, or remove users</Text>
              </View>
              <Button title="Open" variant="ghost" onPress={() => navigation.navigate('ManageUsers')} />
            </View>
          </Card>

          <Card style={{ marginBottom: spacing.md }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={[typography.bodyBold, { color: colors.gray900 }]}>View Preorders</Text>
                <Text style={[typography.small, { color: colors.gray600, marginTop: spacing.sm }]}>Check pending and fulfilled orders</Text>
              </View>
              <Button title="Open" variant="ghost" onPress={() => navigation.navigate('Preorders')} />
            </View>
          </Card>

          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={[typography.bodyBold, { color: colors.gray900 }]}>Analytics</Text>
                <Text style={[typography.small, { color: colors.gray600, marginTop: spacing.sm }]}>View detailed performance metrics</Text>
              </View>
              <Button title="Open" variant="ghost" onPress={() => navigation.navigate('Analytics')} />
            </View>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
