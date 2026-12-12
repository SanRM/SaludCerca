import { useQuery } from '@tanstack/react-query';
import { buscarIPSBogota, obtenerIPSPorId } from '../services/socrataApi';
import { useDebounce } from './useDebounce';
import type { FiltrosBusqueda } from '../types/ips';

export function useIPSBogota(filtros: FiltrosBusqueda) {
  const textoDebounced = useDebounce(filtros.texto ?? '', 400);

  return useQuery({
    queryKey: ['ips', 'bogota', textoDebounced, filtros.naturaleza],
    queryFn: () =>
      buscarIPSBogota({
        texto: textoDebounced,
        naturaleza: filtros.naturaleza,
        limit: 30,
      }),
    staleTime: 5 * 60 * 1000,
  });
}

export function useIPSDetalle(id: string) {
  return useQuery({
    queryKey: ['ips', 'detalle', id],
    queryFn: () => obtenerIPSPorId(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
  });
}

export function useIPSMapa() {
  return useQuery({
    queryKey: ['ips', 'mapa'],
    queryFn: () => buscarIPSBogota({ limit: 20 }),
    staleTime: 10 * 60 * 1000,
  });
}
