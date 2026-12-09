import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ReportForm } from '../../components/ReportForm';
import { colors, spacing } from '../../constants/theme';
import type { AppStackParamList } from '../../navigation/types';
import { getErrorMessage } from '../../services/api';
import { categoryService } from '../../services/categoryService';
import { reportService } from '../../services/reportService';
import type { Category, ReportDetail } from '../../types';

type Props = NativeStackScreenProps<AppStackParamList, 'EditarReporte'>;

/** RF-05: editar un reporte propio mientras siga Pendiente. La foto nueva es opcional. */
export function EditReportScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([reportService.getById(id), categoryService.getAll()])
      .then(([r, c]) => {
        setCategories(c);
        setReport(r);
      })
      .catch((e) => setError(getErrorMessage(e)));
  }, [id]);

  if (error) return <Text style={styles.error}>{error}</Text>;
  if (!report) return <ActivityIndicator style={styles.flex} size="large" color={colors.primary} />;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <ReportForm
          categories={categories}
          initial={report}
          submitLabel="Guardar cambios"
          onSubmit={async (payload) => {
            await reportService.update(id, payload);
            navigation.goBack();
          }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md, paddingBottom: spacing.xl },
  error: { color: colors.error, padding: spacing.lg, textAlign: 'center' },
});