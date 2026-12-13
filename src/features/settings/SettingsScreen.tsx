import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { ScrapbookCard } from '../../components/ScrapbookCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StampBadge } from '../../components/StampBadge';
import { useAppTheme } from '../../theme/useAppTheme';
import { radius, spacing } from '../../theme/tokens';
import { logoutUser } from '../auth/authSlice';
import {
  persistThemeMode,
  persistTravelerName,
} from './settingsSlice';

export const SettingsScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const { colors, isDark } = useAppTheme();

  const travelerName = useAppSelector((state) => state.settings.travelerName);
  const notesCount = useAppSelector((state) => state.journal.notes.length);
  const cachedCount = useAppSelector((state) => state.countries.items.length);
  const authUser = useAppSelector((state) => state.auth.user);

  const [nameInput, setNameInput] = useState(travelerName);
  const [prevTravelerName, setPrevTravelerName] = useState(travelerName);
  const [savedNotice, setSavedNotice] = useState(false);

  if (travelerName !== prevTravelerName) {
    setPrevTravelerName(travelerName);
    setNameInput(travelerName);
  }

  const handleToggleTheme = (nextDark: boolean) => {
    void dispatch(persistThemeMode(nextDark ? 'dark' : 'light'));
  };

  const handleSaveProfile = async () => {
    await dispatch(persistTravelerName(nameInput));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.kicker, { color: colors.secondary }]}>
          PASSPORT & PREFERENCES
        </Text>
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Appearance (Remembered Theme)
        </Text>
        <ScrapbookCard>
          <View style={styles.row}>
            <View style={styles.iconCircle}>
              <Ionicons
                name={isDark ? 'moon' : 'sunny'}
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>
                Night Forest Dark Mode
              </Text>
              <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                Automatically remembered across app restarts
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={handleToggleTheme}
              trackColor={{ false: colors.border, true: colors.secondary }}
              thumbColor={isDark ? colors.primary : '#F4F3F4'}
            />
          </View>
        </ScrapbookCard>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Traveler Identity
        </Text>
        <ScrapbookCard style={{ gap: spacing.sm + 2 }}>
          <Text style={[styles.label, { color: colors.textMuted }]}>
            PASSPORT HOLDER NAME
          </Text>
          <TextInput
            value={nameInput}
            onChangeText={setNameInput}
            placeholder="Your name or handle"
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
          <View style={styles.saveRow}>
            <Pressable
              onPress={handleSaveProfile}
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.saveBtnText, { color: colors.primaryText }]}>
                Save Passport Name
              </Text>
            </Pressable>
            {savedNotice && <StampBadge label="Saved" variant="primary" />}
          </View>
        </ScrapbookCard>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Offline & Storage Status
        </Text>
        <ScrapbookCard style={{ gap: spacing.sm }}>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
              Cached World Atlas
            </Text>
            <Text style={[styles.infoVal, { color: colors.text }]}>
              {cachedCount} countries
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
              Saved Journal Entries
            </Text>
            <Text style={[styles.infoVal, { color: colors.text }]}>
              {notesCount} entries
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
              Persistence Layer
            </Text>
            <Text style={[styles.infoVal, { color: colors.text }]}>
              AsyncStorage + SecureStore
            </Text>
          </View>
        </ScrapbookCard>

        {authUser && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Signed-In Account
            </Text>
            <ScrapbookCard style={{ gap: spacing.sm }}>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                  Account Holder
                </Text>
                <Text style={[styles.infoVal, { color: colors.text }]}>
                  {authUser.firstName} {authUser.lastName}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                  Email
                </Text>
                <Text style={[styles.infoVal, { color: colors.text }]}>
                  {authUser.email}
                </Text>
              </View>
              <Pressable
                onPress={() => void dispatch(logoutUser())}
                style={[
                  styles.saveBtn,
                  {
                    backgroundColor: colors.danger,
                    alignSelf: 'flex-start',
                    marginTop: spacing.xs,
                  },
                ]}
              >
                <Text style={[styles.saveBtnText, { color: '#FFFFFF' }]}>
                  Log Out
                </Text>
              </Pressable>
            </ScrapbookCard>
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
  },
  header: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm + 4,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  scroll: {
  paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  rowSub: {
    fontSize: 12,
    marginTop: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  input: {
    height: 44,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.sm + 4,
    fontSize: 15,
  },
  saveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
  },
  saveBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
  },
  saveBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 13,
  },
  infoVal: {
    fontSize: 13,
    fontWeight: '700',
  },
});