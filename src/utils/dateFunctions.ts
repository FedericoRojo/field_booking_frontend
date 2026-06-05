export function getUtcDayRangeFromLocalDate(date: Date): { startUtc: string; endUtc: string } {
  const startLocal = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
  const endLocal = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 0, 0, 0, 0);

  return {
    startUtc: startLocal.toISOString(),
    endUtc: endLocal.toISOString(),
  };
}

export function toUtcIso(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('Valor de fecha/hora inválido');
  }
  return parsed.toISOString();
}

export function toTimeWithSeconds(value: string): string {
  return value.length === 5 ? `${value}:00` : value;
}

export type WeekDayTime = {
  day_of_week: number;
  time: string;
};

type RuleWindow = {
  day_of_week: number;
  start_time: string;
  end_time: string;
};

function normalizeIsoDay(day: number): number {
  if (!Number.isInteger(day) || day < 1 || day > 7) {
    throw new Error('day_of_week debe estar entre 1 y 7');
  }

  return day;
}

function toIsoDayFromJsDay(jsDay: number): number {
  return jsDay === 0 ? 7 : jsDay;
}

function parseTimeParts(value: string): { hours: number; minutes: number; seconds: number } {
  const normalized = toTimeWithSeconds(value);
  const match = normalized.match(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/);

  if (!match) {
    throw new Error('Formato de hora inválido. Se esperaba HH:mm o HH:mm:ss');
  }

  return {
    hours: Number(match[1]),
    minutes: Number(match[2]),
    seconds: Number(match[3]),
  };
}

function formatTimeWithSeconds(date: Date, useUtc: boolean): string {
  const hours = useUtc ? date.getUTCHours() : date.getHours();
  const minutes = useUtc ? date.getUTCMinutes() : date.getMinutes();
  const seconds = useUtc ? date.getUTCSeconds() : date.getSeconds();

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function toDayShift(localDay: number, utcDay: number): -1 | 0 | 1 {
  if (localDay === utcDay) return 0;
  if ((localDay === 7 && utcDay === 1) || utcDay - localDay === 1) return 1;
  if ((localDay === 1 && utcDay === 7) || utcDay - localDay === -1) return -1;

  throw new Error('Conversión de día no compatible entre zona horaria local y UTC');
}

function formatIsoDateFromUtcDate(value: Date): string {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, '0');
  const day = String(value.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftIsoDate(dateOnly: string, daysToShift: number): string {
  const parts = dateOnly.split('-').map(Number);
  if (parts.length !== 3 || parts.some((part) => Number.isNaN(part))) {
    throw new Error('Formato de fecha ISO inválido. Se esperaba YYYY-MM-DD');
  }

  const shifted = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + daysToShift));
  return formatIsoDateFromUtcDate(shifted);
}

export function convertLocalWeekDayTimeToUtc(input: WeekDayTime): WeekDayTime {
  const localDay = normalizeIsoDay(input.day_of_week);
  const { hours, minutes, seconds } = parseTimeParts(input.time);
  const localReference = new Date(2020, 0, 6 + (localDay - 1), hours, minutes, seconds, 0);

  return {
    day_of_week: toIsoDayFromJsDay(localReference.getUTCDay()),
    time: formatTimeWithSeconds(localReference, true),
  };
}

export function convertUtcWeekDayTimeToLocal(input: WeekDayTime): WeekDayTime {
  const utcDay = normalizeIsoDay(input.day_of_week);
  const { hours, minutes, seconds } = parseTimeParts(input.time);
  const utcReference = new Date(Date.UTC(2020, 0, 6 + (utcDay - 1), hours, minutes, seconds, 0));

  return {
    day_of_week: toIsoDayFromJsDay(utcReference.getDay()),
    time: formatTimeWithSeconds(utcReference, false),
  };
}

export function convertLocalRuleWindowToUtc(window: RuleWindow): RuleWindow {
  const startUtc = convertLocalWeekDayTimeToUtc({
    day_of_week: window.day_of_week,
    time: window.start_time,
  });
  const endUtc = convertLocalWeekDayTimeToUtc({
    day_of_week: window.day_of_week,
    time: window.end_time,
  });

  if (startUtc.day_of_week !== endUtc.day_of_week || startUtc.time >= endUtc.time) {
    throw new Error('El intervalo local seleccionado no se puede representar como un intervalo de un solo día en UTC');
  }

  return {
    day_of_week: startUtc.day_of_week,
    start_time: startUtc.time,
    end_time: endUtc.time,
  };
}

export function convertUtcRuleWindowToLocal(window: RuleWindow): RuleWindow {
  const startLocal = convertUtcWeekDayTimeToLocal({
    day_of_week: window.day_of_week,
    time: window.start_time,
  });
  const endLocal = convertUtcWeekDayTimeToLocal({
    day_of_week: window.day_of_week,
    time: window.end_time,
  });

  if (startLocal.day_of_week !== endLocal.day_of_week || startLocal.time >= endLocal.time) {
    throw new Error('El intervalo UTC almacenado no se puede representar como un intervalo de un solo día local');
  }

  return {
    day_of_week: startLocal.day_of_week,
    start_time: startLocal.time,
    end_time: endLocal.time,
  };
}

export function convertLocalRecurringSelectionToUtc(input: {
  days_of_week: number[];
  start_time: string;
}): {
  days_of_week: number[];
  start_time: string;
  dayShift: -1 | 0 | 1;
} {
  if (input.days_of_week.length === 0) {
    throw new Error('Se requiere al menos un day_of_week');
  }

  const converted = input.days_of_week.map((day) => ({
    localDay: normalizeIsoDay(day),
    utc: convertLocalWeekDayTimeToUtc({ day_of_week: day, time: input.start_time }),
  }));

  const uniqueTimes = Array.from(new Set(converted.map((item) => item.utc.time)));
  if (uniqueTimes.length !== 1) {
    throw new Error('La hora seleccionada se mapea a múltiples valores UTC en la zona horaria actual');
  }

  const shifts = Array.from(
    new Set(converted.map((item) => toDayShift(item.localDay, item.utc.day_of_week))),
  );
  if (shifts.length !== 1) {
    throw new Error('El mapeo de día seleccionado es inconsistente para la conversión UTC');
  }

  return {
    days_of_week: Array.from(new Set(converted.map((item) => item.utc.day_of_week))).sort((a, b) => a - b),
    start_time: uniqueTimes[0].slice(0, 5),
    dayShift: shifts[0],
  };
}