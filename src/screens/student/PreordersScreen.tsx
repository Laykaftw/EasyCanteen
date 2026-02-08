import { useCallback, useEffect, useMemo, useState } from 'react';
import { SafeAreaView, View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { colors, spacing, typography } from '../../utils/theme';
import { useAuth } from '../../services/AuthContext';
import { SupabasePreOrderRepository } from '../../repositories/SupabaseRepository';
import { PreOrder } from '../../domain/PreOrder';
import { Header } from '../../components/ui/Header';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export const PreordersScreen = () => {
  const { session, signOut } = useAuth();
  const [orders, setOrders] = useState<PreOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const repo = useMemo(() => new SupabasePreOrderRepository(), []);

  const load = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      if (!session?.user?.id) {
        setOrders([]);
        setLoading(false);
        return;
      }
      const data = await repo.listByStudent(session.user.id);
      setOrders(data ?? []);
    } catch (e) {
      console.error('[PreordersScreen] load error', e);
      setError(e instanceof Error ? e.message : 'Failed to load preorders');
      setOrders([]);
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [repo, session]);

  useEffect(() => {
    load(true);
  }, [load]);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray50 }}>
        <Header title="My Orders" right={<Button title="Logout" variant="ghost" onPress={handleLogout} />} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray50 }}>
      <Header title="My Orders" subtitle="Review your past preorders and statuses." right={<Button title="Logout" variant="ghost" onPress={handleLogout} />} />

      {error ? (
        <View style={{ padding: spacing.lg }}>
          <Card>
            <Text style={[typography.h3, { color: colors.danger }]}>Error</Text>
            <Text style={[typography.body, { color: colors.gray700, marginTop: spacing.sm }]}>{error}</Text>
            <View style={{ marginTop: spacing.lg }}>
              <Button title="Try Again" onPress={() => load(true)} />
            </View>
          </Card>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => o.id}
          contentContainerStyle={{ padding: spacing.lg }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(false); setRefreshing(false); }} />}
          ListEmptyComponent={() => (
            <View style={{ padding: spacing.lg, alignItems: 'center' }}>
              <Card>
                <Text style={[typography.body, { color: colors.gray600 }]}>You have no past orders.</Text>
              </Card>
            </View>
          )}
          renderItem={({ item }) => (
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm }}>
                <Text style={[typography.bodyBold, { color: colors.gray900 }]}>{new Date(item.menuDate).toLocaleDateString()}</Text>
                <Text style={[typography.small, { color: colors.gray500 }]}>{item.status}</Text>
              </View>
              <View>
                {Array.isArray(item.items) ? item.items.map((it: any, idx: number) => (
                  <View key={idx} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                    <Text style={[typography.body, { color: colors.gray800 }]}>{it.name || it.title || JSON.stringify(it)}</Text>
                    <Text style={[typography.small, { color: colors.gray600 }]}>{it.qty ? `x${it.qty}` : ''}</Text>
                  </View>
                )) : <Text style={[typography.body, { color: colors.gray800 }]}>No items recorded</Text>}
              </View>
            </Card>
          )}
        />
      )}
    </SafeAreaView>
  );
};
