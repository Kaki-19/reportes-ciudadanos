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
              const actualizado = await adminService.changeStatus(id, estadoId, comentario);
              setReport(actualizado);
              Alert.alert('Estado actualizado', `El reporte ahora está ${actualizado.estado.nombre}.`);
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