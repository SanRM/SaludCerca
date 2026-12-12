export interface IPS {
  codigohabilitacionsede: string;
  codigoprestador: string;
  nombresede: string;
  nombreprestador: string;
  nit: string;
  naturaleza: string;       // "Pública" | "Privada"
  clase: string;            // "Instituciones Prestadoras de Servicios de Salud - IPS"
  direccion: string;
  telefono?: string;
  email?: string;
  municipio: string;
  departamento: string;
}

export type Naturaleza = 'Pública' | 'Privada';

export type FiltrosBusqueda = {
  texto?: string;
  naturaleza?: Naturaleza;
};
