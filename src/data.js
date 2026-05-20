// Sample reservation data for a wedding photographer.
// In production, the host app passes reservations in via the calendar API.

const PACKAGES = {
  gold:        { id: 'gold',        label: 'Gold',        color: '#d4a557', short: 'G' },
  platinum:    { id: 'platinum',    label: 'Platinum',    color: '#3a3a44', short: 'P' },
  silver:      { id: 'silver',      label: 'Silver',      color: '#9aa3ad', short: 'S' },
  engagement:  { id: 'engagement',  label: 'Söz / Nişan', color: '#c97296', short: 'N' },
  savedate:    { id: 'savedate',    label: 'Save the Date', color: '#7a6bd4', short: 'D' },
  external:    { id: 'external',    label: 'Dış Çekim',   color: '#5fa68a', short: 'D' },
};

// Generate reservations across the current month so the demo always has content.
function buildSampleReservations() {
  const today = new Date();
  const y = today.getFullYear();
  const m = today.getMonth();

  const couples = [
    'Burcu & Baran', 'Elif & Emre', 'Ayşe & Ali', 'Zeynep & Mert',
    'Selin & Can', 'Deniz & Doğa', 'İrem & Onur', 'Ceren & Kerem',
    'Esra & Tolga', 'Pınar & Berk', 'Gizem & Umut', 'Yağmur & Kaan',
    'Melis & Eren', 'Buse & Sarp', 'Ece & Arda', 'Damla & Kerim',
    'Sude & Bora', 'Nehir & Cem', 'Bengisu & Efe', 'Cansu & Hakan',
  ];
  const venues = [
    'Conrad Bosphorus', 'Sait Halim Paşa Yalısı', 'Çırağan Sarayı',
    'Esma Sultan', 'Adile Sultan', 'Sumahan on the Water',
    'Les Ottomans', 'Reşadiye Yalısı', 'Kabataş Tören Salonu',
    'Hilton Bomonti', 'Four Seasons Sultanahmet', 'Swissôtel',
  ];
  const pkgKeys = Object.keys(PACKAGES);

  const items = [];
  let id = 1;

  // Seed a deterministic-ish pseudo-random with day-of-month
  const rand = (seed) => {
    const x = Math.sin(seed * 9301 + 49297) * 233280;
    return x - Math.floor(x);
  };

  // For each day in current month, place 0-7 reservations
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const seed = y * 1000 + m * 50 + d;
    const r0 = rand(seed);
    // Weekends get more events; weekdays fewer
    const wd = new Date(y, m, d).getDay();
    const isWeekend = wd === 0 || wd === 6;
    let count;
    if (isWeekend) count = 2 + Math.floor(rand(seed + 1) * 6); // 2-7
    else if (r0 < 0.35) count = 0;
    else count = 1 + Math.floor(rand(seed + 2) * 3); // 1-3

    // Make some specific busy days to demo the "+N more" overflow
    if (d % 13 === 0) count = 9;
    if (d === Math.min(15, daysInMonth)) count = 12;

    const usedTimes = new Set();
    for (let i = 0; i < count; i++) {
      const hour = 9 + Math.floor(rand(seed + i * 7) * 12); // 9..20
      const minute = (Math.floor(rand(seed + i * 11) * 4)) * 15; // 0/15/30/45
      const key = hour * 100 + minute;
      if (usedTimes.has(key)) continue;
      usedTimes.add(key);

      const pkg = pkgKeys[Math.floor(rand(seed + i * 17) * pkgKeys.length)];
      const couple = couples[Math.floor(rand(seed + i * 19) * couples.length)];
      const venue = venues[Math.floor(rand(seed + i * 23) * venues.length)];
      const durationHours = 2 + Math.floor(rand(seed + i * 29) * 6);

      const start = new Date(y, m, d, hour, minute);
      const end = new Date(start.getTime() + durationHours * 60 * 60 * 1000);

      items.push({
        id: 'r' + id++,
        title: couple,
        start, end,
        packageId: pkg,
        venue,
        phone: '+90 5' + Math.floor(10 + rand(seed + i * 31) * 90) + ' ' +
               Math.floor(100 + rand(seed + i * 37) * 900) + ' ' +
               Math.floor(10 + rand(seed + i * 41) * 90) + ' ' +
               Math.floor(10 + rand(seed + i * 43) * 90),
        notes: i % 2 === 0
          ? 'Hazırlık 2 saat önce başlayacak. Tören dış mekanda, plan B kapalı salon.'
          : 'Dans pisti çekimi için second shooter gerekiyor.',
        guests: 80 + Math.floor(rand(seed + i * 47) * 320),
        deposit: rand(seed + i * 53) > 0.4,
      });
    }
  }

  return items.sort((a, b) => a.start - b.start);
}

const SAMPLE_RESERVATIONS = buildSampleReservations();

// 12 sample photographer services in a FIXED order.
// The host app passes the same list shape; rendering relies on this index order
// so users learn "service #3 lives in slot #3".
const SERVICES = [
  { id: 'wedding',  label: 'Düğün' },
  { id: 'engage',   label: 'Söz / Nişan' },
  { id: 'savedate', label: 'Save the Date' },
  { id: 'after',    label: 'After Wedding' },
  { id: 'outdoor',  label: 'Dış Çekim' },
  { id: 'video',    label: 'Video' },
  { id: 'drone',    label: 'Drone' },
  { id: 'clip',     label: 'Klip' },
  { id: 'album',    label: 'Albüm' },
  { id: 'studio',   label: 'Stüdyo' },
  { id: 'booth',    label: 'Foto Kabin' },
  { id: 'express',  label: 'Hızlı Teslim' },
];

// Re-augment reservations with sample fields the modal will read.
// In production, the host app provides these; here we synth them so the demo is rich.
(function decorate() {
  const rand = (seed) => {
    const x = Math.sin(seed * 9301 + 49297) * 233280;
    return x - Math.floor(x);
  };
  SAMPLE_RESERVATIONS.forEach((r, i) => {
    const seed = parseInt(r.id.slice(1), 10);

    // Pick 2-7 services, deterministic per reservation
    const enabled = new Set();
    // Always include the matching package category as a base service hint
    const base = { gold: 0, platinum: 0, silver: 0, engagement: 1, savedate: 2, external: 4 }[r.packageId];
    if (base != null) enabled.add(base);
    const count = 2 + Math.floor(rand(seed * 3) * 6);
    for (let k = 0; k < count; k++) {
      enabled.add(Math.floor(rand(seed * 5 + k) * 12));
    }
    r.services = SERVICES.map((_, idx) => enabled.has(idx));

    // Two phones on ~70% of reservations
    if (rand(seed * 7) > 0.3) {
      r.phone2 = '+90 5' + Math.floor(10 + rand(seed * 9) * 90) + ' ' +
                 Math.floor(100 + rand(seed * 11) * 900) + ' ' +
                 Math.floor(10 + rand(seed * 13) * 90) + ' ' +
                 Math.floor(10 + rand(seed * 17) * 90);
    }

    // Some have no venue
    if (rand(seed * 19) < 0.15) r.venue = null;
    // Some have no phone at all (rare)
    if (rand(seed * 23) < 0.06) { r.phone = null; r.phone2 = null; }

    // Payment — total + paid
    r.totalPrice = 15000 + Math.floor(rand(seed * 29) * 60) * 1000;
    const paidFraction = rand(seed * 31);
    if (paidFraction < 0.15) r.paidAmount = 0;
    else if (paidFraction > 0.85) r.paidAmount = r.totalPrice;
    else r.paidAmount = Math.round(r.totalPrice * (0.2 + paidFraction * 0.6) / 1000) * 1000;

    // Hairdresser time — only for ceremonies (wedding/engagement/savedate)
    // Skipped for outdoor, save-the-date etc. About 75% of relevant reservations get one.
    const needsHair = ['gold', 'platinum', 'silver', 'engagement'].includes(r.packageId);
    if (needsHair && rand(seed * 37) > 0.25) {
      // 2-5 hours before reservation start, rounded to 15 min
      const offsetMin = (2 + Math.floor(rand(seed * 39) * 3)) * 60 + Math.floor(rand(seed * 41) * 4) * 15;
      r.hairdresserAt = new Date(r.start.getTime() - offsetMin * 60 * 1000);
    }

    // Make a couple of notes deliberately long to test layout
    if (i % 17 === 0) {
      r.notes = 'Hazırlık çekimi sabah 8:30\'da gelinin evinde başlayacak. Tören dış mekanda planlanıyor fakat hava durumuna göre B planı olarak kapalı salon hazır. Drone çekimi için kaymakamlık izni alındı. Klip çekimi düğünden 2 hafta sonra ayrı bir günde yapılacak; tarihi gelin ve damatla netleştir. Albüm baskısı için seçim toplantısı düğünden 3 hafta sonra yapılacak.';
    }

    // Drop the legacy deposit field — replaced by paidAmount
    delete r.deposit;
  });
  delete window.deposit;
})();

window.SAMPLE_RESERVATIONS = SAMPLE_RESERVATIONS;
window.PACKAGES = PACKAGES;
window.SERVICES = SERVICES;
