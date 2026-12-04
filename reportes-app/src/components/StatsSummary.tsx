import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../constants/theme';
import type { Stats } from '../types';
import { softColor } from '../utils/statusColors';

interface Props {
  stats: Stats;
  estadoSeleccionado: number | null;
  onSelectEstado: (id: number | null) => void;
}

/** Estadísticas básicas (endpoint 16): total, conteo por estado y por categoría */
export function StatsSummary({ stats, estadoSeleccionado, onSelectEstado }: Props) {
  const maxCategoria = Math.max(1, ...stats.porCategoria.map((c) => c.cantidad));

  return (
    <View style={styles.card}>
      <Text style={styles.total}>{stats.total} reportes en total</Text>

      <View style={styles.grid}>
        {stats.porEstado.map((e) => {
          const color = e.color ?? colors.primary;
          const selected = estadoSeleccionado === e.id;
          return (
            <Pressable
              key={e.id}
              onPress={() => onSelectEstado(selected ? null : e.id)}
              style={[styles.box, { backgroundColor: softColor(color), borderColor: selected ? color : 'transparent' }]}
            >
              <Text style={[styles.count, { color }]}>{e.cantidad}</Text>
              <Text style={styles.boxLabel}>{e.nombre}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.subtitle}>Por categoría</Text>
      {stats.porCategoria.map((c) => (
        <View key={c.id} style={styles.barRow}>
          <Text style={styles.barLabel} numberOfLines={1}>{c.nombre}</Text>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${(c.cantidad / maxCategoria) * 100}%` }]} />
          </View>
          <Text style={styles.barValue}>{c.cantidad}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  total: { fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  box: { width: '31%', borderRadius: radius.sm, paddingVertical: spacing.sm, alignItems: 'center', borderWidth: 2 },
  count: { fontSize: 22, fontWeight: '800' },
  boxLabel: { fontSize: 12, color: colors.text, marginTop: 2 },
  subtitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: spacing.md, marginBottom: spacing.xs },
  barRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  barLabel: { width: 100, fontSize: 12, color: colors.text },
  barTrack: { flex: 1, height: 10, borderRadius: 5, backgroundColor: colors.primaryLight, overflow: 'hidden', marginHorizontal: spacing.sm },
  barFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 5 },
  barValue: { width: 24, textAlign: 'right', fontSize: 12, fontWeight: '700', color: colors.text },
});