import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, StyleSheet, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ReportDetailView } from '../../components/ReportDetailView';
import { StatusChangeForm } from '../../components/StatusChangeForm';
import { colors, spacing } from '../../constants/theme';
import type { AdminStackParamList } from '../../navigation/types';
import { adminService } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import { reportService } from '../../services/reportService';
import type { ReportDetail } from '../../types';
import { ESTADOS } from '../../utils/statusColors';

/** Pide confirmación antes de cambiar el estado (el ciudadano verá el cambio y el comentario) */
function confirmar(estadoId: number): Promise<boolean> {
  const nombre = ESTADOS.find((e) => e.id === estadoId)?.nombre ?? '';
  return new Promise((resolve) =>
    Alert.alert('Cambiar estado', `¿Cambiar el reporte a "${nombre}"? El ciudadano verá el cambio y tu comentario.`, [
      { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Confirmar', onPress: () => resolve(true) },
    ]),
  );
}

type Props = NativeStackScreenProps<AdminStackParamList, 'DetalleAdmin'>;

/** CU-03: el administrador revisa el reporte y cambia su estado con un comentario */
export function AdminReportDetailScreen({ route }: Props) {
  const { id } = route.params;
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      reportService
        .getById(id)
        .then(setReport)
        .catch((e) => setError(getErrorMessage(e)));
    }, [id]),
  );

  if (error) return <Text style={styles.error}>{error}</Text>;
  if (!report) return <ActivityIndicator style={styles.flex} size="large" color={colors.primary} />;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ReportDetailView
        report={report}
        showAuthor
        footer={
          <StatusChangeForm
            key={report.estado.id}
            estadoActual={report.estado}
            onSubmit={async (estadoId, comentario) => {
              if (!(await confirmar(estadoId))) return false;
              const actualizado = await adminService.changeStatus(id, estadoId, comentario);
              setReport(actualizado);
              Alert.alert('Estado actualizado', `El reporte ahora está ${actualizado.estado.nombre}.`);
              return true;
            }}
          />
        }
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  error: { color: colors.error, padding: spacing.lg, textAlign: 'center' },
});