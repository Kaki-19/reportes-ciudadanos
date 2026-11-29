import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, type MapPressEvent } from 'react-native-maps';
import * as Location from 'expo-location';
import { DEFAULT_LOCATION } from '../constants/config';
import { colors, radius, spacing } from '../constants/theme';
import type { GeoPoint } from '../types';

interface Props {
  value: GeoPoint | null;
  onChange: (point: GeoPoint, direccion: string | null) => void;
  error?: string;
}

/** Convierte coordenadas en una dirección legible (si el dispositivo lo permite) */
async function obtenerDireccion(p: GeoPoint): Promise<string | null> {
  try {
    const [d] = await Location.reverseGeocodeAsync(p);
    if (!d) return null;
    return [d.street && `${d.street}${d.streetNumber ? ` ${d.streetNumber}` : ''}`, d.district, d.city]
      .filter(Boolean)
      .join(', ') || null;
  } catch {
    return null;
  }
}

/**
 * Mapa con un pin (RF-07): toma la ubicación del GPS y permite ajustarla
 * tocando el mapa o arrastrando el pin.
 */
export function LocationPicker({ value, onChange, error }: Props) {
  const mapRef = useRef<MapView>(null);
  const [loading, setLoading] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const centrar = (p: GeoPoint) =>
    mapRef.current?.animateToRegion({ ...p, latitudeDelta: 0.005, longitudeDelta: 0.005 }, 500);

  const mover = async (p: GeoPoint) => {
    onChange(p, await obtenerDireccion(p));
  };

  const usarGps = async () => {
    setAviso(null);
    setLoading(true);
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) {
        setAviso('Sin permiso de ubicación: toca el mapa para marcar el lugar.');
        if (!value) void mover(DEFAULT_LOCATION);
        return;
      }
      // Primero la posición actual; si el GPS tarda o falla, la última posición conocida
      let pos: Location.LocationObject | null = null;
      try {
        pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      } catch {
        pos = await Location.getLastKnownPositionAsync();
      }
      if (!pos) throw new Error('Sin GPS');
      const p = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      centrar(p);
      await mover(p);
    } catch {
      setAviso('No se pudo obtener el GPS: toca el mapa para marcar el lugar.');
      if (!value) {
        centrar(DEFAULT_LOCATION);
        void mover(DEFAULT_LOCATION);
      }
    } finally {
      setLoading(false);
    }
  };

  // Al abrir el formulario de un reporte nuevo se pide la ubicación actual
  useEffect(() => {
    if (!value) void usarGps();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const centro = value ?? DEFAULT_LOCATION;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Ubicación</Text>
      <View style={[styles.mapBox, error ? styles.mapError : null]}>
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          initialRegion={{ ...centro, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
          onPress={(e: MapPressEvent) => void mover(e.nativeEvent.coordinate)}
        >
          {/* El pin siempre está montado (en Android un Marker agregado después a veces no se dibuja) */}
          <Marker
            coordinate={centro}
            draggable
            opacity={value ? 1 : 0}
            onDragEnd={(e) => void mover(e.nativeEvent.coordinate)}
          />
        </MapView>
        {loading ? (
          <View style={styles.overlay}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : null}
      </View>
      <Text style={styles.hint}>
        {value ? `${value.latitude.toFixed(5)}, ${value.longitude.toFixed(5)} · toca el mapa o arrastra el pin para ajustar` : 'Obteniendo ubicación…'}
      </Text>
      <Pressable style={styles.button} onPress={() => void usarGps()}>
        <Text style={styles.buttonText}>Usar mi ubicación actual</Text>
      </Pressable>
      {aviso ? <Text style={styles.warn}>{aviso}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: spacing.xs },
  mapBox: { height: 220, borderRadius: radius.md, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  mapError: { borderColor: colors.error },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.6)' },
  hint: { fontSize: 12, color: colors.textMuted, marginTop: spacing.xs },
  button: { marginTop: spacing.sm, alignSelf: 'flex-start', paddingVertical: 6 },
  buttonText: { color: colors.primary, fontWeight: '700' },
  warn: { color: '#B45309', fontSize: 13, marginTop: spacing.xs },
  error: { color: colors.error, fontSize: 13, marginTop: spacing.xs },
});