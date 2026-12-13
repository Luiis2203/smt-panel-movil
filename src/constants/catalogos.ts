// Catálogos de la app. Son datos de ejemplo genéricos: no contienen información confidencial de la planta.
export const LINEAS = [
  'SMT A', 'SMT B', 'SMT C', 'SMT D', 'SMT E',
  'IMT 1', 'IMT 2', 'IMT 3', 'IMT 4', 'MICOM',
] as const;

export const MAQUINAS = [
  'Screen printer', 'SPI', 'Mounter 1', 'Mounter 2', 'Mounter 3',
  'Reflow', 'AOI', 'Insertadora', 'Conveyor',
] as const;

export const TIPOS_FALLA = [
  'Error de pick-up', 'Feeder', 'Atasco de PCB', 'Visión / cámara', 'Presión de aire', 'Otro',
] as const;

export const CAUSAS = ['Boquilla', 'Feeder', 'Programa', 'Sensor', 'Material', 'Otro'] as const;

// Límites de texto. Deben coincidir con las reglas de seguridad de Firestore (firestore.rules).
export const MAX_COMENTARIO = 300;
export const MAX_DIAGNOSTICO = 500;
