import React, { useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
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
import { ScreenContainer } from '../../components/ScreenContainer';
import { ExploreStackParamList } from '../../navigation/types';
import { useAppTheme } from '../../theme/useAppTheme';
import { radius, spacing } from '../../theme/tokens';
import { toggleFavouriteCountry } from '../favourites/favouritesSlice';
import { CountryCard } from './CountryCard';
import { fetchCountries, setSearchQuery, setSelectedRegion } from './countriesSlice';

type Props = NativeStackScreenProps<ExploreStackParamList, 'CountryList'>;

const REGIONS = ['All', 'Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];

export const CountryListScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { colors } = useAppTheme();

  const { items, status, error, searchQuery, selectedRegion, isOfflineCache } =
    useAppSelector((state) => state.countries);
  const notes = useAppSelector((state) => state.journal.notes);
  const favouriteCodes = useAppSelector((state) => state.favourites.codes);
  const travelerName = useAppSelector((state) => state.settings.travelerName);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchCountries());
    }
  }, [status, dispatch]);

  const noteCountByCountry = useMemo(() => {
    const map: Record<string, number> = {};
    for (const note of notes) {
      map[note.countryCode] = (map[note.countryCode] || 0) + 1;
    }
    return map;
  }, [notes]);

  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((country) => {
      const matchesRegion =
        selectedRegion === 'All' || country.region === selectedRegion;
      if (!matchesRegion) return false;
      if (!q) return true;
      const inName = country.name.common.toLowerCase().includes(q);
      const inCapital = (country.capital || []).some((cap) =>
        cap.toLowerCase().includes(q)
      );
      return inName || inCapital;
    });
  }, [items, searchQuery, selectedRegion]);

  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.kicker, { color: colors.secondary }]}>
          FIELD ATLAS • {travelerName.toUpperCase()}
        </Text>
        <Text style={[styles.title, { color: colors.text }]}>Wanderly</Text>
      </View>

      {isOfflineCache && (
        <View
          style={[
            styles.offlineBanner,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.accent },
          ]}
        >
          <Ionicons name="cloud-offline-outline" size={16} color={colors.accent} />
          <Text style={[styles.offlineText, { color: colors.text }]}>
            Offline Mode — Showing saved atlas cache
          </Text>
          <Pressable
            onPress={() => dispatch(fetchCountries())}
            disabled={status === 'loading'}
            accessibilityRole="button"
            accessibilityLabel="Refresh Atlas"
            style={[
              styles.refreshButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: status === 'loading' ? 0.6 : 1,
              },
            ]}
          >
            {status === 'loading' ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Ionicons name="refresh-outline" size={15} color={colors.primary} />
            )}
            <Text style={[styles.refreshText, { color: colors.primary }]}>
              Refresh Atlas
            </Text>
          </Pressable>
        </View>
      )}

      <View
        style={[
          styles.searchBox,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <TextInput
          value={searchQuery}
          onChangeText={(text) => dispatch(setSearchQuery(text))}
          placeholder="Search country or capital..."
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.text }]}
          autoCorrect={false}
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => dispatch(setSearchQuery(''))}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </View>

      <View style={styles.chipsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {REGIONS.map((region) => {
            const active = selectedRegion === region;
            return (
              <Pressable
                key={region}
                onPress={() => dispatch(setSelectedRegion(region))}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.primaryText : colors.textMuted },
                  ]}
                >
                  {region}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {status === 'loading' && items.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.statusText, { color: colors.textMuted }]}>
            Loading world destinations...
          </Text>
        </View>
      ) : status === 'failed' && items.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="alert-circle-outline" size={36} color={colors.danger} />
          <Text style={[styles.statusText, { color: colors.text }]}>
            {error || 'Could not reach REST Countries API.'}
          </Text>
          <Pressable
            onPress={() => dispatch(fetchCountries())}
            style={[styles.retryBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.retryText, { color: colors.primaryText }]}>
              Try Again
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={filteredCountries}
          keyExtractor={(item) => item.cca3}
          contentContainerStyle={styles.listContent}
          initialNumToRender={12}
          maxToRenderPerBatch={12}
          renderItem={({ item }) => (
            <CountryCard
              country={item}
              noteCount={noteCountByCountry[item.cca3] || 0}
              isFavorite={favouriteCodes.includes(item.cca3)}
              onToggleFavorite={() => void dispatch(toggleFavouriteCountry(item.cca3))}
              onPress={() =>
                navigation.navigate('CountryDetail', { countryCode: item.cca3 })
              }
            />
          )}
          ListEmptyComponent={
            <View style={styles.centered}>
              <Text style={[styles.statusText, { color: colors.textMuted }]}>
                No countries match &quot;{searchQuery}&quot; in {selectedRegion}.
              </Text>
            </View>
          }
        />
      )}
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
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  offlineText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  refreshText: {
    fontSize: 12,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  chipsWrapper: {
    marginVertical: spacing.sm + 4,
  },
  chipsRow: {
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm + 4,
  },
  statusText: {
    fontSize: 14,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
  },
  retryText: {
    fontWeight: '700',
    fontSize: 14,
  },
});