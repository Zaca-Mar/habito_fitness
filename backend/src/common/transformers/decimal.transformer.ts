import { ValueTransformer } from 'typeorm';

/** MySQL devuelve DECIMAL como string; lo convertimos a number. */
export const decimal: ValueTransformer = {
  to: (v?: number | null) => v,
  from: (v?: string | null) => (v === null || v === undefined ? v : parseFloat(v)),
};
