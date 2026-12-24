export interface StoreOpenStatus {
  isOpen: boolean;
  label: string;
  detail: string;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function getJuazeiroNow(): { dayOfWeek: number; minutesSinceMidnight: number } {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bahia',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(new Date());
  const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '12';
  const minuteStr = parts.find((p) => p.type === 'minute')?.value ?? '0';

  const parsedHour = Number.parseInt(hourStr, 10) % 24;
  const parsedMinute = Number.parseInt(minuteStr, 10);

  return {
    dayOfWeek: WEEKDAY_MAP[weekdayStr] ?? 1,
    minutesSinceMidnight: parsedHour * 60 + parsedMinute,
  };
}

export function getStoreOpenStatus(): StoreOpenStatus {
  const { dayOfWeek, minutesSinceMidnight } = getJuazeiroNow();
  const openWeekday = 8 * 60;
  const closeWeekday = 18 * 60;
  const openSaturday = 9 * 60;
  const closeSaturday = 13 * 60;

  // Domingo
  if (dayOfWeek === 0) {
    return {
      isOpen: false,
      label: 'Fechada agora',
      detail: 'Abre amanhã às 8h',
    };
  }

  // Sábado
  if (dayOfWeek === 6) {
    if (minutesSinceMidnight >= openSaturday && minutesSinceMidnight < closeSaturday) {
      return {
        isOpen: true,
        label: 'Aberta agora',
        detail: 'Fecha hoje às 13h',
      };
    }
    if (minutesSinceMidnight < openSaturday) {
      return {
        isOpen: false,
        label: 'Fechada agora',
        detail: 'Abre hoje às 9h',
      };
    }
    return {
      isOpen: false,
      label: 'Fechada agora',
      detail: 'Abre segunda às 8h',
    };
  }

  // Segunda a sexta
  if (minutesSinceMidnight >= openWeekday && minutesSinceMidnight < closeWeekday) {
    return {
      isOpen: true,
      label: 'Aberta agora',
      detail: 'Fecha hoje às 18h',
    };
  }
  if (minutesSinceMidnight < openWeekday) {
    return {
      isOpen: false,
      label: 'Fechada agora',
      detail: 'Abre hoje às 8h',
    };
  }
  if (dayOfWeek === 5) {
    return {
      isOpen: false,
      label: 'Fechada agora',
      detail: 'Abre amanhã às 9h',
    };
  }
  return {
    isOpen: false,
    label: 'Fechada agora',
    detail: 'Abre amanhã às 8h',
  };
}
