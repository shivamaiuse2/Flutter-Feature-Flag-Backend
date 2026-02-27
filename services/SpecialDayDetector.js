class SpecialDayDetector {
  constructor() {
    this.specialDays = {
      // Indian Festivals
      diwali: {
        name: 'Diwali',
        dates: [
          { month: 10, day: 24, year: 2024 }, // Approximate dates
          { month: 11, day: 12, year: 2025 },
          { month: 10, day: 31, year: 2026 }
        ],
        duration: 5, // days
        themes: ['gold', 'red', 'orange']
      },
      holi: {
        name: 'Holi',
        dates: [
          { month: 3, day: 11, year: 2024 },
          { month: 3, day: 1, year: 2025 },
          { month: 3, day: 20, year: 2026 }
        ],
        duration: 2,
        themes: ['pink', 'purple', 'blue']
      },
      christmas: {
        name: 'Christmas',
        dates: [
          { month: 12, day: 25, year: 2024 },
          { month: 12, day: 25, year: 2025 },
          { month: 12, day: 25, year: 2026 }
        ],
        duration: 7,
        themes: ['red', 'green', 'gold']
      },
      newYear: {
        name: 'New Year',
        dates: [
          { month: 12, day: 31, year: 2024 },
          { month: 12, day: 31, year: 2025 },
          { month: 12, day: 31, year: 2026 }
        ],
        duration: 3,
        themes: ['gold', 'silver', 'black']
      },
      // Western Holidays
      valentines: {
        name: "Valentine's Day",
        dates: [
          { month: 2, day: 14, year: 2024 },
          { month: 2, day: 14, year: 2025 },
          { month: 2, day: 14, year: 2026 }
        ],
        duration: 3,
        themes: ['red', 'pink', 'white']
      },
      halloween: {
        name: 'Halloween',
        dates: [
          { month: 10, day: 31, year: 2024 },
          { month: 10, day: 31, year: 2025 },
          { month: 10, day: 31, year: 2026 }
        ],
        duration: 3,
        themes: ['orange', 'black', 'purple']
      },
      // Regional/Local Events
      independenceDay: {
        name: 'Independence Day',
        dates: [
          { month: 8, day: 15, year: 2024 },
          { month: 8, day: 15, year: 2025 },
          { month: 8, day: 15, year: 2026 }
        ],
        duration: 3,
        themes: ['orange', 'white', 'green']
      }
    };
  }

  getCurrentSpecialDay() {
    const now = new Date();
    const currentMonth = now.getMonth() + 1; // getMonth() returns 0-11
    const currentDay = now.getDate();
    const currentYear = now.getFullYear();

    for (const [key, dayInfo] of Object.entries(this.specialDays)) {
      for (const date of dayInfo.dates) {
        if (date.year === currentYear) {
          const specialDate = new Date(currentYear, date.month - 1, date.day);
          const startDate = new Date(specialDate);
          startDate.setDate(startDate.getDate() - Math.floor(dayInfo.duration / 2));
          
          const endDate = new Date(specialDate);
          endDate.setDate(endDate.getDate() + Math.floor(dayInfo.duration / 2));

          if (now >= startDate && now <= endDate) {
            const daysUntil = Math.ceil((specialDate - now) / (1000 * 60 * 60 * 24));
            return {
              key: key,
              name: dayInfo.name,
              date: specialDate,
              daysUntil: daysUntil,
              isActive: daysUntil === 0,
              themes: dayInfo.themes,
              duration: dayInfo.duration
            };
          }
        }
      }
    }

    return null;
  }

  getUpcomingSpecialDays(limit = 5) {
    const now = new Date();
    const upcoming = [];

    for (const [key, dayInfo] of Object.entries(this.specialDays)) {
      for (const date of dayInfo.dates) {
        const specialDate = new Date(date.year, date.month - 1, date.day);
        const daysUntil = Math.ceil((specialDate - now) / (1000 * 60 * 60 * 24));

        if (daysUntil >= 0 && daysUntil <= 180) { // Next 6 months
          upcoming.push({
            key: key,
            name: dayInfo.name,
            date: specialDate,
            daysUntil: daysUntil,
            themes: dayInfo.themes,
            duration: dayInfo.duration
          });
        }
      }
    }

    // Sort by days until
    return upcoming.sort((a, b) => a.daysUntil - b.daysUntil).slice(0, limit);
  }

  isSpecialDayActive(key) {
    const currentSpecialDay = this.getCurrentSpecialDay();
    return currentSpecialDay && currentSpecialDay.key === key;
  }

  getSpecialDayThemes(key) {
    return this.specialDays[key]?.themes || [];
  }

  getSpecialDayByName(name) {
    return Object.values(this.specialDays).find(day => 
      day.name.toLowerCase() === name.toLowerCase()
    );
  }

  // Get special day context for feature flag targeting
  getSpecialDayContext() {
    const current = this.getCurrentSpecialDay();
    const upcoming = this.getUpcomingSpecialDays(3);
    
    return {
      currentSpecialDay: current,
      upcomingSpecialDays: upcoming,
      hasCurrentSpecialDay: !!current,
      specialDayName: current ? current.name : null,
      specialDayKey: current ? current.key : null
    };
  }

  // Calculate if we should show special day UI based on date ranges
  shouldShowSpecialDayUI(key, daysBefore = 7, daysAfter = 3) {
    const dayInfo = this.specialDays[key];
    if (!dayInfo) return false;

    const now = new Date();
    const currentYear = now.getFullYear();

    for (const date of dayInfo.dates) {
      if (date.year === currentYear) {
        const specialDate = new Date(date.year, date.month - 1, date.day);
        const startDate = new Date(specialDate);
        startDate.setDate(startDate.getDate() - daysBefore);
        
        const endDate = new Date(specialDate);
        endDate.setDate(endDate.getDate() + daysAfter);

        if (now >= startDate && now <= endDate) {
          return true;
        }
      }
    }

    return false;
  }
}

module.exports = new SpecialDayDetector();