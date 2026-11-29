import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../constants/theme';
import type { Category } from '../types';

interface Props {
  categories: Category[];
  value: number | null | undefined;
  onChange: (id: number) => void;
  error?: string;
}

/** Selector de categoría con botones tipo "chip" */
export function CategoryPicker({ categories, value, onChange, error }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Categoría</Text>
      <View style={styles.row}>
        {categories.map((c) => {
          const selected = c.id === value;
          return (
            <Pressable key={c.id} onPress={() => onChange(c.id)} style={[styles.chip, selected && styles.selected]}>
              <Text style={[styles.text, selected && styles.textSelected]}>{c.nombre}</Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: spacing.xs },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  text: { fontSize: 14, color: colors.text },
  textSelected: { color: '#fff', fontWeight: '700' },
  error: { color: colors.error, fontSize: 13, marginTop: spacing.xs },
});