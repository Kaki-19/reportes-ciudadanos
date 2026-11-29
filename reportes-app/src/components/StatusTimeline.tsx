import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../constants/theme';
import type { HistoryEntry } from '../types';
import { formatDateTime } from '../utils/formatDate';

/** Historial de estados del reporte, del más antiguo al más reciente */
export function StatusTimeline({ items }: { items: HistoryEntry[] }) {
  return (
    <View>
      {items.map((h, i) => (
        <View key={h.id} style={styles.item}>
          <View style={styles.rail}>
            <View style={[styles.dot, { backgroundColor: h.estadoNuevo.color }]} />
            {i < items.length - 1 ? <View style={styles.line} /> : null}
          </View>
          <View style={styles.body}>
            <Text style={styles.title}>
              {h.estadoAnterior ? `${h.estadoAnterior.nombre} → ` : ''}
              <Text style={{ color: h.estadoNuevo.color }}>{h.estadoNuevo.nombre}</Text>
            </Text>
            <Text style={styles.meta}>{formatDateTime(h.fecha)} · {h.usuarioNombre}</Text>
            {h.comentario ? <Text style={styles.comment}>{h.comentario}</Text> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row' },
  rail: { width: 20, alignItems: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, marginTop: 4 },
  line: { flex: 1, width: 2, backgroundColor: colors.border, marginTop: 2 },
  body: { flex: 1, paddingBottom: spacing.md, paddingLeft: spacing.sm },
  title: { fontSize: 14, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  comment: { fontSize: 13, color: colors.text, marginTop: 4 },
});