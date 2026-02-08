import { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SupabaseMenuRepository } from '../../repositories/SupabaseRepository';
import { MenuItem } from '../../types';
import { colors, spacing, typography } from '../../utils/theme';
import { useAuth } from '../../services/AuthContext';
import { Header } from '../../components/ui/Header';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const menuRepository = new SupabaseMenuRepository();

export const CreateMenuScreen = () => {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const { signOut, role, session } = useAuth();

  useEffect(() => {
    console.log('[CreateMenuScreen] Component loaded - Role:', role, 'Session:', session?.user?.id);
  }, [role, session]);

  const addItem = () => {
    if (!name.trim() || !price) return;
    const newItem: MenuItem = {
      id: `${Date.now()}`,
      name,
      description,
      price: Number(price)
    };
    setItems((prev) => [...prev, newItem]);
    setName('');
    setDescription('');
    setPrice('');
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const publishMenu = async () => {
    setMessage(null);
    if (items.length === 0) {
      setMessage('Add at least one item before publishing');
      return;
    }
    setPublishing(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      console.log('[CreateMenuScreen] Publishing menu for date:', today);
      
      // Step 1: Create menu header (unpublished)
      const menu = await menuRepository.createMenu({
        id: `${Date.now()}`,
        date: today,
        items: [],
        published: false
      });
      console.log('[CreateMenuScreen] Menu created with ID:', menu.id);
      
      // Step 2: Add menu items to the menu_items table
      await menuRepository.createMenuItems(menu.id, items);
      console.log('[CreateMenuScreen] Menu items added');
      
      // Step 3: Publish the menu
      await menuRepository.publishMenu(menu.id);
      console.log('[CreateMenuScreen] Menu published');
      
      setMessage('✓ Menu published successfully!');
      setItems([]);
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : 'Unable to publish menu';
      console.error('[CreateMenuScreen] Error publishing menu:', errorMsg, e);
      setMessage(errorMsg);
    } finally {
      setPublishing(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray50 }}>
      <Header title="Create Menu" right={<Button title="Logout" variant="ghost" onPress={handleLogout} />} />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xl }}>
        {/* Message */}
        {message && (
          <Card style={{ backgroundColor: message.includes('✓') ? '#dcfce7' : '#fee2e2' }}>
            <Text style={[typography.small, { color: message.includes('✓') ? colors.secondary : colors.danger }]}>{message}</Text>
          </Card>
        )}

        {/* Add Item Form */}
        <Card style={{ backgroundColor: colors.gray50 }}>
          <Text style={[typography.bodyBold, { color: colors.gray900, marginBottom: spacing.lg }]}>Add Menu Item</Text>

          <Text style={[typography.smallBold, { color: colors.gray700, marginBottom: spacing.sm }]}>Item Name</Text>
          <TextInput placeholder="e.g., Pasta Primavera" placeholderTextColor={colors.gray400} value={name} onChangeText={setName} editable={!publishing} style={{ borderWidth: 1, borderColor: colors.gray300, borderRadius: 8, padding: spacing.md, fontSize: 14, color: colors.gray900, marginBottom: spacing.lg, backgroundColor: colors.white }} />

          <Text style={[typography.smallBold, { color: colors.gray700, marginBottom: spacing.sm }]}>Description</Text>
          <TextInput placeholder="e.g., Fresh vegetables with olive oil" placeholderTextColor={colors.gray400} value={description} onChangeText={setDescription} editable={!publishing} multiline numberOfLines={2} style={{ borderWidth: 1, borderColor: colors.gray300, borderRadius: 8, padding: spacing.md, fontSize: 14, color: colors.gray900, marginBottom: spacing.lg, backgroundColor: colors.white, textAlignVertical: 'top' }} />

          <Text style={[typography.smallBold, { color: colors.gray700, marginBottom: spacing.sm }]}>Price ($)</Text>
          <TextInput placeholder="8.50" placeholderTextColor={colors.gray400} keyboardType="decimal-pad" value={price} onChangeText={setPrice} editable={!publishing} style={{ borderWidth: 1, borderColor: colors.gray300, borderRadius: 8, padding: spacing.md, fontSize: 14, color: colors.gray900, marginBottom: spacing.lg, backgroundColor: colors.white }} />

          <Button title="+ Add Item" onPress={addItem} disabled={!name.trim() || !price || publishing} style={{ backgroundColor: !name.trim() || !price || publishing ? colors.gray400 : undefined }} />
        </Card>

        {/* Items List */}
        {items.length > 0 && (
          <>
            <Text style={[typography.bodyBold, { color: colors.gray900, marginBottom: spacing.lg }]}>Items ({items.length})</Text>
            <FlatList data={items} keyExtractor={(item) => item.id} scrollEnabled={false} renderItem={({ item }) => (
              <Card style={{ borderLeftWidth: 4, borderLeftColor: colors.secondary, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyBold, { color: colors.gray900, marginBottom: spacing.sm }]}>{item.name}</Text>
                  <Text style={[typography.small, { color: colors.gray600, marginBottom: spacing.sm }]}>{item.description}</Text>
                  <Text style={[typography.bodyBold, { color: colors.primary }]}>${item.price.toFixed(2)}</Text>
                </View>
                <Button title="Remove" variant="danger" onPress={() => removeItem(item.id)} disabled={publishing} />
              </Card>
            )} />
          </>
        )}

        {/* Publish Button */}
        <View style={{ marginTop: spacing.lg }}>
          {publishing ? <ActivityIndicator /> : <Button title="Publish Menu" onPress={publishMenu} disabled={publishing || items.length === 0} />}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
