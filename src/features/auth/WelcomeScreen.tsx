import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScrapbookCard } from '../../components/ScrapbookCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StampBadge } from '../../components/StampBadge';
import { AuthStackParamList } from '../../navigation/types';
import { useAppTheme } from '../../theme/useAppTheme';
import { radius, spacing } from '../../theme/tokens';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useAppTheme();

  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.hero}>
        <View
          style={[
            styles.emblem,
            { backgroundColor: colors.primary, borderColor: colors.border },
          ]}
        >
          <Ionicons name="compass" size={40} color={colors.primaryText} />
        </View>
        <View style={styles.badgeWrap}>
          <StampBadge label="Discover Beyond Borders" variant="accent" />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Wanderly</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Explore world destinations, collect dream passport stamps, and preserve
          personal field notes with Polaroid photos.
        </Text>
      </View>

      <ScrapbookCard style={styles.card}>
        <Pressable
          onPress={() => navigation.navigate('Login')}
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.primaryText, { color: colors.primaryText }]}>
            Log In
          </Text>
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate('Register')}
          style={[
            styles.secondaryBtn,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.secondaryText, { color: colors.text }]}>
            Create Account
          </Text>
        </Pressable>
      </ScrapbookCard>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm + 4,
  },
  badgeWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblem: {
    width: 80,
    height: 80,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 340,
  },
  card: {
    gap: spacing.sm + 4,
    marginBottom: spacing.md,
  },
  primaryBtn: {
    height: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    height: 48,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    fontSize: 15,
    fontWeight: '700',
  },
});