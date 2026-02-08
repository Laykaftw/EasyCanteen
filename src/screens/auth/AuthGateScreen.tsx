import { useState } from 'react';
import { SafeAreaView, ScrollView, Text, View, ActivityIndicator } from 'react-native';
import { colors, spacing, typography } from '../../utils/theme';
import { LoginScreen } from './LoginScreen';
import { SignupScreen } from './SignupScreen';

export const AuthGateScreen = () => {
  const [isLoginMode, setIsLoginMode] = useState(true);

  if (isLoginMode) {
    return <LoginScreen onSignUpPress={() => setIsLoginMode(false)} />;
  } else {
    return <SignupScreen onLoginPress={() => setIsLoginMode(true)} />;
  }
};
