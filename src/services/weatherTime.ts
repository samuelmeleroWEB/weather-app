export const dateKey = (time: number, zone: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(time * 1000);

export const formatDate = (time: number, zone: string, language: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(language === 'es' ? 'es-ES' : 'en-GB', { timeZone: zone, ...options }).format(time * 1000);

export const formatHour = (time: number, zone: string, language: string) =>
  formatDate(time, zone, language, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
