import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { colors, spacing } from '../constants/theme';
import { getErrorMessage } from '../services/api';
import { categoryService } from '../services/categoryService';
import type { Category, GeoPoint, ReportDetail, ReportPayload } from '../types';
import { imageUrl } from '../utils/imageUrl';
import { ReportForm as ReportFormValues, reportSchema } from '../utils/validators';
import { CategoryPicker } from './CategoryPicker';
import { FormInput } from './FormInput';
import { LocationPicker } from './LocationPicker';
import { PhotoPicker } from './PhotoPicker';
import { PrimaryButton } from './PrimaryButton';

interface Props {
  /** Reporte a editar; si no se manda, el formulario es para uno nuevo */
  initial?: ReportDetail;
  submitLabel: string;
  onSubmit: (payload: ReportPayload) => Promise<void>;
}

/**
 * Formulario compartido por "Nuevo reporte" y "Editar reporte".
 * En una sola pantalla: categoría, foto, ubicación y textos (RNF-04: máximo 4 pasos).
 */
export function ReportForm({ initial, submitLabel, onSubmit }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);
  // Foto: si es edición se muestra la actual; fotoNueva solo se llena si el usuario cambia la foto
  const [fotoNueva, setFotoNueva] = useState<string | null>(null);
  const [punto, setPunto] = useState<GeoPoint | null>(
    initial ? { latitude: Number(initial.latitud), longitude: Number(initial.longitud) } : null,
  );
  const [extraErrors, setExtraErrors] = useState<{ foto?: string; ubicacion?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      titulo: initial?.titulo ?? '',
      descripcion: initial?.descripcion ?? '',
      categoriaId: initial?.categoria.id ?? 0,
      direccion: initial?.direccion ?? '',
    },
  });

  useEffect(() => {
    categoryService
      .getAll()
      .then(setCategories)
      .catch((e) => setServerError(getErrorMessage(e)))
      .finally(() => setLoadingCats(false));
  }, []);

  const enviar = async (values: ReportFormValues) => {
    const faltan = {
      foto: !initial && !fotoNueva ? 'Toma o elige una foto' : undefined,
      ubicacion: !punto ? 'Marca la ubicación en el mapa' : undefined,
    };
    setExtraErrors(faltan);
    if (faltan.foto || faltan.ubicacion || !punto) return;

    setServerError(null);
    try {
      await onSubmit({
        titulo: values.titulo,
        descripcion: values.descripcion,
        categoriaId: values.categoriaId,
        direccion: values.direccion || null,
        latitud: punto.latitude,
        longitud: punto.longitude,
        fotoUri: fotoNueva,
      });
    } catch (e) {
      setServerError(getErrorMessage(e));
    }
  };

  return (
    <View>
      {loadingCats ? (
        <ActivityIndicator color={colors.primary} style={{ marginBottom: spacing.md }} />
      ) : (
        <Controller
          control={control}
          name="categoriaId"
          render={({ field }) => (
            <CategoryPicker categories={categories} value={field.value} onChange={field.onChange} error={errors.categoriaId?.message} />
          )}
        />
      )}

      <PhotoPicker
        uri={fotoNueva ?? imageUrl(initial?.fotoUrl)}
        onChange={(uri) => {
          setFotoNueva(uri);
          setExtraErrors((x) => ({ ...x, foto: undefined }));
        }}
        error={extraErrors.foto}
      />

      <LocationPicker
        value={punto}
        onChange={(p, direccion) => {
          setPunto(p);
          setExtraErrors((x) => ({ ...x, ubicacion: undefined }));
          if (direccion) setValue('direccion', direccion);
        }}
        error={extraErrors.ubicacion}
      />

      <FormInput control={control} name="direccion" label="Dirección o referencia (opcional)" placeholder="Calle, colonia o referencia" error={errors.direccion?.message} />
      <FormInput control={control} name="titulo" label="Título" placeholder="Ej. Bache grande frente a la escuela" error={errors.titulo?.message} />
      <FormInput
        control={control}
        name="descripcion"
        label="Descripción"
        placeholder="Describe el problema"
        multiline
        numberOfLines={4}
        style={styles.multiline}
        error={errors.descripcion?.message}
      />

      {serverError ? <Text style={styles.serverError}>{serverError}</Text> : null}
      <PrimaryButton title={submitLabel} onPress={handleSubmit(enviar)} loading={isSubmitting} />
    </View>
  );
}

const styles = StyleSheet.create({
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  serverError: { color: colors.error, textAlign: 'center', marginVertical: spacing.sm },
});