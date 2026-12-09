import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors, radius, spacing } from '../constants/theme';
import { adminService } from '../services/adminService';
import { reportService } from '../services/reportService';
import { useAuthStore } from '../store/authStore';
import { softColor } from '../utils/statusColors';

interface Resumen {
  titulo: string;
  datos: { etiqueta: string; valor: number; color: string }[];
}

/** Perfil compartido por ciudadano y administrador (RF-02: cerrar sesión) con un resumen de reportes */
export function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const esAdmin = user?.rol === 'Administrador';
  const [resumen, setResumen] = useState<Resumen | null>(null);

  useFocusEffect(
    useCallback(() => {
      const cargar = async () => {
        try {
          if (esAdmin) {
            const s = await adminService.getStats();
            const cuenta = (id: number) => s.porEstado.find((e) => e.id === id)?.cantidad ?? 0;
            setResumen({
              titulo: 'Reportes en el sistema',
              datos: [
                { etiqueta: 'Total', valor: s.total, color: colors.primary },
                { etiqueta: 'Por atender', valor: cuenta(1) + cuenta(2), color: '#F59E0B' },
                { etiqueta: 'Resueltos', valor: cuenta(4), color: '#10B981' },
              ],
            });
          } else {
            const mios = await reportService.getMine();
            const cuenta = (ids: number[]) => mios.filter((r) => ids.includes(r.estado.id)).length;
            setResumen({
              titulo: 'Mis reportes',
              datos: [
                { etiqueta: 'Total', valor: mios.length, color: colors.primary },
                { etiqueta: 'En atención', valor: cuenta([1, 2, 3]), color: '#F59E0B' },
                { etiqueta: 'Resueltos', valor: cuenta([4]), color: '#10B981' },
              ],
            });
          }
        } catch {
          setResumen(null); // el resumen es informativo; si falla, el perfil se muestra igual
        }
      };
      void cargar();
    }, [esAdmin]),
  );

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.nombre?.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user?.nombre}</Text>
        <Text style={styles.email}>{user?.correo}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{user?.rol}</Text>
        </View>
      </View>

      {resumen ? (
        <View style={styles.card}>
          <Text style={styles.section}>{resumen.titulo}</Text>
          <View style={styles.row}>
            {resumen.datos.map((d) => (
              <View key={d.etiqueta} style={[styles.box, { backgroundColor: softColor(d.color) }]}>
                <Text style={[styles.count, { color: d.color }]}>{d.valor}</Text>
                <Text style={styles.boxLabel}>{d.etiqueta}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <PrimaryButton title="Cerrar sesión" variant="outline" onPress={() => void logout()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.lg, alignItems: 'center' },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  avatarText: { color: '#fff', fontSize: 28, fontWeight: '800' },
  name: { fontSize: 22, fontWeight: '700', color: colors.text },
  email: { fontSize: 15, color: colors.textMuted, marginTop: spacing.xs },
  badge: { marginTop: spacing.md, backgroundColor: colors.primaryLight, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: 999 },
  badgeText: { color: colors.primary, fontWeight: '700' },
  section: { alignSelf: 'flex-start', fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm, alignSelf: 'stretch' },
  box: { flex: 1, borderRadius: radius.sm, paddingVertical: spacing.sm, alignItems: 'center' },
  count: { fontSize: 22, fontWeight: '800' },
  boxLabel: { fontSize: 12, color: colors.text, marginTop: 2 },
});