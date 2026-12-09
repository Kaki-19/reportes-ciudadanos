import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { useFocusEffect, type CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ReportForm } from '../../components/ReportForm';
import { colors, spacing } from '../../constants/theme';
import type { AppStackParamList, AppTabsParamList } from '../../navigation/types';
import { getErrorMessage } from '../../services/api';
import { categoryService } from '../../services/categoryService';
import { reportService } from '../../services/reportService';
import type { Category } from '../../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<AppTabsParamList, 'NuevoReporte'>,
  NativeStackScreenProps<AppStackParamList>
>;

/** RF-03 / CU-01: crear un reporte con foto, ubicación, categoría, título y descripción */
export function NewReportScreen({ navigation }: Props) {
  // Cambiar la key reinicia el formulario después de enviar
  const [formKey, setFormKey] = useState(0);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Las categorías se recargan al entrar a la pestaña (el admin pudo crear o desactivar alguna)
  useFocusEffect(
    useCallback(() => {
      categoryService
        .getAll()
        .then((c) => {
          setCategories(c);
          setError(null);
        })
        .catch((e) => setError(getErrorMessage(e)));
    }, []),
  );

  if (error) return <Text style={styles.error}>{error}</Text>;
  if (!categories) return <ActivityIndicator style={styles.flex} size="large" color={colors.primary} />;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <ReportForm
          key={formKey}
          categories={categories}
          submitLabel="Enviar reporte"
          onSubmit={async (payload) => {
            const creado = await reportService.create(payload);
            setFormKey((k) => k + 1);
            Alert.alert('Reporte enviado', `Tu folio es ${creado.folio}`);
            navigation.navigate('DetalleReporte', { id: creado.id });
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