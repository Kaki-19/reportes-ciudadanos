/**
 * URL base de la API.
 * En el celular (Expo Go) NO funciona "localhost": usa la IP de tu computadora en la red local.
 * Puedes cambiarla aquí o crear un archivo .env con:
 *   EXPO_PUBLIC_API_URL=http://192.168.1.50:5000/api
 */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://192.168.1.50:5000/api';

export const TOKEN_KEY = 'reportes_token';
export const REQUEST_TIMEOUT_MS = 10000;
export const UPLOAD_TIMEOUT_MS = 30000;

/** Servidor sin el sufijo /api, para armar la URL de las imágenes (/uploads/...) */
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');

/** Ubicación por defecto si no hay GPS (centro de Culiacán) */
export const DEFAULT_LOCATION = { latitude: 24.8091, longitude: -107.394 };