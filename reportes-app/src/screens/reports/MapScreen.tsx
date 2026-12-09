import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, type CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import MapView from 'react-native-maps';
import { FilterBar } from '../../components/FilterBar';
import { MapPin } from '../../components/MapPin';
import { DEFAULT_LOCATION } from '../../constants/config';
import { colors, radius, spacing } from '../../constants/theme';
import type { AppStackParamList, AppTabsParamList } from '../../navigation/types';
import { getErrorMessage } from '../../services/api';
import { categoryService } from '../../services/categoryService';
import { reportService } from '../../services/reportService';
import { useFiltersStore } from '../../store/filtersStore';
import type { Category, MapReport } from '../../types';
import { ESTADOS } from '../../utils/statusColors';

type Props = CompositeScreenProps<
  BottomTabScreenProps<AppTabsParamList, 'Mapa'>,
  NativeStackScreenProps<AppStackParamList>
>;

/** Mapa con los pines de todos los reportes, con el color de su estado */
export function MapScreen({ navigation }: Props) {
  const mapRef = useRef<MapView>(null);
  const categoriaId = useFiltersStore((s) => s.categoriaId);
  const estadoId = useFiltersStore((s) => s.estadoId);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pins, setPins] = useState<MapReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    categoryService.getAll().then(setCategories).catch(() => setCategories([]));
  }, []);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await reportService.getMap({ categoriaId, estadoId });
      setPins(data);
      // Ajusta el mapa para que se vean todos los pines
      if (data.length > 0) {
        setTimeout(() => {
          mapRef.current?.fitToCoordinates(
            data.map((r) => ({ latitude: Number(r.latitud), longitude: Number(r.longitud) })),
            { edgePadding: { top: 100, right: 60, bottom: 220, left: 60 }, animated: true },
          );
        }, 300);
      }
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [categoriaId, estadoId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const abrir = (r: MapReport) => {
    if (r.esPropio) navigation.navigate('DetalleReporte', { id: r.id });
    else Alert.alert(r.titulo, `${r.folio}\n${r.categoria.nombre} · ${r.estado.nombre}\n\nEste reporte lo hizo otro ciudadano.`);
  };

  return (
    <View style={styles.flex}>
      <FilterBar categories={categories} />
      <View style={styles.flex}>
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          initialRegion={{ ...DEFAULT_LOCATION, latitudeDelta: 0.08, longitudeDelta: 0.08 }}
          showsUserLocation
        >
          {pins.map((r) => (
            <MapPin key={r.id} report={r} onOpen={abrir} />
          ))}
        </MapView>

        {loading ? (
          <View style={styles.overlay}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : null}

        <View style={styles.legend}>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Text style={styles.legendTitle}>{pins.length} reportes en el mapa</Text>
          <View style={styles.legendRow}>
            {ESTADOS.map((e) => (
              <View key={e.id} style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: e.color }]} />
                <Text style={styles.legendText}>{e.nombre}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.5)' },
  legend: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.sm, elevation: 3 },
  legendTitle: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 4 },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 4 },
  legendText: { fontSize: 12, color: colors.text },
  error: { color: colors.error, marginBottom: 4 },
});