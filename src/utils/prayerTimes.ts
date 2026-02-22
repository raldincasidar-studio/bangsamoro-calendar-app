import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';

export interface DailyPrayerTimes {
  date: Date;
  dayNum: number;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Manila',
  });
}

export function calculateRamadhanSchedule(lat: number, lng: number): DailyPrayerTimes[] {
  const schedule: DailyPrayerTimes[] = [];
  const startDate = new Date(2026, 1, 18); // Feb 18

  for (let i = 0; i < 31; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);

    const coordinates = new Coordinates(lat, lng);
    const params = CalculationMethod.MuslimWorldLeague();
    params.rounding = 'none';

    const prayerTimes = new PrayerTimes(coordinates, date, params);

    schedule.push({
      date,
      dayNum: i + 1,
      fajr: formatTime(prayerTimes.fajr),
      sunrise: formatTime(prayerTimes.sunrise),
      dhuhr: formatTime(prayerTimes.dhuhr),
      asr: formatTime(prayerTimes.asr),
      maghrib: formatTime(prayerTimes.maghrib),
      isha: formatTime(prayerTimes.isha),
    });
  }

  return schedule;
}

export function getTodaysPrayerTimes(lat: number, lng: number): DailyPrayerTimes {
  const today = new Date();
  const coordinates = new Coordinates(lat, lng);
  const params = CalculationMethod.MuslimWorldLeague();
  const prayerTimes = new PrayerTimes(coordinates, today, params);

  return {
    date: today,
    dayNum: 0,
    fajr: formatTime(prayerTimes.fajr),
    sunrise: formatTime(prayerTimes.sunrise),
    dhuhr: formatTime(prayerTimes.dhuhr),
    asr: formatTime(prayerTimes.asr),
    maghrib: formatTime(prayerTimes.maghrib),
    isha: formatTime(prayerTimes.isha),
  };
}
