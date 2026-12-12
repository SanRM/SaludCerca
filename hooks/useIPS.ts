import { useQuery } from '@tanstack/react-query';
import { buscarIPSBogota, obtenerIPSPorId } from '../services/socrataApi';
import type { FiltrosBusqueda } from '../types/ips';

export function useIPSBogota(filtros: FiltrosBusqueda & { texto?: string }) {
  return useQuery({
    queryKey: ['ips', 'bogota', filtros],
    queryFn: () =>
      buscarIPSBogota({
        texto: filtros.texto,
        nivel: filtros.nivel,
        limit: 20,
      }),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

export function useIPSDetalle(codigoHabilitacion: string) {
  return useQuery({
    queryKey: ['ips', 'detalle', codigoHabilitacion],
    queryFn: () => obtenerIPSPorId(codigoHabilitacion),
    enabled: !!codigoHabilitacion,
    staleTime: 10 * 60 * 1000,
  });
}
