export interface IPS {
  codigo_habilitacion: string;
  nombre_ips: string;
  nit: string;
  tipo_identificacion: string;
  departamento: string;
  municipio: string;
  direccion: string;
  telefono?: string;
  email?: string;
  nivel: string;
  naturaleza: string;
  caracter: string;
  lat?: string;
  lon?: string;
  servicios?: string;
}

export interface ServicioHabilitado {
  codigo_servicio: string;
  nombre_servicio: string;
  grupo_servicio: string;
}

export type NivelAtencion = 'Primer nivel' | 'Segundo nivel' | 'Tercer nivel';

export type FiltrosBusqueda = {
  eps?: string;
  servicio?: string;
  nivel?: NivelAtencion;
  soloPublicas?: boolean;
};
