import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ReportDetailView } from '../../components/ReportDetailView';
import { colors, spacing } from '../../constants/theme';
import type { AppStackParamList } from '../../navigation/types';
import { getErrorMessage } from '../../services/api';
import { reportService } from '../../services/reportService';
import type { ReportDetail } from '../../types';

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

  return (
    <ReportDetailView
      report={report}
      footer={
        report.editable ? (
          <View>
            <PrimaryButton title="Editar reporte" onPress={() => navigation.navigate('EditarReporte', { id })} />
            <PrimaryButton title="Eliminar reporte" variant="outline" onPress={eliminar} loading={deleting} />
          </View>
        ) : (
          <Text style={styles.note}>El reporte ya está en atención, por eso no se puede editar ni eliminar.</Text>
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1 },
  note: { textAlign: 'center', color: colors.textMuted, marginTop: spacing.sm },
  error: { color: colors.error, padding: spacing.lg, textAlign: 'center' },
});