import React, { useMemo } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { ScrapbookCard } from '../../components/ScrapbookCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StampBadge } from '../../components/StampBadge';
import { FavouritesStackParamList } from '../../navigation/types';
import { useAppTheme } from '../../theme/useAppTheme';
import { radius, spacing } from '../../theme/tokens';
import { toggleFavouriteCountry } from './favouritesSlice';

type Props = NativeStackScreenProps<FavouritesStackParamList, 'FavouritesHome'>;

export const FavouritesScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { colors } = useAppTheme();

  const favouriteCodes = useAppSelector((state) => state.favourites.codes);
  const countries = useAppSelector((state) => state.countries.items);
  const notes = useAppSelector((state) => state.journal.notes);
  const authUser = useAppSelector((state) => state.auth.user);

  const savedCountries = useMemo(
    () =>
      favouriteCodes
        .map((code) => countries.find((c) => c.cca3 === code))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [favouriteCodes, countries]
  );

  const visitedCountryCodes = useMemo(
    () => new Set(notes.map((n) => n.countryCode)),
    [notes]
  );

  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.kicker, { color: colors.secondary }]}>
          MY DIGITAL PASSPORT
        </Text>
        <Text style={[styles.title, { color: colors.text }]}>
          Dream Destinations
        </Text>
      </View>

      <ScrapbookCard style={styles.passportHeader}>
        <View style={styles.passportTop}>
          <View>
            <Text style={[styles.passportLabel, { color: colors.textMuted }]}>
              PASSPORT HOLDER
            </Text>
            <Text style={[styles.passportHolder, { color: colors.text }]}>
              {authUser
                ? `${authUser.firstName} ${authUser.lastName}`
                : 'Wanderly Explorer'}
            </Text>
          </View>
          <StampBadge
            label={`${savedCountries.length} ${
              savedCountries.length === 1 ? 'dream destination' : 'dream destinations'
            }`}
            variant="primary"
          />
        </View>
      </ScrapbookCard>

      <FlatList
        data={savedCountries}
        keyExtractor={(item) => item.cca3}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const hasNotes = visitedCountryCodes.has(item.cca3);
          return (
            <Pressable
              onPress={() =>
                navigation.navigate('CountryDetail', { countryCode: item.cca3 })
              }
              style={{ marginBottom: spacing.sm + 4 }}
            >
              <ScrapbookCard style={styles.stampCard}>
                <View style={styles.stampRow}>
                  <Image
                    source={{ uri: item.flags.png }}
                    style={[styles.flag, { borderColor: colors.border }]}
                  />
                  <View style={styles.meta}>
                    <Text style={[styles.name, { color: colors.text }]}>
                      {item.name.common}
                    </Text>
                    <Text style={[styles.sub, { color: colors.textMuted }]}>
                      {item.capital?.[0] || 'No official capital'} • {item.region}
                    </Text>
                    <View style={styles.badges}>
                      <StampBadge
                        label={hasNotes ? 'Journaled' : 'Dream Stamp'}
                        variant={hasNotes ? 'primary' : 'accent'}
                      />
                      <StampBadge label={item.cca3} />
                    </View>
                  </View>

                  <Pressable
                    onPress={() => void dispatch(toggleFavouriteCountry(item.cca3))}
                    hitSlop={10}
                    accessibilityLabel={`Remove ${item.name.common} from favourites`}
                    style={[
                      styles.removeBtn,
                      {
                        backgroundColor: colors.surfaceAlt,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Ionicons name="bookmark" size={18} color={colors.accent} />
                  </Pressable>
                </View>
              </ScrapbookCard>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <ScrapbookCard style={styles.emptyCard}>
            <Ionicons name="airplane-outline" size={34} color={colors.secondary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No dream destinations pinned yet
            </Text>
            <Text style={[styles.emptySub, { color: colors.textMuted }]}>
              Tap the bookmark icon on any country in Explore to stamp it into
              your Digital Passport.
            </Text>
            <Pressable
              onPress={() =>
                navigation.getParent()?.navigate('ExploreTab' as never)
              }
              style={[styles.exploreBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.exploreBtnText, { color: colors.primaryText }]}>
                Explore Countries
              </Text>
            </Pressable>
          </ScrapbookCard>
        }
      />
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
  passportHeader: {
    marginBottom: spacing.md,
  },
  passportTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  passportLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  passportHolder: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  stampCard: {
    padding: spacing.sm + 4,
  },
  stampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
  },
  flag: {
    width: 66,
    height: 46,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  meta: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
  },
  sub: {
    fontSize: 12,
  },
  badges: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
    marginTop: 2,
  },
  removeBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  exploreBtn: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 3,
    borderRadius: radius.pill,
  },
  exploreBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});