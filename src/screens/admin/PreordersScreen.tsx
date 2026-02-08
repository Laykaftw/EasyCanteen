import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, SafeAreaView, Text, TouchableOpacity, View } from 'react-native';
import { colors, spacing, typography } from '../../utils/theme';
import { SupabaseAdminRepository } from '../../repositories/SupabaseRepository';
import { Header } from '../../components/ui/Header';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const adminRepo = new SupabaseAdminRepository();

type PreorderItem = {
  id: string;
  studentEmail: string;
  menuDate: string;
  status: string;
  items: any;
  createdAt: string;
};

export const PreordersScreen = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [preorders, setPreorders] = useState<PreorderItem[]>([]);
  const [updating, setUpdating] = useState<string | null>(null);

  const loadPreorders = async () => {
    try {
      const data = await adminRepo.getAllPreorders();
      setPreorders(data);
    } catch (error) {
      console.error('Failed to load preorders:', error);
      setPreorders([]);
    }
  };

  useEffect(() => {
    const load = async () => {
      await loadPreorders();
      setLoading(false);
    };
    load();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPreorders();
    setRefreshing(false);
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    setUpdating(orderId);
    try {
      await adminRepo.updatePreorderStatus(orderId, newStatus);
      setPreorders(prev =>
        prev.map(order =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setUpdating(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#f59e0b';
      case 'submitted':
        return colors.primary;
      case 'fulfilled':
        return colors.secondary;
      case 'rejected':
        return '#ef4444';
      default:
        return colors.gray500;
    }
  };

  const renderOrder = ({ item }: { item: PreorderItem }) => {
    const itemCount = Array.isArray(item.items) ? item.items.length : 0;
    const isUpdating = updating === item.id;

    return (
      <Card style={{ borderLeftWidth: 4, borderLeftColor: getStatusColor(item.status) }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md }}>
          <Text style={[typography.bodyBold, { color: colors.gray900 }]}>
            {item.studentEmail}
          </Text>
          <View
            style={{
              backgroundColor: getStatusColor(item.status) + '20',
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
              borderRadius: 8
            }}
          >
            <Text style={[typography.small, { color: getStatusColor(item.status) }]}>
              {item.status.toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={[typography.small, { color: colors.gray600, marginBottom: spacing.sm }]}>
          Date: {new Date(item.menuDate).toLocaleDateString()}
        </Text>

        <Text style={[typography.small, { color: colors.gray600, marginBottom: spacing.lg }]}>
          Items: {itemCount} • Created: {new Date(item.createdAt).toLocaleDateString()}
        </Text>

        {item.status === 'pending' && (
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <Button title={isUpdating ? '...' : 'Approve'} onPress={() => updateStatus(item.id, 'submitted')} disabled={isUpdating} />
            <Button title="Reject" variant="danger" onPress={() => updateStatus(item.id, 'rejected')} disabled={isUpdating} />
          </View>
        )}

        {item.status === 'submitted' && (
          <Button title={isUpdating ? '...' : 'Mark Fulfilled'} variant="primary" onPress={() => updateStatus(item.id, 'fulfilled')} disabled={isUpdating} />
        )}
      </Card>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray50 }}>
      <Header title="All Preorders" subtitle={`${preorders.length} total orders`} />

      {preorders.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xxxl }}>
          <Text style={[typography.h3, { color: colors.gray400, marginBottom: spacing.md }]}>📦</Text>
          <Text style={[typography.bodyBold, { color: colors.gray700, marginBottom: spacing.sm }]}>No preorders yet</Text>
          <Text style={[typography.small, { color: colors.gray500, textAlign: 'center' }]}>When students place orders, they'll appear here</Text>
        </View>
      ) : (
        <FlatList
          data={preorders}
          renderItem={renderOrder}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
          }
        />
      )}
    </SafeAreaView>
  );
};
