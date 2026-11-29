import { useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { colors, radius, spacing } from '../constants/theme';

interface Props {
  uri: string | null | undefined;
  onChange: (uri: string) => void;
  error?: string;
}

/** Reduce la foto a 1280 px de ancho y la comprime en JPG antes de subirla (RNF-03) */
async function comprimir(uri: string): Promise<string> {
  const contexto = ImageManipulator.manipulate(uri);
  contexto.resize({ width: 1280 });
  const imagen = await contexto.renderAsync();
  const resultado = await imagen.saveAsync({ compress: 0.7, format: SaveFormat.JPEG });
  return resultado.uri;
}

/** Tomar foto con la cámara o elegirla de la galería, con vista previa */
export function PhotoPicker({ uri, onChange, error }: Props) {
  const [loading, setLoading] = useState(false);

  const elegir = async (origen: 'camara' | 'galeria') => {
    const permiso = origen === 'camara'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permiso.granted) {
      Alert.alert('Permiso necesario', origen === 'camara'
        ? 'Activa el permiso de cámara para tomar la foto del problema.'
        : 'Activa el permiso de fotos para elegir una imagen.');
      return;
    }

    const opciones: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, allowsEditing: true, aspect: [4, 3] };
    const resultado = origen === 'camara'
      ? await ImagePicker.launchCameraAsync(opciones)
      : await ImagePicker.launchImageLibraryAsync(opciones);
    if (resultado.canceled || !resultado.assets?.length) return;

    setLoading(true);
    try {
      onChange(await comprimir(resultado.assets[0].uri));
    } catch {
      Alert.alert('Error', 'No se pudo procesar la imagen. Intenta con otra.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Foto del problema</Text>
      <View style={[styles.preview, error ? styles.previewError : null]}>
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : uri ? (
          <Image source={{ uri }} style={styles.image} />
        ) : (
          <Text style={styles.placeholder}>Sin foto</Text>
        )}
      </View>
      <View style={styles.row}>
        <Pressable style={styles.button} onPress={() => void elegir('camara')}>
          <Text style={styles.buttonText}>Tomar foto</Text>
        </Pressable>
        <Pressable style={styles.button} onPress={() => void elegir('galeria')}>
          <Text style={styles.buttonText}>Galería</Text>
        </Pressable>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: spacing.xs },
  preview: { height: 190, borderRadius: radius.md, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  previewError: { borderColor: colors.error },
  image: { width: '100%', height: '100%' },
  placeholder: { color: colors.textMuted },
  row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  button: { flex: 1, borderWidth: 1.5, borderColor: colors.primary, borderRadius: radius.md, paddingVertical: 10, alignItems: 'center' },
  buttonText: { color: colors.primary, fontWeight: '700' },
  error: { color: colors.error, fontSize: 13, marginTop: spacing.xs },
});