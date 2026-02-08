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

type SignupScreenProps = {
  onLoginPress: () => void;
};

export const SignupScreen = ({ onLoginPress }: SignupScreenProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp, error } = useAuth();

  const handleSignUp = async () => {
    if (!email.trim() || !password.trim()) {
      return;
    }
    if (password !== confirmPassword) {
      return;
    }
    setLoading(true);
    try {
      console.log('Attempting signup for:', email);
      await signUp(email, password);
      console.log('Signup completed successfully');
    } catch (e) {
      console.error('Signup error in component:', e);
      // Error is managed by context
    } finally {
      setLoading(false);
    }
  };

  const passwordsMatch = password === confirmPassword && password.length > 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.lg }}>
          {/* Header */}
          <View style={{ marginBottom: spacing.xxxl, alignItems: 'center' }}>
            <Text style={[typography.h1, { color: colors.primary, marginBottom: spacing.md }]}>
              Join EasyCanteen
            </Text>
            <Text style={[typography.small, { color: colors.gray500 }]}>
              Create your account to get started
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

          {/* Confirm Password Input */}
          <View style={{ marginBottom: spacing.lg }}>
            <Text style={[typography.smallBold, { color: colors.gray700, marginBottom: spacing.sm }]}>
              Confirm Password
            </Text>
            <TextInput
              placeholder="••••••••"
              placeholderTextColor={colors.gray400}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              editable={!loading}
              style={{
                borderWidth: 1,
                borderColor: passwordsMatch || confirmPassword.length === 0 ? colors.gray300 : colors.danger,
                borderRadius: 8,
                padding: spacing.md,
                fontSize: 16,
                color: colors.gray900,
                backgroundColor: colors.gray50
              }}
            />
            {confirmPassword.length > 0 && !passwordsMatch && (
              <Text style={[typography.tiny, { color: colors.danger, marginTop: spacing.sm }]}>
                Passwords do not match
              </Text>
            )}
          </View>

          {/* Error Message */}
          {error && (
            <View style={{ marginBottom: spacing.lg, backgroundColor: '#fee2e2', padding: spacing.md, borderRadius: 8 }}>
              <Text style={[typography.small, { color: colors.danger }]}>{error}</Text>
            </View>
          )}

          {/* Sign Up Button */}
          <TouchableOpacity
            disabled={
              loading ||
              !email.trim() ||
              !password.trim() ||
              password !== confirmPassword ||
              confirmPassword.length === 0
            }
            onPress={handleSignUp}
            style={{
              backgroundColor:
                loading ||
                !email.trim() ||
                !password.trim() ||
                password !== confirmPassword ||
                confirmPassword.length === 0
                  ? colors.gray400
                  : colors.secondary,
              paddingVertical: spacing.md,
              borderRadius: 8,
              alignItems: 'center',
              marginBottom: spacing.lg,
              opacity:
                loading ||
                !email.trim() ||
                !password.trim() ||
                password !== confirmPassword ||
                confirmPassword.length === 0
                  ? 0.6
                  : 1
            }}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={[typography.bodyBold, { color: colors.white }]}>Create Account</Text>
            )}
          </TouchableOpacity>

          {/* Login Link */}
          <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
            <Text style={[typography.small, { color: colors.gray600 }]}>Already have an account? </Text>
            <TouchableOpacity onPress={onLoginPress} disabled={loading}>
              <Text style={[typography.smallBold, { color: colors.primary }]}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
