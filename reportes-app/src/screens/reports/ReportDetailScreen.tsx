import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import MapView, { Marker } from 'react-native-maps';
import { PrimaryButton } from '../../components/PrimaryButton';
import { StatusChip } from '../../components/StatusChip';
import { StatusTimeline } from '../../components/StatusTimeline';
import { colors, radius, spacing } from '../../constants/theme';
import type { AppStackParamList } from '../../navigation/types';
import { getErrorMessage } from '../../services/api';
import { reportService } from '../../services/reportService';
import type { ReportDetail } from '../../types';
import { formatDateTime } from '../../utils/formatDate';
import { imageUrl } from '../../utils/imageUrl';

type Props = NativeStackScreenProps<AppStackParamList, 'DetalleReporte'>;

/** RF-04 / CU-02: detalle del reporte con foto, ubicación, estado e historial */
export function ReportDetailScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      reportService
        .getById(id)
        .then((r) => {
          setReport(r);
          setError(null);
        })
        .catch((e) => setError(getErrorMessage(e)));
    }, [id]),
  );

  const eliminar = () => {
    Alert.alert('Eliminar reporte', '¿Seguro que quieres eliminar este reporte? No se puede deshacer.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          try {
            await reportService.remove(id);
            navigation.goBack();
          } catch (e) {
            setDeleting(false);
            Alert.alert('No se pudo eliminar', getErrorMessage(e));
          }
        },
      },
    ]);
  };

  if (error) return <Text style={styles.error}>{error}</Text>;
  if (!report) return <ActivityIndicator style={styles.center} size="large" color={colors.primary} />;

  const punto = { latitude: Number(report.latitud), longitude: Number(report.longitud) };

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <Image source={{ uri: imageUrl(report.fotoUrl) }} style={styles.photo} />

      <View style={styles.card}>
        <StatusChip estado={report.estado} />
        <Text style={styles.title}>{report.titulo}</Text>
        <Text style={styles.meta}>{report.folio} · {report.categoria.nombre}</Text>
        <Text style={styles.meta}>Creado: {formatDateTime(report.fechaCreacion)}</Text>
        {report.fechaActualizacion ? <Text style={styles.meta}>Editado: {formatDateTime(report.fechaActualizacion)}</Text> : null}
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
            <Marker coordinate={punto} />
          </MapView>
        </View>
        {report.direccion ? <Text style={styles.meta}>{report.direccion}</Text> : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Seguimiento</Text>
        <StatusTimeline items={report.historial} />
      </View>

      {report.editable ? (
        <View>
          <PrimaryButton title="Editar reporte" onPress={() => navigation.navigate('EditarReporte', { id })} />
          <PrimaryButton title="Eliminar reporte" variant="outline" onPress={eliminar} loading={deleting} />
        </View>
      ) : (
        <Text style={styles.note}>El reporte ya está en atención, por eso no se puede editar ni eliminar.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1 },
  container: { padding: spacing.md, paddingBottom: spacing.xl },
  photo: { width: '100%', height: 220, borderRadius: radius.md, backgroundColor: colors.border, marginBottom: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  title: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: spacing.sm },
  meta: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  description: { fontSize: 15, color: colors.text, marginTop: spacing.sm, lineHeight: 21 },
  section: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  mapBox: { height: 160, borderRadius: radius.sm, overflow: 'hidden', marginBottom: spacing.xs },
  note: { textAlign: 'center', color: colors.textMuted, marginTop: spacing.sm },
  error: { color: colors.error, padding: spacing.lg, textAlign: 'center' },
});