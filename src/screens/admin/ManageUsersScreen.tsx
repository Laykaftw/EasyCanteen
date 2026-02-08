import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { colors, spacing, typography } from '../../utils/theme';
import { SupabaseAdminRepository } from '../../repositories/SupabaseRepository';
import { Header } from '../../components/ui/Header';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const adminRepo = new SupabaseAdminRepository();

type User = {
  id: string;
  email: string;
  role: string;
  lastSignIn: string;
};

export const ManageUsersScreen = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [creatingChef, setCreatingChef] = useState(false);

  const loadUsers = async () => {
    try {
      const data = await adminRepo.getUsersFromAuth();
      setUsers(data);
    } catch (error) {
      console.error('Failed to load users:', error);
      setUsers([]);
    }
  };

  useEffect(() => {
    const load = async () => {
      await loadUsers();
      setLoading(false);
    };
    load();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUsers();
    setRefreshing(false);
  };

  const handleCreateChef = async () => {
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    if (!password.trim() || password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setCreatingChef(true);

    try {
      const chef = await adminRepo.createChefAccount(email, password);
      Alert.alert('Success', `Chef account created for ${chef.email}`);
      
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setShowAddModal(false);
      
      await loadUsers();
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Failed to create chef account'
      );
    } finally {
      setCreatingChef(false);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return '#ef4444';
      case 'chef':
        return colors.secondary;
      case 'student':
        return colors.primary;
      default:
        return colors.gray500;
    }
  };

  const renderUser = ({ item }: { item: User }) => (
    <View
      style={{
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: spacing.lg,
        marginBottom: spacing.md,
        borderLeftWidth: 4,
        borderLeftColor: getRoleBadgeColor(item.role),
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Text style={[typography.bodyBold, { color: colors.gray900, marginBottom: spacing.xs }]}>
            {item.email}
          </Text>
          <Text style={[typography.small, { color: colors.gray600 }]}>
            Last sign in: {new Date(item.lastSignIn).toLocaleDateString()}
          </Text>
        </View>
        <View
          style={{
            backgroundColor: getRoleBadgeColor(item.role) + '20',
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            borderRadius: 8
          }}
        >
          <Text style={[typography.small, { color: getRoleBadgeColor(item.role), fontWeight: '600' }]}>
            {item.role.toUpperCase()}
          </Text>
        </View>
      </View>
    </View>
  );

  const passwordsMatch = password === confirmPassword && password.length > 0;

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
      <Header title="User Management" subtitle={`${users.length} total users`} right={<Button title="Add" onPress={() => setShowAddModal(true)} />} />

      {/* User List */}
      {users.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xxxl }}>
          <Text style={[typography.h3, { color: colors.gray400, marginBottom: spacing.md }]}>👥</Text>
          <Text style={[typography.bodyBold, { color: colors.gray700, marginBottom: spacing.sm }]}>No users yet</Text>
          <Text style={[typography.small, { color: colors.gray500, textAlign: 'center' }]}>Users will appear here once they sign up</Text>
        </View>
      ) : (
        <FlatList
          data={users}
          renderItem={renderUser}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: spacing.lg }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
          }
        />
      )}

      {/* Add Chef Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddModal(false)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray50 }}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
            style={{ flex: 1 }}
          >
            {/* Modal Header */}
            <Header title="Add Chef Account" right={<Button title="Cancel" variant="ghost" onPress={() => setShowAddModal(false)} />} />

            <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
              <Card style={{ backgroundColor: colors.secondary + '10', borderLeftWidth: 4, borderLeftColor: colors.secondary }}>
                <Text style={[typography.smallBold, { color: colors.secondary, marginBottom: spacing.sm }]}>👨‍🍳 Creating Chef Account</Text>
                <Text style={[typography.small, { color: colors.gray700 }]}>Chef accounts can create and publish daily menus. They cannot view student preorders or access admin functions.</Text>
              </Card>

              {/* Email Input */}
              <View style={{ marginBottom: spacing.lg }}>
                <Text style={[typography.smallBold, { color: colors.gray700, marginBottom: spacing.sm }]}>
                  Email Address
                </Text>
                <TextInput
                  placeholder="chef@example.com"
                  placeholderTextColor={colors.gray400}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!creatingChef}
                  style={{
                    borderWidth: 1,
                    borderColor: colors.gray300,
                    borderRadius: 8,
                    padding: spacing.md,
                    fontSize: 16,
                    color: colors.gray900,
                    backgroundColor: colors.white
                  }}
                />
              </View>

              {/* Password Input */}
              <View style={{ marginBottom: spacing.lg }}>
                <Text style={[typography.smallBold, { color: colors.gray700, marginBottom: spacing.sm }]}>
                  Password
                </Text>
                <TextInput
                  placeholder="Minimum 6 characters"
                  placeholderTextColor={colors.gray400}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  editable={!creatingChef}
                  style={{
                    borderWidth: 1,
                    borderColor: colors.gray300,
                    borderRadius: 8,
                    padding: spacing.md,
                    fontSize: 16,
                    color: colors.gray900,
                    backgroundColor: colors.white
                  }}
                />
              </View>

              {/* Confirm Password Input */}
              <View style={{ marginBottom: spacing.xxxl }}>
                <Text style={[typography.smallBold, { color: colors.gray700, marginBottom: spacing.sm }]}>
                  Confirm Password
                </Text>
                <TextInput
                  placeholder="Re-enter password"
                  placeholderTextColor={colors.gray400}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  editable={!creatingChef}
                  style={{
                    borderWidth: 1,
                    borderColor: passwordsMatch
                      ? colors.secondary
                      : confirmPassword.length > 0
                      ? '#ef4444'
                      : colors.gray300,
                    borderRadius: 8,
                    padding: spacing.md,
                    fontSize: 16,
                    color: colors.gray900,
                    backgroundColor: colors.white
                  }}
                />
                {confirmPassword.length > 0 && !passwordsMatch && (
                  <Text style={[typography.tiny, { color: '#ef4444', marginTop: spacing.sm }]}>
                    Passwords do not match
                  </Text>
                )}
                {passwordsMatch && (
                  <Text style={[typography.tiny, { color: colors.secondary, marginTop: spacing.sm }]}>
                    ✓ Passwords match
                  </Text>
                )}
              </View>

              <View style={{ marginTop: spacing.lg }}>
                {creatingChef ? <ActivityIndicator /> : <Button title="Create Chef Account" onPress={handleCreateChef} disabled={creatingChef || !passwordsMatch || !email.trim()} />}
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};
