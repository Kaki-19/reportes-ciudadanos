import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ReportForm } from '../../components/ReportForm';
import { colors, spacing } from '../../constants/theme';
import type { AppStackParamList, AppTabsParamList } from '../../navigation/types';
import { reportService } from '../../services/reportService';

type Props = CompositeScreenProps<
  BottomTabScreenProps<AppTabsParamList, 'NuevoReporte'>,
  NativeStackScreenProps<AppStackParamList>
>;

/** RF-03 / CU-01: crear un reporte con foto, ubicación, categoría, título y descripción */
export function NewReportScreen({ navigation }: Props) {
  // Cambiar la key reinicia el formulario después de enviar
  const [formKey, setFormKey] = useState(0);

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <ReportForm
          key={formKey}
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
});