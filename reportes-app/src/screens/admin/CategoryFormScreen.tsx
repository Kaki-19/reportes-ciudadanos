import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormInput } from '../../components/FormInput';
import { PrimaryButton } from '../../components/PrimaryButton';
import { colors, radius, spacing } from '../../constants/theme';
import type { AdminStackParamList } from '../../navigation/types';
import { getErrorMessage } from '../../services/api';
import { categoryService } from '../../services/categoryService';
import { CategoryForm, categorySchema } from '../../utils/validators';

type Props = NativeStackScreenProps<AdminStackParamList, 'FormCategoria'>;

/** RF-12: crear una categoría, o editarla y desactivarla si ya existe */
export function CategoryFormScreen({ route, navigation }: Props) {
  const id = route.params?.id;
  const esEdicion = typeof id === 'number';
  const [activa, setActiva] = useState(true);
  const [loading, setLoading] = useState(esEdicion);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryForm>({ resolver: zodResolver(categorySchema), defaultValues: { nombre: '', descripcion: '' } });

  useEffect(() => {
    navigation.setOptions({ title: esEdicion ? 'Editar categoría' : 'Nueva categoría' });
    if (!esEdicion) return;
    categoryService
      .getById(id)
      .then((c) => {
        reset({ nombre: c.nombre, descripcion: c.descripcion ?? '' });
        setActiva(c.activa);
      })
      .catch((e) => setServerError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [esEdicion, id, navigation, reset]);

  const guardar = async ({ nombre, descripcion }: CategoryForm) => {
    setServerError(null);
    try {
      if (esEdicion) await categoryService.update(id, { nombre, descripcion: descripcion || undefined, activa });
      else await categoryService.create({ nombre, descripcion: descripcion || undefined });
      navigation.goBack();
    } catch (e) {
      setServerError(getErrorMessage(e));
    }
  };

  if (loading) return <ActivityIndicator style={styles.flex} size="large" color={colors.primary} />;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <FormInput control={control} name="nombre" label="Nombre" placeholder="Ej. Semáforos" error={errors.nombre?.message} />
        <FormInput
          control={control}
          name="descripcion"
          label="Descripción (opcional)"
          placeholder="Qué tipo de problemas abarca"
          multiline
          numberOfLines={3}
          style={styles.multiline}
          error={errors.descripcion?.message}
        />

        {esEdicion ? (
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchLabel}>Categoría activa</Text>
              <Text style={styles.switchHint}>
                Si la desactivas, ya no aparece al crear reportes, pero los reportes que la usan se conservan.
              </Text>
            </View>
            <Switch value={activa} onValueChange={setActiva} trackColor={{ true: colors.primary }} />
          </View>
        ) : null}

        {serverError ? <Text style={styles.error}>{serverError}</Text> : null}
        <PrimaryButton title={esEdicion ? 'Guardar cambios' : 'Crear categoría'} onPress={handleSubmit(guardar)} loading={isSubmitting} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  switchRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  switchLabel: { fontSize: 15, fontWeight: '700', color: colors.text },
  switchHint: { fontSize: 12, color: colors.textMuted, marginTop: 2, marginRight: spacing.sm },
  error: { color: colors.error, textAlign: 'center', marginBottom: spacing.sm },
});