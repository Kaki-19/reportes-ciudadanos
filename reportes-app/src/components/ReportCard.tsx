import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../constants/theme';
import type { Report } from '../types';
import { formatDate } from '../utils/formatDate';
import { imageUrl } from '../utils/imageUrl';
import { StatusChip } from './StatusChip';

/** Tarjeta de un reporte en el listado */
export function ReportCard({ report, onPress, showAuthor = false }: { report: Report; onPress: () => void; showAuthor?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Image source={{ uri: imageUrl(report.fotoUrl) }} style={styles.photo} />
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>{report.titulo}</Text>
        <Text style={styles.meta}>{report.categoria.nombre} · {formatDate(report.fechaCreacion)}</Text>
        <Text style={styles.folio}>{report.folio}{showAuthor ? ` · ${report.usuarioNombre}` : ''}</Text>
        <StatusChip estado={report.estado} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.sm, marginBottom: spacing.sm },
  pressed: { opacity: 0.75 },
  photo: { width: 88, height: 88, borderRadius: radius.sm, backgroundColor: colors.border },
  body: { flex: 1, marginLeft: spacing.md, justifyContent: 'space-between' },
  title: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12, color: colors.textMuted },
  folio: { fontSize: 11, color: colors.textMuted },
});