import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StudentStackParamList } from '../types';
import { ConcretePreOrderBuilder } from '../../domain/ConcretePreOrderBuilder';
import { PreOrderDirector } from '../../domain/PreOrderDirector';
import { SupabasePreOrderRepository } from '../../repositories/SupabaseRepository';
import { colors, spacing, typography } from '../../utils/theme';
import { useAuth } from '../../services/AuthContext';

const preOrderRepository = new SupabasePreOrderRepository();

const cutoffTime = (menuDate: string) => {
  const cutoff = new Date(menuDate);
  cutoff.setHours(23, 59, 59, 999);
  return cutoff.toISOString();
};

type Props = NativeStackScreenProps<StudentStackParamList, 'PreOrder'>;

export const PreOrderScreen = ({ route, navigation }: Props) => {
  const { menuId, menuDate, items } = route.params;
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [pickupTime, setPickupTime] = useState<Date | null>(null);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const { session } = useAuth();

  const director = useMemo(() => new PreOrderDirector(new ConcretePreOrderBuilder()), []);

  const selectedItems = items.filter((item) => (quantities[item.id] ?? 0) > 0);
  const totalPrice = selectedItems.reduce((sum, item) => sum + item.price * (quantities[item.id] ?? 0), 0);

  const handleQuantityChange = (id: string, quantity: string) => {
    const num = parseInt(quantity, 10);
    if (isNaN(num) || num < 0) {
      setQuantities((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    } else {
      setQuantities((prev) => ({ ...prev, [id]: num }));
    }
  };

  const handleSubmit = async () => {
    setError(null);
    if (!session?.user?.id) {
      setError('Please sign in again to submit a preorder');
      return;
    }
    if (selectedItems.length === 0) {
      setError('Please select at least one item');
      return;
    }
    setSubmitting(true);
    try {
      const preorder = director.build({
        studentId: session.user.id,
        menuId,
        menuDate,
        items: selectedItems.map((item) => ({
          menuItemId: item.id,
          name: item.name,
          price: item.price,
          quantity: quantities[item.id]
        })),
        pickupTime: pickupTime ? pickupTime.toISOString() : undefined,
        notes: notes || undefined,
        cutoffTime: cutoffTime(menuDate)
      });

      await preOrderRepository.create(preorder);
      setStatus('✓ Preorder submitted successfully!');
      setTimeout(() => {
        navigation.goBack();
      }, 2000);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to submit preorder');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xl }}>
        {/* Header */}
        <Text style={[typography.h2, { color: colors.gray900, marginBottom: spacing.lg }]}>Build Your Order</Text>

        {/* Menu Items */}
        <Text style={[typography.bodyBold, { color: colors.gray700, marginBottom: spacing.md }]}>
          Select Items
        </Text>
        {items.map((item) => (
          <View
            key={item.id}
            style={{
              backgroundColor: colors.gray50,
              borderRadius: 12,
              padding: spacing.lg,
              marginBottom: spacing.md,
              borderWidth: (quantities[item.id] ?? 0) > 0 ? 2 : 1,
              borderColor: (quantities[item.id] ?? 0) > 0 ? colors.primary : colors.gray300
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyBold, { color: colors.gray900 }]}>{item.name}</Text>
                <Text style={[typography.small, { color: colors.gray600 }]}>${item.price.toFixed(2)}</Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: colors.gray300
                }}
              >
                <TouchableOpacity
                  onPress={() => handleQuantityChange(item.id, Math.max(0, (quantities[item.id] ?? 0) - 1).toString())}
                  style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.sm }}
                >
                  <Text style={[typography.bodyBold, { color: colors.primary }]}>−</Text>
                </TouchableOpacity>
                <Text style={[typography.bodyBold, { color: colors.gray900, paddingHorizontal: spacing.md }]}>
                  {quantities[item.id] ?? 0}
                </Text>
                <TouchableOpacity
                  onPress={() => handleQuantityChange(item.id, ((quantities[item.id] ?? 0) + 1).toString())}
                  style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.sm }}
                >
                  <Text style={[typography.bodyBold, { color: colors.primary }]}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}

        {/* Pickup Time */}
        <Text style={[typography.bodyBold, { color: colors.gray700, marginBottom: spacing.md, marginTop: spacing.lg }]}>
          Pickup Time
        </Text>
        <TouchableOpacity
          onPress={() => setShowPicker(true)}
          disabled={submitting}
          style={{
            borderWidth: 1,
            borderColor: colors.gray300,
            borderRadius: 8,
            padding: spacing.md,
            marginBottom: spacing.lg,
            backgroundColor: colors.white
          }}
        >
          <Text style={[typography.body, { color: pickupTime ? colors.gray900 : colors.gray400 }]}>
            {pickupTime ? pickupTime.toLocaleString() : 'Select date & time'}
          </Text>
        </TouchableOpacity>
        {showPicker && (
          <DateTimePicker
            value={pickupTime ?? new Date()}
            mode="datetime"
            display="default"
            onChange={(event: DateTimePickerEvent, selectedDate?: Date) => {
              setShowPicker(false);
              if (event.type === 'set' && selectedDate) {
                setPickupTime(selectedDate);
              }
            }}
          />
        )}

        {/* Notes */}
        <Text style={[typography.bodyBold, { color: colors.gray700, marginBottom: spacing.md }]}>
          Special Instructions
        </Text>
        <TextInput
          placeholder="No onions, extra sauce, etc."
          placeholderTextColor={colors.gray400}
          value={notes}
          onChangeText={setNotes}
          editable={!submitting}
          multiline
          numberOfLines={3}
          style={{
            borderWidth: 1,
            borderColor: colors.gray300,
            borderRadius: 8,
            padding: spacing.md,
            fontSize: 14,
            color: colors.gray900,
            marginBottom: spacing.lg,
            textAlignVertical: 'top'
          }}
        />

        {/* Error Message */}
        {error && (
          <View style={{ backgroundColor: '#fee2e2', padding: spacing.md, borderRadius: 8, marginBottom: spacing.lg }}>
            <Text style={[typography.small, { color: colors.danger }]}>{error}</Text>
          </View>
        )}

        {/* Success Message */}
        {status && (
          <View style={{ backgroundColor: '#dcfce7', padding: spacing.md, borderRadius: 8, marginBottom: spacing.lg }}>
            <Text style={[typography.small, { color: colors.secondary }]}>{status}</Text>
          </View>
        )}

        {/* Order Summary */}
        <View
          style={{
            backgroundColor: colors.gray50,
            padding: spacing.lg,
            borderRadius: 12,
            marginBottom: spacing.lg,
            borderTopWidth: 2,
            borderTopColor: colors.primary
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md }}>
            <Text style={[typography.bodyBold, { color: colors.gray700 }]}>Items Selected:</Text>
            <Text style={[typography.bodyBold, { color: colors.gray900 }]}>{selectedItems.length}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={[typography.h3, { color: colors.gray700 }]}>Total:</Text>
            <Text style={[typography.h3, { color: colors.primary }]}>${totalPrice.toFixed(2)}</Text>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          disabled={submitting || selectedItems.length === 0}
          onPress={handleSubmit}
          style={{
            backgroundColor: submitting || selectedItems.length === 0 ? colors.gray400 : colors.primary,
            paddingVertical: spacing.lg,
            borderRadius: 12,
            alignItems: 'center',
            opacity: submitting || selectedItems.length === 0 ? 0.6 : 1
          }}
        >
          {submitting ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={[typography.bodyBold, { color: colors.white }]}>Submit Preorder</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};
