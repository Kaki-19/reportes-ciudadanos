import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, type CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FilterBar } from '../../components/FilterBar';
import { ReportCard } from '../../components/ReportCard';
import { colors, spacing } from '../../constants/theme';
import type { AppStackParamList, AppTabsParamList } from '../../navigation/types';
import { getErrorMessage } from '../../services/api';
import { categoryService } from '../../services/categoryService';
import { reportService } from '../../services/reportService';
import { useFiltersStore } from '../../store/filtersStore';
import type { Category, Report } from '../../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<AppTabsParamList, 'MisReportes'>,
  NativeStackScreenProps<AppStackParamList>
>;

/** RF-04 y RF-08: listado de mis reportes con filtros por categoría y estado */
export function MyReportsScreen({ navigation }: Props) {
  const categoriaId = useFiltersStore((s) => s.categoriaId);
  const estadoId = useFiltersStore((s) => s.estadoId);
  const [categories, setCategories] = useState<Category[]>([]);
  const [data, setData] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    categoryService.getAll().then(setCategories).catch(() => setCategories([]));
  }, []);

  const load = useCallback(async () => {
    setError(null);
    try {
      setData(await reportService.getMine({ categoriaId, estadoId }));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [categoriaId, estadoId]);

  // Se recarga al entrar a la pestaña y cada vez que cambia un filtro
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  return (
    <View style={styles.flex}>
      <FilterBar categories={categories} />
      {loading ? (
        <ActivityIndicator style={styles.flex} size="large" color={colors.primary} />
      ) : (
        <FlatList
          contentContainerStyle={styles.list}
          data={data}
          keyExtractor={(r) => String(r.id)}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} />}
          ListHeaderComponent={error ? <Text style={styles.error}>{error}</Text> : undefined}
          ListEmptyComponent={
            !error ? (
              <Text style={styles.empty}>
                {categoriaId || estadoId ? 'No hay reportes con esos filtros' : 'Aún no has creado reportes'}
              </Text>
            ) : undefined
          }
          renderItem={({ item }) => (
            <ReportCard report={item} onPress={() => navigation.navigate('DetalleReporte', { id: item.id })} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md, flexGrow: 1 },
  error: { color: colors.error, marginBottom: spacing.md },
  empty: { textAlign: 'center', color: colors.textMuted, marginTop: spacing.xl },
});