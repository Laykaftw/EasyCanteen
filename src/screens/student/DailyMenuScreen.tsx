import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
  RefreshControl
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StudentStackParamList } from '../types';
import { SupabaseMenuRepository } from '../../repositories/SupabaseRepository';
import { DailyMenu } from '../../types';
import { colors, spacing, typography } from '../../utils/theme';
import { useAuth } from '../../services/AuthContext';
import { Header } from '../../components/ui/Header';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

type Props = NativeStackScreenProps<StudentStackParamList, 'DailyMenu'>;

export const DailyMenuScreen = ({ navigation }: Props) => {
  const [menu, setMenu] = useState<DailyMenu | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const { signOut } = useAuth();

  // create repository per-component
  const menuRepository = useMemo(() => new SupabaseMenuRepository(), []);

  const loadMenu = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const today = new Date().toISOString().slice(0, 10);
      console.log('[DailyMenuScreen] Loading menu for', today);
      const published = await menuRepository.fetchPublishedMenu(today);
      console.log('[DailyMenuScreen] Menu load result:', published ? `id=${published.id}, items=${published.items.length}` : 'null');
      setMenu(published ?? null);
    } catch (e) {
      console.error('[DailyMenuScreen] loadMenu error', e);
      setError(e instanceof Error ? e.message : 'Unable to load menu');
      setMenu(null);
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [menuRepository]);

  // Load menu once on component mount
  useEffect(() => {
    loadMenu(true);
  }, [loadMenu]);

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
        <Header title="Today’s Menu" right={<Button title="Logout" variant="ghost" onPress={handleLogout} />} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray50 }}>
        <Header title="Today’s Menu" right={<Button title="Logout" variant="ghost" onPress={handleLogout} />} />
        <View style={{ padding: spacing.lg }}>
          <Card>
            <Text style={[typography.h3, { color: colors.danger }]}>Error</Text>
            <Text style={[typography.body, { color: colors.gray600, marginTop: spacing.md }]}>{error}</Text>
            <View style={{ marginTop: spacing.lg }}>
              <Button title="Try again" onPress={() => loadMenu(true)} />
            </View>
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  if (!menu) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray50 }}>
        <Header title="Today’s Menu" subtitle="No menu published" right={<Button title="Logout" variant="ghost" onPress={handleLogout} />} />
        <View style={{ padding: spacing.lg }}>
          <Card>
            <Text style={[typography.h3, { color: colors.gray700 }]}>No Menu Available</Text>
            <Text style={[typography.small, { color: colors.gray500, marginTop: spacing.md, textAlign: 'center' }]}>The kitchen hasn’t published a menu for today yet.</Text>
            <View style={{ marginTop: spacing.lg }}>
              <Button title="Refresh" onPress={() => loadMenu(true)} />
            </View>
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray50 }}>
      <Header
        title={`Today’s Menu`}
        subtitle={new Date(menu.date).toLocaleDateString()}
        right={
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button title="My Orders" variant="ghost" onPress={() => navigation.navigate('Preorders')} style={{ marginRight: 8 }} />
            <Button title="Logout" variant="ghost" onPress={handleLogout} />
          </View>
        }
      />

      <FlatList
        data={menu.items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.lg }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await loadMenu(false); setRefreshing(false); }} />}
        renderItem={({ item }) => (
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyBold, { color: colors.gray900, marginBottom: spacing.sm }]}>{item.name}</Text>
                <Text style={[typography.small, { color: colors.gray600 }]}>{item.description}</Text>
              </View>
              <Text style={[typography.bodyBold, { color: colors.primary, marginLeft: spacing.md }]}>${item.price.toFixed(2)}</Text>
            </View>
          </Card>
        )}
        ListEmptyComponent={() => (
          <View style={{ padding: spacing.lg }}>
            <Card>
              <Text style={[typography.body, { color: colors.gray600 }]}>No items available yet. Check back soon!</Text>
            </Card>
          </View>
        )}
        ListFooterComponent={
          menu.items && menu.items.length > 0 ? (
            <View style={{ padding: spacing.lg }}>
              <Button title="Build Preorder" onPress={() => navigation.navigate('PreOrder', { menuId: menu.id, menuDate: menu.date, items: menu.items })} />
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );

};
