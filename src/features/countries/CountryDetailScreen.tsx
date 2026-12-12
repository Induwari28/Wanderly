import React, { useMemo } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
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
import { ExploreStackParamList } from '../../navigation/types';
import { useAppTheme } from '../../theme/useAppTheme';
import { radius, spacing } from '../../theme/tokens';
import { toggleFavouriteCountry } from '../favourites/favouritesSlice';

type Props = NativeStackScreenProps<ExploreStackParamList, 'CountryDetail'>;

export const CountryDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { countryCode } = route.params;
  const dispatch = useAppDispatch();
  const { colors } = useAppTheme();

  const countries = useAppSelector((state) => state.countries.items);
  const allNotes = useAppSelector((state) => state.journal.notes);
  const isFavorite = useAppSelector((state) =>
    state.favourites.codes.includes(countryCode)
  );

  const country = useMemo(
    () => countries.find((c) => c.cca3 === countryCode),
    [countries, countryCode]
  );

  const countryNotes = useMemo(
    () => allNotes.filter((n) => n.countryCode === countryCode),
    [allNotes, countryCode]
  );

  const borderCountries = useMemo(() => {
    if (!country?.borders?.length) return [];
    return country.borders
      .map((code) => countries.find((c) => c.cca3 === code))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [country, countries]);

  if (!country) {
    return (
      <ScreenContainer style={styles.centered}>
        <Text style={{ color: colors.text }}>Country not found.</Text>
      </ScreenContainer>
    );
  }

  const currencies = country.currencies
    ? Object.values(country.currencies)
        .map((c) => `${c.name}${c.symbol ? ` (${c.symbol})` : ''}`)
        .join(', ')
    : 'N/A';

  const languages = country.languages
    ? Object.values(country.languages).join(', ')
    : 'N/A';

  return (
    <ScreenContainer>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
          {country.name.common}
        </Text>
        <Pressable
          onPress={() => void dispatch(toggleFavouriteCountry(country.cca3))}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          accessibilityLabel={isFavorite ? 'Remove from favourites' : 'Save to favourites'}
        >
          <Ionicons
            name={isFavorite ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={isFavorite ? colors.accent : colors.text}
          />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <ScrapbookCard style={styles.heroCard}>
          <View style={[styles.flagWrapper, { borderColor: colors.border }]}>
            <Image
              source={{ uri: country.flags.png }}
              style={styles.heroFlag}
              resizeMode="cover"
            />
          </View>

          <View style={styles.heroMeta}>
            <View style={styles.badgeRow}>
              <StampBadge label={country.region} variant="primary" />
              {country.subregion ? <StampBadge label={country.subregion} /> : null}
            </View>
            <Text style={[styles.commonName, { color: colors.text }]}>
              {country.name.common}
            </Text>
            <Text style={[styles.officialName, { color: colors.textMuted }]}>
              {country.name.official}
            </Text>
          </View>
        </ScrapbookCard>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Passport Facts
        </Text>
        <ScrapbookCard style={styles.factsCard}>
          <FactRow
            icon="business-outline"
            label="Capital"
            value={country.capital?.join(', ') || 'None'}
          />
          <FactRow
            icon="people-outline"
            label="Population"
            value={country.population.toLocaleString()}
          />
          <FactRow
            icon="cash-outline"
            label="Currency"
            value={currencies}
          />
          <FactRow
            icon="chatbubbles-outline"
            label="Languages"
            value={languages}
          />
          <FactRow
            icon="map-outline"
            label="Area"
            value={country.area ? `${country.area.toLocaleString()} km²` : 'N/A'}
          />
          <FactRow
            icon="time-outline"
            label="Timezones"
            value={country.timezones?.slice(0, 2).join(', ') || 'N/A'}
            isLast
          />
        </ScrapbookCard>

        {borderCountries.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Neighboring Borders
            </Text>
            <View style={styles.borderWrap}>
              {borderCountries.map((neighbor) => (
                <Pressable
                  key={neighbor.cca3}
                  onPress={() =>
                    navigation.push('CountryDetail', { countryCode: neighbor.cca3 })
                  }
                  style={[
                    styles.borderChip,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Image
                    source={{ uri: neighbor.flags.png }}
                    style={styles.miniFlag}
                  />
                  <Text style={[styles.borderText, { color: colors.text }]}>
                    {neighbor.name.common}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

        <View style={styles.journalHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 0 }]}>
            My Field Notes ({countryNotes.length})
          </Text>
          <Pressable
            onPress={() =>
              navigation.navigate('NoteEditor', {
                countryCode: country.cca3,
                countryName: country.name.common,
              })
            }
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
          >
            <Ionicons name="add" size={16} color={colors.primaryText} />
            <Text style={[styles.addBtnText, { color: colors.primaryText }]}>
              Add Entry
            </Text>
          </Pressable>
        </View>

        {countryNotes.length === 0 ? (
          <ScrapbookCard style={styles.emptyCard}>
            <Ionicons name="journal-outline" size={28} color={colors.secondary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No memories pinned yet
            </Text>
            <Text style={[styles.emptySub, { color: colors.textMuted }]}>
              Record personal travel notes, itineraries, and Polaroid photos for{' '}
              {country.name.common}.
            </Text>
          </ScrapbookCard>
        ) : (
          countryNotes.map((note) => (
            <Pressable
              key={note.id}
              onPress={() =>
                navigation.navigate('NoteEditor', {
                  countryCode: country.cca3,
                  countryName: country.name.common,
                  noteId: note.id,
                })
              }
              style={{ marginBottom: spacing.sm + 4 }}
            >
              <ScrapbookCard>
                <View style={styles.noteTop}>
                  <Text style={[styles.noteTitle, { color: colors.text }]}>
                    {note.title}
                  </Text>
                  {note.isFavorite && (
                    <Ionicons name="bookmark" size={16} color={colors.accent} />
                  )}
                </View>
                <Text style={[styles.noteDate, { color: colors.secondary }]}>
                  {note.visitDate}
                </Text>
                <Text
                  style={[styles.noteBody, { color: colors.textMuted }]}
                  numberOfLines={3}
                >
                  {note.body}
                </Text>
                {note.photoUris.length > 0 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.thumbRow}
                  >
                    {note.photoUris.map((uri, idx) => (
                      <Image
                        key={`${note.id}-img-${idx}`}
                        source={{ uri }}
                        style={[styles.thumb, { borderColor: colors.border }]}
                      />
                    ))}
                  </ScrollView>
                )}
              </ScrapbookCard>
            </Pressable>
          ))
        )}
      </ScrollView>
    </ScreenContainer>
  );
};

const FactRow: React.FC<{
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  isLast?: boolean;
}> = ({ icon, label, value, isLast }) => {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        styles.factRow,
        !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
    >
      <View style={styles.factLeft}>
        <Ionicons name={icon} size={16} color={colors.secondary} />
        <Text style={[styles.factLabel, { color: colors.textMuted }]}>{label}</Text>
      </View>
      <Text style={[styles.factValue, { color: colors.text }]} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: spacing.sm,
  },
  scroll: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  heroCard: {
    padding: spacing.sm + 4,
  },
  flagWrapper: {
    height: 170,
    borderRadius: radius.sm,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroFlag: {
    width: '100%',
    height: '100%',
  },
  heroMeta: {
    marginTop: spacing.md,
    gap: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
    marginBottom: 4,
  },
  commonName: {
    fontSize: 24,
    fontWeight: '800',
  },
  officialName: {
    fontSize: 13,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: spacing.lg,
    marginBottom: spacing.sm + 2,
  },
  factsCard: {
    paddingVertical: spacing.xs,
  },
  factRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm + 3,
    gap: spacing.md,
  },
  factLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  factLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  factValue: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  borderWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  borderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  miniFlag: {
    width: 20,
    height: 14,
    borderRadius: 2,
  },
  borderText: {
    fontSize: 12,
    fontWeight: '600',
  },
  journalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    marginBottom: spacing.sm + 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: radius.pill,
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.xs + 2,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  noteTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  noteDate: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: spacing.xs + 2,
  },
  noteBody: {
    fontSize: 13,
    lineHeight: 19,
  },
  thumbRow: {
    gap: spacing.sm,
    marginTop: spacing.sm + 2,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
});