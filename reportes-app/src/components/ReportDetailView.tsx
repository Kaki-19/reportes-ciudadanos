import type { ReactNode } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { colors, radius, spacing } from '../constants/theme';
import type { ReportDetail } from '../types';
import { formatDateTime } from '../utils/formatDate';
import { imageUrl } from '../utils/imageUrl';
import { StatusChip } from './StatusChip';
import { StatusTimeline } from './StatusTimeline';

interface Props {
  report: ReportDetail;
  /** Muestra quién hizo el reporte (vista del administrador) */
  showAuthor?: boolean;
  /** Contenido al final: botones del ciudadano o formulario de cambio de estado del admin */
  footer?: ReactNode;
}

/** Vista de detalle compartida por el ciudadano y el administrador (CU-02) */
export function ReportDetailView({ report, showAuthor = false, footer }: Props) {
  const punto = { latitude: Number(report.latitud), longitude: Number(report.longitud) };

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Image source={{ uri: imageUrl(report.fotoUrl) }} style={styles.photo} />

      <View style={styles.card}>
        <StatusChip estado={report.estado} />
        <Text style={styles.title}>{report.titulo}</Text>
        <Text style={styles.meta}>{report.folio} · {report.categoria.nombre}</Text>
        {showAuthor ? <Text style={styles.meta}>Reportado por: {report.usuarioNombre}</Text> : null}
        <Text style={styles.meta}>Creado: {formatDateTime(report.fechaCreacion)}</Text>
        {report.fechaActualizacion ? <Text style={styles.meta}>Actualizado: {formatDateTime(report.fechaActualizacion)}</Text> : null}
        <Text style={styles.description}>{report.descripcion}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Ubicación</Text>
        <View style={styles.mapBox}>
          <MapView
            style={StyleSheet.absoluteFill}
            initialRegion={{ ...punto, latitudeDelta: 0.005, longitudeDelta: 0.005 }}
            scrollEnabled={false}
            zoomEnabled={false}
            liteMode
          >
            <Marker coordinate={punto} pinColor={report.estado.color} />
          </MapView>
        </View>
        {report.direccion ? <Text style={styles.meta}>{report.direccion}</Text> : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Seguimiento</Text>
        <StatusTimeline items={report.historial} />
      </View>

      {footer}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md, paddingBottom: spacing.xl },
  photo: { width: '100%', height: 220, borderRadius: radius.md, backgroundColor: colors.border, marginBottom: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  title: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: spacing.sm },
  meta: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  description: { fontSize: 15, color: colors.text, marginTop: spacing.sm, lineHeight: 21 },
  section: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  mapBox: { height: 160, borderRadius: radius.sm, overflow: 'hidden', marginBottom: spacing.xs },
});