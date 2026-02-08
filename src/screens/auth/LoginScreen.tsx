import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { colors, spacing, typography } from '../../utils/theme';
import { useAuth } from '../../services/AuthContext';

type LoginScreenProps = {
  onSignUpPress: () => void;
};

export const LoginScreen = ({ onSignUpPress }: LoginScreenProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, error } = useAuth();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      console.log('Login validation failed: empty email or password');
      return;
    }
    console.log('Attempting login for:', email);
    setLoading(true);
    try {
      await signIn(email, password);
      console.log('Login completed successfully');
    } catch (e) {
      console.error('Login error in component:', e);
      // Error is managed by context
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.lg }}>
          {/* Header */}
          <View style={{ marginBottom: spacing.xxxl, alignItems: 'center' }}>
            <Text style={[typography.h1, { color: colors.primary, marginBottom: spacing.md }]}>
              EasyCanteen
            </Text>
            <Text style={[typography.small, { color: colors.gray500 }]}>
              Smart canteen pre-ordering
            </Text>
          </View>

          {/* Email Input */}
          <View style={{ marginBottom: spacing.lg }}>
            <Text style={[typography.smallBold, { color: colors.gray700, marginBottom: spacing.sm }]}>
              Email
            </Text>
            <TextInput
              placeholder="your@email.com"
              placeholderTextColor={colors.gray400}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              editable={!loading}
              style={{
                borderWidth: 1,
                borderColor: colors.gray300,
                borderRadius: 8,
                padding: spacing.md,
                fontSize: 16,
                color: colors.gray900,
                backgroundColor: colors.gray50
              }}
            />
          </View>

          {/* Password Input */}
          <View style={{ marginBottom: spacing.lg }}>
            <Text style={[typography.smallBold, { color: colors.gray700, marginBottom: spacing.sm }]}>
              Password
            </Text>
            <TextInput
              placeholder="••••••••"
              placeholderTextColor={colors.gray400}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!loading}
              style={{
                borderWidth: 1,
                borderColor: colors.gray300,
                borderRadius: 8,
                padding: spacing.md,
                fontSize: 16,
                color: colors.gray900,
                backgroundColor: colors.gray50
              }}
            />
          </View>

          {/* Error Message */}
          {error && (
            <View style={{ marginBottom: spacing.lg, backgroundColor: '#fee2e2', padding: spacing.md, borderRadius: 8 }}>
              <Text style={[typography.small, { color: colors.danger }]}>{error}</Text>
            </View>
          )}

          {/* Login Button */}
          <TouchableOpacity
            disabled={loading || !email.trim() || !password.trim()}
            onPress={handleLogin}
            style={{
              backgroundColor: loading ? colors.gray400 : colors.primary,
              paddingVertical: spacing.md,
              borderRadius: 8,
              alignItems: 'center',
              marginBottom: spacing.lg,
              opacity: loading || !email.trim() || !password.trim() ? 0.6 : 1
            }}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={[typography.bodyBold, { color: colors.white }]}>Sign In</Text>
            )}
          </TouchableOpacity>

          {/* Sign Up Link */}
          <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
            <Text style={[typography.small, { color: colors.gray600 }]}>Don't have an account? </Text>
            <TouchableOpacity onPress={onSignUpPress} disabled={loading}>
              <Text style={[typography.smallBold, { color: colors.primary }]}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
