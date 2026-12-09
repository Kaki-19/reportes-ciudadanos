import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { colors, radius, spacing } from '../constants/theme';
import { getErrorMessage } from '../services/api';
import type { Status } from '../types';
import { siguientesEstados, softColor } from '../utils/statusColors';
import { StatusChangeForm as FormValues, statusChangeSchema } from '../utils/validators';
import { FormInput } from './FormInput';
import { PrimaryButton } from './PrimaryButton';

interface Props {
  estadoActual: Status;
  /** Devuelve false si el administrador canceló la confirmación */
  onSubmit: (estadoId: number, comentario: string) => Promise<boolean>;
}

/** CU-03 / RF-10: el administrador elige el nuevo estado y escribe un comentario */
export function StatusChangeForm({ estadoActual, onSubmit }: Props) {
  const opciones = siguientesEstados(estadoActual.id);
  const [estadoId, setEstadoId] = useState<number | null>(null);
  const [estadoError, setEstadoError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(statusChangeSchema), defaultValues: { comentario: '' } });

  if (opciones.length === 0) {
    return (
      <View style={styles.card}>
        <Text style={styles.section}>Cambiar estado</Text>
        <Text style={styles.note}>El reporte está {estadoActual.nombre.toLowerCase()} y ya no puede cambiar de estado.</Text>
      </View>
    );
  }

  const enviar = async ({ comentario }: FormValues) => {
    if (!estadoId) {
      setEstadoError('Elige el nuevo estado');
      return;
    }
    setServerError(null);
    try {
      const hecho = await onSubmit(estadoId, comentario);
      if (!hecho) return;
      setEstadoId(null);
      reset({ comentario: '' });
    } catch (e) {
      setServerError(getErrorMessage(e));
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.section}>Cambiar estado</Text>
      <Text style={styles.label}>Nuevo estado</Text>
      <View style={styles.row}>
        {opciones.map((e) => {
          const selected = e.id === estadoId;
          return (
            <Pressable
              key={e.id}
              onPress={() => {
                setEstadoId(e.id);
                setEstadoError(null);
              }}
              style={[styles.chip, { borderColor: e.color }, selected && { backgroundColor: e.color }, !selected && { backgroundColor: softColor(e.color) }]}
            >
              <Text style={[styles.chipText, { color: selected ? '#fff' : e.color }]}>{e.nombre}</Text>
            </Pressable>
          );
        })}
      </View>
      {estadoError ? <Text style={styles.error}>{estadoError}</Text> : null}

      <FormInput
        control={control}
        name="comentario"
        label="Comentario para el ciudadano"
        placeholder="Ej. Se envió una cuadrilla a revisar el bache"
        multiline
        numberOfLines={3}
        style={styles.multiline}
        error={errors.comentario?.message}
      />

      {serverError ? <Text style={styles.error}>{serverError}</Text> : null}
      <PrimaryButton title="Guardar cambio de estado" onPress={handleSubmit(enviar)} loading={isSubmitting} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  section: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: spacing.xs },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1.5 },
  chipText: { fontSize: 14, fontWeight: '700' },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  note: { color: colors.textMuted },
  error: { color: colors.error, fontSize: 13, marginBottom: spacing.sm },
});