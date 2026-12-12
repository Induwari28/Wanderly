import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScrapbookCard } from '../../components/ScrapbookCard';
import { StampBadge } from '../../components/StampBadge';
import { useAppTheme } from '../../theme/useAppTheme';
import { radius, spacing } from '../../theme/tokens';
import { Country } from '../../types/models';

interface Props {
  country: Country;
  noteCount: number;
  hasFavorite: boolean;
  onPress: () => void;
}

export const CountryCard: React.FC<Props> = ({
  country,
  noteCount,
  hasFavorite,
  onPress,
}) => {
  const { colors } = useAppTheme();
  const capital = country.capital?.[0] || 'No official capital';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.pressable, pressed && { opacity: 0.88 }]}
      accessibilityRole="button"
      accessibilityLabel={`Open details for ${country.name.common}`}
    >
      <ScrapbookCard style={styles.card}>
        <View style={styles.row}>
          <View style={[styles.flagFrame, { borderColor: colors.border, backgroundColor: colors.surfaceAlt }]}>
            <Image
              source={{ uri: country.flags.png }}
              style={styles.flag}
              resizeMode="cover"
            />
          </View>

          <View style={styles.info}>
            <View style={styles.titleRow}>
              <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
                {country.name.common}
              </Text>
              {hasFavorite && (
                <Ionicons name="bookmark" size={16} color={colors.accent} />
              )}
            </View>

            <Text style={[styles.capital, { color: colors.textMuted }]} numberOfLines={1}>
              {capital} • Pop. {country.population.toLocaleString()}
            </Text>

            <View style={styles.badges}>
              <StampBadge label={country.region || 'World'} />
              {noteCount > 0 && (
                <StampBadge
                  label={`${noteCount} ${noteCount === 1 ? 'Note' : 'Notes'}`}
                  variant="primary"
                />
              )}
            </View>
          </View>

          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </View>
      </ScrapbookCard>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pressable: {
    marginBottom: spacing.sm + 4,
  },
  card: {
    padding: spacing.sm + 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
  },
  flagFrame: {
    width: 68,
    height: 48,
    borderRadius: radius.sm,
    borderWidth: 1,
    overflow: 'hidden',
  },
  flag: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  capital: {
    fontSize: 13,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginTop: 2,
  },
});import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScrapbookCard } from '../../components/ScrapbookCard';
import { StampBadge } from '../../components/StampBadge';
import { useAppTheme } from '../../theme/useAppTheme';
import { radius, spacing } from '../../theme/tokens';
import { Country } from '../../types/models';

interface Props {
  country: Country;
  noteCount: number;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onPress: () => void;
}

export const CountryCard: React.FC<Props> = ({
  country,
  noteCount,
  isFavorite,
  onToggleFavorite,
  onPress,
}) => {
  const { colors } = useAppTheme();
  const capital = country.capital?.[0] || 'No official capital';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.pressable, pressed && { opacity: 0.88 }]}
      accessibilityRole="button"
      accessibilityLabel={`Open details for ${country.name.common}`}
    >
      <ScrapbookCard style={styles.card}>
        <View style={styles.row}>
          <View
            style={[
              styles.flagFrame,
              { borderColor: colors.border, backgroundColor: colors.surfaceAlt },
            ]}
          >
            <Image
              source={{ uri: country.flags.png }}
              style={styles.flag}
              resizeMode="cover"
            />
          </View>

          <View style={styles.info}>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
              {country.name.common}
            </Text>

            <Text style={[styles.capital, { color: colors.textMuted }]} numberOfLines={1}>
              {capital} • Pop. {country.population.toLocaleString()}
            </Text>

            <View style={styles.badges}>
              <StampBadge label={country.region || 'World'} />
              {noteCount > 0 && (
                <StampBadge
                  label={`${noteCount} ${noteCount === 1 ? 'Note' : 'Notes'}`}
                  variant="primary"
                />
              )}
            </View>
          </View>

          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            hitSlop={10}
            accessibilityLabel={
              isFavorite
                ? `Remove ${country.name.common} from favourites`
                : `Save ${country.name.common} to favourites`
            }
            style={styles.bookmarkBtn}
          >
            <Ionicons
              name={isFavorite ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={isFavorite ? colors.accent : colors.textMuted}
            />
          </Pressable>
        </View>
      </ScrapbookCard>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pressable: {
    marginBottom: spacing.sm + 4,
  },
  card: {
    padding: spacing.sm + 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
  },
  flagFrame: {
    width: 68,
    height: 48,
    borderRadius: radius.sm,
    borderWidth: 1,
    overflow: 'hidden',
  },
  flag: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
  },
  capital: {
    fontSize: 13,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginTop: 2,
  },
  bookmarkBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});