import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, type CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FilterBar } from '../../components/FilterBar';
import { ReportCard } from '../../components/ReportCard';
import { StatsSummary } from '../../components/StatsSummary';
import { colors, spacing } from '../../constants/theme';
import type { AdminStackParamList, AdminTabsParamList } from '../../navigation/types';
import { adminService } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import { categoryService } from '../../services/categoryService';
import { useFiltersStore } from '../../store/filtersStore';
import type { Category, Report, Stats } from '../../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<AdminTabsParamList, 'TodosReportes'>,
  NativeStackScreenProps<AdminStackParamList>
>;

/** RF-09: todos los reportes, con estadísticas, filtros y carga por páginas */
export function AdminReportsScreen({ navigation }: Props) {
  const categoriaId = useFiltersStore((s) => s.categoriaId);
  const estadoId = useFiltersStore((s) => s.estadoId);
  const setEstado = useFiltersStore((s) => s.setEstado);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [items, setItems] = useState<Report[]>([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    categoryService.getAll(true).then(setCategories).catch(() => setCategories([]));
  }, []);

  /** Carga la primera página y las estadísticas */
  const load = useCallback(async () => {
    setError(null);
    try {
      const [page, s] = await Promise.all([adminService.getReports({ categoriaId, estadoId }, 1), adminService.getStats()]);
      setItems(page.items);
      setPagina(1);
      setTotalPaginas(page.totalPaginas);
      setTotal(page.total);
      setStats(s);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [categoriaId, estadoId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  /** Al llegar al final de la lista se pide la siguiente página */
  const loadMore = async () => {
    if (loadingMore || pagina >= totalPaginas) return;
    setLoadingMore(true);
    try {
      const page = await adminService.getReports({ categoriaId, estadoId }, pagina + 1);
      setItems((prev) => [...prev, ...page.items]);
      setPagina(page.pagina);
      setTotalPaginas(page.totalPaginas);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <View style={styles.flex}>
      <FilterBar categories={categories} />
      {loading ? (
        <ActivityIndicator style={styles.flex} size="large" color={colors.primary} />
      ) : (
        <FlatList
          contentContainerStyle={styles.list}
          data={items}
          keyExtractor={(r) => String(r.id)}
          onEndReached={() => void loadMore()}
          onEndReachedThreshold={0.3}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} />}
          ListHeaderComponent={
            <View>
              {error ? <Text style={styles.error}>{error}</Text> : null}
              {stats ? <StatsSummary stats={stats} estadoSeleccionado={estadoId} onSelectEstado={setEstado} /> : null}
              <Text style={styles.count}>Mostrando {items.length} de {total} reportes</Text>
            </View>
          }
          ListEmptyComponent={!error ? <Text style={styles.empty}>No hay reportes con esos filtros</Text> : undefined}
          ListFooterComponent={loadingMore ? <ActivityIndicator color={colors.primary} style={{ margin: spacing.md }} /> : undefined}
          renderItem={({ item }) => (
            <ReportCard report={item} showAuthor onPress={() => navigation.navigate('DetalleAdmin', { id: item.id })} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md, flexGrow: 1 },
  count: { fontSize: 13, color: colors.textMuted, marginBottom: spacing.sm },
  error: { color: colors.error, marginBottom: spacing.md },
  empty: { textAlign: 'center', color: colors.textMuted, marginTop: spacing.xl },
});