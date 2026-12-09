import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { Control, Controller, FieldValues, Path } from 'react-hook-form';
import { colors, radius, spacing } from '../constants/theme';

interface Props<T extends FieldValues> extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  error?: string;
  /** Campo de contraseña con botón para mostrarla u ocultarla */
  password?: boolean;
}

/** Campo de texto conectado a React Hook Form que muestra el error de validación */
export function FormInput<T extends FieldValues>({ control, name, label, error, password = false, style, ...inputProps }: Props<T>) {
  const [oculto, setOculto] = useState(true);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <View style={[styles.inputBox, error ? styles.inputError : null]}>
            <TextInput
              style={[styles.input, style]}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value ?? ''}
              placeholderTextColor={colors.textMuted}
              secureTextEntry={password && oculto}
              autoCapitalize={password ? 'none' : inputProps.autoCapitalize}
              {...inputProps}
            />
            {password ? (
              <Pressable onPress={() => setOculto((o) => !o)} hitSlop={8} style={styles.toggle}>
                <Text style={styles.toggleText}>{oculto ? 'Mostrar' : 'Ocultar'}</Text>
              </Pressable>
            ) : null}
          </View>
        )}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: spacing.xs },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  input: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  inputError: { borderColor: colors.error },
  toggle: { paddingHorizontal: spacing.md },
  toggleText: { color: colors.primary, fontWeight: '700' },
  error: { color: colors.error, fontSize: 13, marginTop: spacing.xs },
});