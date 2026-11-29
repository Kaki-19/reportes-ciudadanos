import { StyleSheet, Text, View } from 'react-native';
import type { Status } from '../types';
import { softColor } from '../utils/statusColors';

/** Etiqueta de color con el nombre del estado del reporte */
export function StatusChip({ estado }: { estado: Status }) {
  return (
    <View style={[styles.chip, { backgroundColor: softColor(estado.color) }]}>
      <View style={[styles.dot, { backgroundColor: estado.color }]} />
      <Text style={[styles.text, { color: estado.color }]}>{estado.nombre}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  text: { fontSize: 12, fontWeight: '700' },
});