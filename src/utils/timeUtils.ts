import { useStoreHoursStore } from '../store/storeHoursStore';

// Check if the store is currently open
export const isStoreOpen = (): boolean => {
  const now = new Date();
  const day = now.getDay();
  const hours = useStoreHoursStore.getState().hours[day];

  if (!hours) return false;

  const currentTime = now.getHours() * 60 + now.getMinutes();
  const [openHour, openMin] = hours.open.split(':').map(Number);
  const [closeHour, closeMin] = hours.close.split(':').map(Number);

  const openTime = openHour * 60 + openMin;
  const closeTime = closeHour * 60 + closeMin;

  return currentTime >= openTime && currentTime <= closeTime;
};

// Generate available time slots for scheduling today
// Returns an array of strings like ["20:30", "20:45", ...]
export const generateAvailableTimeSlots = (intervalMinutes: number = 15): string[] => {
  const now = new Date();
  const day = now.getDay();
  const hours = useStoreHoursStore.getState().hours[day];

  if (!hours) return [];

  const currentTime = now.getHours() * 60 + now.getMinutes();

  const [openHour, openMin] = hours.open.split(':').map(Number);
  const [closeHour, closeMin] = hours.close.split(':').map(Number);

  const openTime = openHour * 60 + openMin;
  const closeTime = closeHour * 60 + closeMin;

  // Start generating slots from the opening time, or from NOW + 30 mins (prep time) if we are already open
  const preparationBuffer = 30; // Minimum minutes ahead to schedule
  const startTime = Math.max(openTime, Math.ceil((currentTime + preparationBuffer) / intervalMinutes) * intervalMinutes);

  const slots: string[] = [];

  for (let t = startTime; t <= closeTime; t += intervalMinutes) {
    const h = Math.floor(t / 60);
    const m = t % 60;

    // Format to HH:MM
    const formattedHour = h.toString().padStart(2, '0');
    const formattedMin = m.toString().padStart(2, '0');

    // For 23:59 we don't want to show "23:59" as a slot, but we can stop before it
    if (formattedHour === '23' && formattedMin === '59') continue;
    if (h >= 24) continue; // Don't overflow to 24:00+

    slots.push(`${formattedHour}:${formattedMin}`);
  }

  return slots;
};

const DAY_NAMES_ES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

// Texto de la próxima apertura según store_hours: "hoy a las 19:30", "mañana a las 19:30", "el jueves a las 19:30".
export const getNextOpeningText = (): string | null => {
  const now = new Date();
  const hours = useStoreHoursStore.getState().hours;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  for (let i = 0; i < 8; i++) {
    const d = (now.getDay() + i) % 7;
    const h = hours[d];
    if (!h) continue;
    const [oh, om] = h.open.split(':').map(Number);
    if (i === 0 && nowMin >= oh * 60 + om) continue;
    const when = i === 0 ? 'hoy' : i === 1 ? 'mañana' : `el ${DAY_NAMES_ES[d]}`;
    return `${when} a las ${h.open}`;
  }
  return null;
};
