import { api } from './api';
import type { Paged, Report, ReportDetail, Stats } from '../types';

export const PAGE_SIZE = 10;

/** Endpoints exclusivos del administrador (/api/admin) */
export const adminService = {
  async getReports(filtros: { categoriaId?: number | null; estadoId?: number | null }, pagina = 1): Promise<Paged<Report>> {
    const params: Record<string, number> = { pagina, tamanoPagina: PAGE_SIZE };
    if (filtros.categoriaId) params.categoriaId = filtros.categoriaId;
    if (filtros.estadoId) params.estadoId = filtros.estadoId;
    const res = await api.get<Paged<Report>>('/admin/reportes', { params });
    return res.data;
  },

  async changeStatus(id: number, estadoId: number, comentario: string): Promise<ReportDetail> {
    const res = await api.patch<ReportDetail>(`/admin/reportes/${id}/estado`, { estadoId, comentario });
    return res.data;
  },

  async getStats(): Promise<Stats> {
    const res = await api.get<Stats>('/admin/estadisticas');
    return res.data;
  },
};