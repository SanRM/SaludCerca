import type { IPS } from '../types/ips';

const BASE_URL = 'https://www.datos.gov.co/resource';
const REPS_DATASET = 'c36g-9fc2';
const BOGOTA_CODE = '11001';
const CLASE_IPS = 'Instituciones Prestadoras de Servicios de Salud - IPS';

type SoQLParams = Record<string, string | number | undefined>;

async function query<T>(dataset: string, params: SoQLParams = {}): Promise<T[]> {
  const url = new URL(`${BASE_URL}/${dataset}.json`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  });
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

function mapToIPS(raw: Record<string, string>): IPS {
  return {
    codigohabilitacionsede: raw.codigohabilitacionsede ?? '',
    codigoprestador: raw.codigoprestador ?? '',
    nombresede: raw.nombresede ?? raw.nombreprestador ?? '',
    nombreprestador: raw.nombreprestador ?? '',
    nit: raw.numeroidentificacion ?? '',
    naturaleza: raw.naturalezajuridica ?? '',
    clase: raw.claseprestador ?? '',
    direccion: raw.direcci_nsede ?? raw.direccionprestador ?? '',
    telefono: raw.t_lefonosede || undefined,
    email: raw.email_sede || undefined,
    municipio: raw.municipiosededesc ?? '',
    departamento: raw.departamentodededesc ?? '',
  };
}

export async function buscarIPSBogota(params: {
  texto?: string;
  naturaleza?: string;
  limit?: number;
  offset?: number;
}): Promise<IPS[]> {
  const conditions: string[] = [
    `municipiosede='${BOGOTA_CODE}'`,
    `claseprestador='${CLASE_IPS}'`,
  ];

  if (params.naturaleza) {
    const escaped = params.naturaleza.replace(/'/g, "''");
    conditions.push(`naturalezajuridica='${escaped}'`);
  }

  if (params.texto?.trim()) {
    const escaped = params.texto.trim().replace(/'/g, "''");
    conditions.push(`upper(nombresede) LIKE upper('%${escaped}%')`);
  }

  const raw = await query<Record<string, string>>(REPS_DATASET, {
    $where: conditions.join(' AND '),
    $limit: params.limit ?? 30,
    $offset: params.offset ?? 0,
    $order: 'nombresede ASC',
  });

  return raw.map(mapToIPS);
}

export async function obtenerIPSPorId(id: string): Promise<IPS | null> {
  const raw = await query<Record<string, string>>(REPS_DATASET, {
    $where: `codigohabilitacionsede='${id}'`,
    $limit: 1,
  });
  return raw.length > 0 ? mapToIPS(raw[0]) : null;
}
