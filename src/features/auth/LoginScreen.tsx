import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { ScrapbookCard } from '../../components/ScrapbookCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AuthStackParamList } from '../../navigation/types';
import { useAppTheme } from '../../theme/useAppTheme';
import { radius, spacing } from '../../theme/tokens';
import { clearAuthError, loginUser } from './authSlice';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { colors } = useAppTheme();
  const { status, error } = useAppSelector((state) => state.auth);

  const [username, setUsername] = useState('emilys');
  const [password, setPassword] = useState('emilyspass');
  const [fieldError, setFieldError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleLogin = () => {
    if (!username.trim() || !password.trim()) {
      setFieldError('Please enter both username/email and password.');
      return;
    }
    setFieldError(null);
    void dispatch(loginUser({ username, password }));
  };

  const activeError = fieldError || error;

  return (
    <ScreenContainer style={styles.container}>
      <Pressable
        onPress={() => navigation.goBack()}
        style={[
          styles.backBtn,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Ionicons name="arrow-back" size={20} color={colors.text} />
      </Pressable>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.kicker, { color: colors.secondary }]}>
          PASSPORT CHECK-IN
        </Text>
        <Text style={[styles.title, { color: colors.text }]}>Welcome Back</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>
          Sign in with your DummyJSON credentials or registered account.
        </Text>

        {activeError && (
          <View
            style={[
              styles.errorBox,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.danger },
            ]}
          >
            <Ionicons name="alert-circle" size={16} color={colors.danger} />
            <Text style={[styles.errorText, { color: colors.danger }]}>
              {activeError}
            </Text>
          </View>
        )}

        <ScrapbookCard style={styles.card}>
          <Text style={[styles.label, { color: colors.textMuted }]}>
            USERNAME OR EMAIL
          </Text>
          <TextInput
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            placeholder="emilys"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              {
                color: colors.text,
                backgroundColor: colors.background,
                borderColor: colors.border,
              },
            ]}
          />

          <Text style={[styles.label, { color: colors.textMuted }]}>
            PASSWORD
          </Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              {
                color: colors.text,
                backgroundColor: colors.background,
                borderColor: colors.border,
              },
            ]}
          />

          <Pressable
            onPress={handleLogin}
            disabled={status === 'loading'}
            style={[styles.submitBtn, { backgroundColor: colors.primary }]}
          >
            {status === 'loading' ? (
              <ActivityIndicator color={colors.primaryText} />
            ) : (
              <Text style={[styles.submitText, { color: colors.primaryText }]}>
                Sign In to Wanderly
              </Text>
            )}
          </Pressable>
        </ScrapbookCard>

        <Pressable
          onPress={() => navigation.navigate('Register')}
          style={styles.switchLink}
        >
          <Text style={[styles.switchText, { color: colors.textMuted }]}>
            New traveler?{' '}
            <Text style={{ color: colors.primary, fontWeight: '700' }}>
              Create an account
            </Text>
          </Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginTop: 4,
  },
  sub: {
    fontSize: 14,
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm + 2,
    borderRadius: radius.sm,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  card: {
    gap: spacing.sm,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginTop: spacing.xs,
  },
  input: {
    height: 46,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.sm + 4,
    fontSize: 15,
  },
  submitBtn: {
    height: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  submitText: {
    fontSize: 15,
    fontWeight: '700',
  },
  switchLink: {
    marginTop: spacing.lg,
    alignItems: 'center',
  },
  switchText: {
    fontSize: 14,
  },
});