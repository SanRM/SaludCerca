import type { IPS } from '../types/ips';

const BASE_URL = 'https://www.datos.gov.co/resource';
const IPS_DATASET = 'shux-njk3'; // Instituciones Prestadoras de Salud

type SoQLParams = {
  $where?: string;
  $q?: string;
  $select?: string;
  $order?: string;
  $limit?: number;
  $offset?: number;
};

async function query<T>(dataset: string, params: SoQLParams = {}): Promise<T[]> {
  const url = new URL(`${BASE_URL}/${dataset}.json`);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  });

  const res = await fetch(url.toString(), {
    headers: { 'X-App-Token': '' }, // token opcional para rate limit mayor
  });

  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function buscarIPSBogota(params: {
  texto?: string;
  nivel?: string;
  limit?: number;
  offset?: number;
}): Promise<IPS[]> {
  const conditions: string[] = ["municipio='BOGOTA D.C.'"];

  if (params.nivel) {
    conditions.push(`nivel='${params.nivel}'`);
  }

  const soql: SoQLParams = {
    $where: conditions.join(' AND '),
    $limit: params.limit ?? 20,
    $offset: params.offset ?? 0,
    $order: 'nombre_ips ASC',
  };

  if (params.texto) {
    soql.$q = params.texto;
    delete soql.$where;
  }

  return query<IPS>(IPS_DATASET, soql);
}

export async function obtenerIPSPorId(codigoHabilitacion: string): Promise<IPS | null> {
  const results = await query<IPS>(IPS_DATASET, {
    $where: `codigo_habilitacion='${codigoHabilitacion}'`,
    $limit: 1,
  });
  return results[0] ?? null;
}
