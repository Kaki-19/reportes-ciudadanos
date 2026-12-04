import { api } from './api';
import { UPLOAD_TIMEOUT_MS } from '../constants/config';
import type { HistoryEntry, MapReport, Report, ReportDetail, ReportPayload } from '../types';

/** Arma el multipart/form-data que espera ReportesController */
function toFormData(data: ReportPayload): FormData {
  const form = new FormData();
  form.append('Titulo', data.titulo);
  form.append('Descripcion', data.descripcion);
  form.append('CategoriaId', String(data.categoriaId));
  form.append('Latitud', data.latitud.toFixed(6));
  form.append('Longitud', data.longitud.toFixed(6));
  if (data.direccion) form.append('Direccion', data.direccion);
  if (data.fotoUri) {
    // En React Native un archivo se manda como { uri, name, type }
    form.append('Foto', { uri: data.fotoUri, name: 'foto.jpg', type: 'image/jpeg' } as unknown as Blob);
  }
  return form;
}

const multipart = {
  headers: { 'Content-Type': 'multipart/form-data' },
  transformRequest: (body: unknown) => body, // que Axios no intente convertir el FormData a JSON
  timeout: UPLOAD_TIMEOUT_MS,
};

export const reportService = {
  async getMine(filtros: { categoriaId?: number | null; estadoId?: number | null } = {}): Promise<Report[]> {
    const params: Record<string, number> = {};
    if (filtros.categoriaId) params.categoriaId = filtros.categoriaId;
    if (filtros.estadoId) params.estadoId = filtros.estadoId;
    const res = await api.get<Report[]>('/reportes/mios', { params });
    return res.data;
  },

  /** Pines del mapa: todos los reportes con sus coordenadas */
  async getMap(filtros: { categoriaId?: number | null; estadoId?: number | null } = {}): Promise<MapReport[]> {
    const params: Record<string, number> = {};
    if (filtros.categoriaId) params.categoriaId = filtros.categoriaId;
    if (filtros.estadoId) params.estadoId = filtros.estadoId;
    const res = await api.get<MapReport[]>('/reportes/mapa', { params });
    return res.data;
  },

  async getById(id: number): Promise<ReportDetail> {
    const res = await api.get<ReportDetail>(`/reportes/${id}`);
    return res.data;
  },

  async getHistory(id: number): Promise<HistoryEntry[]> {
    const res = await api.get<HistoryEntry[]>(`/reportes/${id}/historial`);
    return res.data;
  },

  async create(data: ReportPayload): Promise<ReportDetail> {
    const res = await api.post<ReportDetail>('/reportes', toFormData(data), multipart);
    return res.data;
  },

  async update(id: number, data: ReportPayload): Promise<ReportDetail> {
    const res = await api.put<ReportDetail>(`/reportes/${id}`, toFormData(data), multipart);
    return res.data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/reportes/${id}`);
  },
};