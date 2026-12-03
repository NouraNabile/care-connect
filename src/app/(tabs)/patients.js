import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import GreenHeader from '../../components/GreenHeader';
import TabBar from '../../components/TabBar';
import PatientListItem from '../../components/PatientListItem';
import FilterSheet, { DEFAULT_FILTERS } from '../../components/FilterSheet';
import EmptyState from '../../components/EmptyState';
import { LoadingState, ErrorState } from '../../components/StateViews';
import { usePagedList } from '../../hooks/usePagedList';
import { useRefreshOnFocus } from '../../hooks/useRefreshOnFocus';
import { listPatients } from '../../services/patientsService';
import { COLORS } from '../../constants/theme';

const TYPES = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New' },
  { key: 'existing', label: 'Existing' },
];

// Tab 3 - Patient List: search, All / New / Existing tabs with counts, filter + sort, endless scroll.
export default function Patients() {
  const router = useRouter();
  const [type, setType] = useState('all');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState(''); // `query` after the user stopped typing
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showFilter, setShowFilter] = useState(false);

  // wait 350 ms after the last keystroke before asking the server
  useEffect(() => {
    const t = setTimeout(() => setSearch(query), 350);
    return () => clearTimeout(t);
  }, [query]);

  const list = usePagedList(
    (cursor) => listPatients({ type, search, sort: filters.sort, gender: filters.gender, cursor }),
    [type, search, filters.sort, filters.gender]
  );
  useRefreshOnFocus(list.reload);

  // tab labels carry the counts that came back with the list: "All (42)"
  const counts = list.meta?.counts;
  const labels = TYPES.map((t) => `${t.label} (${counts ? counts[t.key] : '–'})`);
  const activeLabel = labels[TYPES.findIndex((t) => t.key === type)];
  const filtersOn = filters.sort !== DEFAULT_FILTERS.sort || filters.gender !== DEFAULT_FILTERS.gender;

  return (
    <View style={styles.screen}>
      <GreenHeader title="Patient List" />

      <View style={styles.body}>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={16} color={COLORS.muted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search patients..."
              placeholderTextColor={COLORS.placeholder}
              style={styles.searchInput}
              returnKeyType="search"
            />
            {!!query && (
              <TouchableOpacity onPress={() => setQuery('')} hitSlop={10}>
                <Ionicons name="close-circle" size={16} color={COLORS.placeholder} />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => setShowFilter(true)} hitSlop={10} style={{ marginLeft: 10 }}>
              <Ionicons name="filter-outline" size={18} color={filtersOn ? COLORS.green : COLORS.muted} />
              {filtersOn && <View style={styles.dot} />}
            </TouchableOpacity>
          </View>
        </View>

        <TabBar tabs={labels} active={activeLabel} onChange={(l) => setType(TYPES[labels.indexOf(l)].key)} />

        <FlatList
          data={list.items}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
          onEndReached={list.loadMore}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) => (
            <PatientListItem patient={item} onPress={() => router.push({ pathname: '/patient', params: { id: item.id } })} />
          )}
          ListEmptyComponent={
            list.loading ? (
              <LoadingState />
            ) : list.error ? (
              <ErrorState onRetry={list.reload} />
            ) : (
              <EmptyState text={search ? 'No patients match your search' : 'No patients yet'} />
            )
          }
          ListFooterComponent={list.loadingMore ? <ActivityIndicator color={COLORS.green} style={{ margin: 16 }} /> : null}
        />
      </View>

      <FilterSheet
        visible={showFilter}
        value={filters}
        onApply={(f) => {
          setFilters(f);
          setShowFilter(false);
        }}
        onClose={() => setShowFilter(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.green },
  body: { flex: 1, backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden', marginTop: 4 },
  searchRow: { padding: 16, paddingBottom: 6 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 12, color: COLORS.text, padding: 0 },
  dot: { position: 'absolute', top: -2, right: -2, width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.gold },
});
