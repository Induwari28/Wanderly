import React, { useMemo, useState } from 'react';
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
import { useAppSelector } from '../../app/hooks';
import { ScrapbookCard } from '../../components/ScrapbookCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StampBadge } from '../../components/StampBadge';
import { JournalStackParamList } from '../../navigation/types';
import { useAppTheme } from '../../theme/useAppTheme';
import { radius, spacing } from '../../theme/tokens';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalHome'>;

export const JournalHomeScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useAppTheme();
  const notes = useAppSelector((state) => state.journal.notes);
  const countries = useAppSelector((state) => state.countries.items);

  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const stats = useMemo(() => {
    const uniqueCountries = new Set(notes.map((n) => n.countryCode)).size;
    const totalPhotos = notes.reduce((acc, n) => acc + n.photoUris.length, 0);
    return {
      uniqueCountries,
      totalNotes: notes.length,
      totalPhotos,
    };
  }, [notes]);

  const visibleNotes = useMemo(
    () => (onlyFavorites ? notes.filter((n) => n.isFavorite) : notes),
    [notes, onlyFavorites]
  );

  const flagByCode = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of countries) {
      map[c.cca3] = c.flags.png;
    }
    return map;
  }, [countries]);

  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.kicker, { color: colors.secondary }]}>
          PERSONAL ARCHIVE
        </Text>
        <Text style={[styles.title, { color: colors.text }]}>
          Travel Scrapbook
        </Text>
      </View>

      <ScrapbookCard style={styles.statsCard}>
        <StatBox label="Countries" value={stats.uniqueCountries} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <StatBox label="Field Notes" value={stats.totalNotes} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <StatBox label="Snapshots" value={stats.totalPhotos} />
      </ScrapbookCard>

      <View style={styles.filterRow}>
        <Pressable
          onPress={() => setOnlyFavorites(false)}
          style={[
            styles.filterChip,
            {
              backgroundColor: !onlyFavorites ? colors.primary : colors.surface,
              borderColor: !onlyFavorites ? colors.primary : colors.border,
            },
          ]}
        >
          <Text
            style={[
              styles.filterText,
              { color: !onlyFavorites ? colors.primaryText : colors.textMuted },
            ]}
          >
            All Entries ({notes.length})
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setOnlyFavorites(true)}
          style={[
            styles.filterChip,
            {
              backgroundColor: onlyFavorites ? colors.primary : colors.surface,
              borderColor: onlyFavorites ? colors.primary : colors.border,
            },
          ]}
        >
          <Ionicons
            name="bookmark"
            size={13}
            color={onlyFavorites ? colors.primaryText : colors.accent}
          />
          <Text
            style={[
              styles.filterText,
              { color: onlyFavorites ? colors.primaryText : colors.textMuted },
            ]}
          >
            Favorites
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={visibleNotes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const flagUri = flagByCode[item.countryCode];
          return (
            <Pressable
              onPress={() =>
                navigation.navigate('NoteEditor', {
                  countryCode: item.countryCode,
                  countryName: item.countryName,
                  noteId: item.id,
                })
              }
              style={{ marginBottom: spacing.sm + 4 }}
            >
              <ScrapbookCard>
                <View style={styles.cardTop}>
                  <Pressable
                    onPress={() =>
                      navigation.navigate('CountryDetail', {
                        countryCode: item.countryCode,
                      })
                    }
                    style={styles.countryLink}
                  >
                    {flagUri ? (
                      <Image source={{ uri: flagUri }} style={styles.miniFlag} />
                    ) : null}
                    <StampBadge label={item.countryName} variant="primary" />
                  </Pressable>

                  {item.isFavorite && (
                    <Ionicons name="bookmark" size={16} color={colors.accent} />
                  )}
                </View>

                <Text style={[styles.noteTitle, { color: colors.text }]}>
                  {item.title}
                </Text>
                <Text style={[styles.noteDate, { color: colors.secondary }]}>
                  {item.visitDate}
                </Text>
                <Text
                  style={[styles.noteBody, { color: colors.textMuted }]}
                  numberOfLines={2}
                >
                  {item.body}
                </Text>

                {item.photoUris.length > 0 && (
                  <View style={styles.photoPreviewRow}>
                    {item.photoUris.slice(0, 3).map((uri, i) => (
                      <Image
                        key={`${item.id}-thumb-${i}`}
                        source={{ uri }}
                        style={[styles.thumb, { borderColor: colors.border }]}
                      />
                    ))}
                    {item.photoUris.length > 3 && (
                      <View
                        style={[
                          styles.moreBox,
                          {
                            backgroundColor: colors.surfaceAlt,
                            borderColor: colors.border,
                          },
                        ]}
                      >
                        <Text style={[styles.moreText, { color: colors.text }]}>
                          +{item.photoUris.length - 3}
                        </Text>
                      </View>
                    )}
                  </View>
                )}
              </ScrapbookCard>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <ScrapbookCard style={styles.emptyCard}>
            <Ionicons name="compass-outline" size={32} color={colors.secondary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {onlyFavorites
                ? 'No favorite entries yet'
                : 'Your scrapbook is ready'}
            </Text>
            <Text style={[styles.emptySub, { color: colors.textMuted }]}>
              Open any destination in the Explore tab and tap &quot;Add Entry&quot; to log
              notes and Polaroid snapshots.
            </Text>
          </ScrapbookCard>
        }
      />
    </ScreenContainer>
  );
};

const StatBox: React.FC<{ label: string; value: number }> = ({ label, value }) => {
  const { colors } = useAppTheme();
  return (
    <View style={styles.statBox}>
      <Text style={[styles.statValue, { color: colors.primary }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text>
    </View>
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
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: spacing.md,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 28,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginVertical: spacing.sm + 4,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 120,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  countryLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  miniFlag: {
    width: 22,
    height: 15,
    borderRadius: 3,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: '700',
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
  photoPreviewRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm + 2,
  },
  thumb: {
    width: 58,
    height: 58,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  moreBox: {
    width: 58,
    height: 58,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: {
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs + 2,
    marginTop: spacing.sm,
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
});