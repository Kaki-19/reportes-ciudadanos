import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../constants/theme';
import { useFiltersStore } from '../store/filtersStore';
import type { Category } from '../types';
import { ESTADOS } from '../utils/statusColors';

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.selected]}>
      <Text style={[styles.text, selected && styles.textSelected]}>{label}</Text>
    </Pressable>
  );
}

/** Filtros por categoría y estado (RF-08). Guarda la selección en filtersStore. */
export function FilterBar({ categories }: { categories: Category[] }) {
  const { categoriaId, estadoId, setCategoria, setEstado } = useFiltersStore();

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        <Chip label="Todas" selected={!categoriaId} onPress={() => setCategoria(null)} />
        {categories.map((c) => (
          <Chip key={c.id} label={c.nombre} selected={categoriaId === c.id} onPress={() => setCategoria(c.id)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        <Chip label="Todos los estados" selected={!estadoId} onPress={() => setEstado(null)} />
        {ESTADOS.map((e) => (
          <Chip key={e.id} label={e.nombre} selected={estadoId === e.id} onPress={() => setEstado(e.id)} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: spacing.sm, backgroundColor: colors.background },
  row: { paddingHorizontal: spacing.md, gap: spacing.sm, paddingBottom: spacing.sm },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  text: { fontSize: 13, color: colors.text },
  textSelected: { color: '#fff', fontWeight: '700' },
});