// reservationCalendar — main React prototype
// Layout: header (title + nav + view switch) → calendar body (month/week/day) → modals
// All times work off the `currentDate` state; "Today" resets to now.

const { useState, useMemo, useEffect, useRef } = React;

const TR_MONTHS = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const TR_DOW_LONG = ['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
const TR_DOW_SHORT = ['Pzt','Sal','Çar','Per','Cum','Cts','Paz'];

// ── Date helpers ───────────────────────────────────────────────
const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const startOfDay = (d) => { const x = new Date(d); x.setHours(0,0,0,0); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addMonths = (d, n) => { const x = new Date(d); x.setDate(1); x.setMonth(x.getMonth() + n); return x; };
const startOfWeek = (d) => { // Monday-based
  const x = startOfDay(d);
  const dow = (x.getDay() + 6) % 7; // 0 = Monday
  x.setDate(x.getDate() - dow);
  return x;
};
const startOfMonth = (d) => { const x = startOfDay(d); x.setDate(1); return x; };

const fmtTime = (d) => `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
const fmtDate = (d) => `${d.getDate()} ${TR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;

// Build a 6-row × 7-col grid of dates that covers a month
function getMonthGrid(date) {
  const first = startOfMonth(date);
  const gridStart = startOfWeek(first);
  const days = [];
  for (let i = 0; i < 42; i++) days.push(addDays(gridStart, i));
  return days;
}

function eventsOnDay(events, day) {
  return events
    .filter((e) => sameDay(e.start, day))
    .sort((a, b) => a.start - b.start);
}

// ── Icons ──────────────────────────────────────────────────────
const I = {
  chevL: <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3 5 8l5 5"/></svg>,
  chevR: <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m6 3 5 5-5 5"/></svg>,
  sun: <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="9" r="3.4"/><path d="M9 1.5v2M9 14.5v2M1.5 9h2M14.5 9h2M3.6 3.6l1.4 1.4M13 13l1.4 1.4M3.6 14.4 5 13M13 5l1.4-1.4"/></svg>,
  moon: <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M15 10.5A6.5 6.5 0 0 1 7.5 3a6.5 6.5 0 1 0 7.5 7.5Z"/></svg>,
  info: <svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="9" r="7.2"/><path d="M9 8v4M9 5.5v.01"/></svg>,
};

// ── App ────────────────────────────────────────────────────────
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "variant": "stripe",
  "badge": "letter",
  "dark": false,
  "showNotes": true,
  "maxPerCell": 3
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [view, setView] = useState('month'); // month | week | day
  const [openReservation, setOpenReservation] = useState(null);
  const [expandedDay, setExpandedDay] = useState(null); // Date or null

  const events = window.SAMPLE_RESERVATIONS;
  const packages = window.PACKAGES;

  // Sync theme to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-rc-theme', t.dark ? 'dark' : 'light');
  }, [t.dark]);

  const title = useMemo(() => {
    if (view === 'month') return `${TR_MONTHS[currentDate.getMonth()]}`;
    if (view === 'week') {
      const s = startOfWeek(currentDate);
      const e = addDays(s, 6);
      if (s.getMonth() === e.getMonth()) return `${s.getDate()}–${e.getDate()} ${TR_MONTHS[s.getMonth()]}`;
      return `${s.getDate()} ${TR_MONTHS[s.getMonth()].slice(0,3)} – ${e.getDate()} ${TR_MONTHS[e.getMonth()].slice(0,3)}`;
    }
    return `${currentDate.getDate()} ${TR_MONTHS[currentDate.getMonth()]} ${TR_DOW_LONG[(currentDate.getDay()+6)%7]}`;
  }, [view, currentDate]);

  const year = currentDate.getFullYear();

  const nav = (dir) => {
    if (view === 'month') setCurrentDate((d) => addMonths(d, dir));
    else if (view === 'week') setCurrentDate((d) => addDays(d, dir * 7));
    else setCurrentDate((d) => addDays(d, dir));
  };

  const goToday = () => setCurrentDate(new Date());

  const onDayMore = (day) => setExpandedDay(day);
  const onOpenReservation = (r) => { setOpenReservation(r); setExpandedDay(null); };

  return (
    <div className={`rc-app rc-variant-${t.variant}`}>

      <div className="rc-brand">
        <span className="rc-brand-name">reservationCalendar</span>
        <span className="rc-brand-tag">— düğün fotoğrafçıları için rezervasyon takvimi</span>
      </div>

      {t.showNotes && (
        <DesignerNotes onDismiss={() => setTweak('showNotes', false)} />
      )}

      <Toolbar
        title={title}
        year={year}
        view={view}
        onView={setView}
        onPrev={() => nav(-1)}
        onNext={() => nav(1)}
        onToday={goToday}
        dark={t.dark}
        onToggleTheme={() => setTweak('dark', !t.dark)}
      />

      <Legend packages={packages} />

      {view === 'month' && (
        <MonthView
          date={currentDate}
          events={events}
          packages={packages}
          maxPerCell={t.maxPerCell}
          badge={t.badge}
          onOpenReservation={onOpenReservation}
          onMore={onDayMore}
        />
      )}
      {view === 'week' && (
        <WeekView
          date={currentDate}
          events={events}
          packages={packages}
          badge={t.badge}
          onOpenReservation={onOpenReservation}
        />
      )}
      {view === 'day' && (
        <DayView
          date={currentDate}
          events={events}
          packages={packages}
          badge={t.badge}
          onOpenReservation={onOpenReservation}
        />
      )}

      {expandedDay && (
        <DayExpandedModal
          day={expandedDay}
          events={eventsOnDay(events, expandedDay)}
          packages={packages}
          badge={t.badge}
          onClose={() => setExpandedDay(null)}
          onOpenReservation={onOpenReservation}
        />
      )}
      {openReservation && (
        <ReservationModal
          reservation={openReservation}
          pkg={packages[openReservation.packageId]}
          onClose={() => setOpenReservation(null)}
        />
      )}

      <TweaksPanel>
        <TweakSection label="Görünüm" />
        <TweakRadio
          label="Kart stili"
          value={t.variant}
          options={['stripe', 'fill']}
          onChange={(v) => setTweak('variant', v)}
        />
        <TweakRadio
          label="Paket işareti"
          value={t.badge}
          options={['letter', 'dot', 'none']}
          onChange={(v) => setTweak('badge', v)}
        />
        <TweakSlider
          label="Ayda max/gün"
          value={t.maxPerCell}
          min={1} max={6} step={1}
          onChange={(v) => setTweak('maxPerCell', v)}
        />
        <TweakSection label="Tema" />
        <TweakToggle
          label="Karanlık mod"
          value={t.dark}
          onChange={(v) => setTweak('dark', v)}
        />
        <TweakToggle
          label="Tasarımcı notları"
          value={t.showNotes}
          onChange={(v) => setTweak('showNotes', v)}
        />
      </TweaksPanel>
    </div>
  );
}

// ── Designer notes banner (toggleable) ─────────────────────────
function DesignerNotes({ onDismiss }) {
  return (
    <div className="rc-notes-banner">
      <b>Tasarımcı notu —</b> Bu interaktif bir prototip. Vanilla JS web-component olarak paketlenmek üzere tasarlandı, böylece Filament+Vite kurulumunda <code>npm i reservation-calendar</code> sonrası <code>&lt;reservation-calendar&gt;</code> elementi olarak doğrudan kullanabilirsin.
      <br/><br/>
      <b>Denemek için:</b> aylık görünümde günlere tıkla (3'ten fazla rezervasyon varsa "+N daha" çıkıyor) · herhangi bir rezervasyon kartına tıkla → detay modali · sağ alttaki <i>Tweaks</i> panelinden kart stilini (şerit/dolgu) ve paket işaretini değiştir · ay/hafta/gün geçişlerini dene.
      <div className="rc-notes-actions">
        <a className="rc-link" href="docs.html">API dokümantasyonu →</a>
        <button className="rc-link" onClick={onDismiss}>Notu gizle</button>
      </div>
    </div>
  );
}

// ── Toolbar ────────────────────────────────────────────────────
function Toolbar({ title, year, view, onView, onPrev, onNext, onToday, dark, onToggleTheme }) {
  return (
    <div className="rc-toolbar">
      <h1 className="rc-title">
        {title}
        <span className="rc-title-year">{year}</span>
      </h1>
      <div className="rc-nav">
        <button onClick={onPrev} aria-label="Önceki">{I.chevL}</button>
        <button onClick={onToday} className="rc-today">Bugün</button>
        <button onClick={onNext} aria-label="Sonraki">{I.chevR}</button>
      </div>
      <div className="rc-spacer" />
      <div className="rc-viewswitch">
        <button className={view === 'month' ? 'is-active' : ''} onClick={() => onView('month')}>Ay</button>
        <button className={view === 'week' ? 'is-active' : ''} onClick={() => onView('week')}>Hafta</button>
        <button className={view === 'day' ? 'is-active' : ''} onClick={() => onView('day')}>Gün</button>
      </div>
      <button className="rc-iconbtn" onClick={onToggleTheme} aria-label="Tema">
        {dark ? I.sun : I.moon}
      </button>
    </div>
  );
}

// ── Legend ─────────────────────────────────────────────────────
function Legend({ packages }) {
  return (
    <div className="rc-legend">
      {Object.values(packages).map((p) => (
        <span key={p.id} className="rc-legend-item">
          <span className="rc-legend-dot" style={{ '--rc-pkg-color': p.color }} />
          {p.label}
        </span>
      ))}
    </div>
  );
}

// ── Month view ─────────────────────────────────────────────────
function MonthView({ date, events, packages, maxPerCell, badge, onOpenReservation, onMore }) {
  const grid = getMonthGrid(date);
  const today = startOfDay(new Date());
  const month = date.getMonth();

  return (
    <div className="rc-month">
      <div className="rc-month-head">
        {TR_DOW_SHORT.map((d, i) => (
          <div key={d} className={i >= 5 ? 'is-weekend' : ''}>{d}</div>
        ))}
      </div>
      <div className="rc-month-body">
        {grid.map((day, i) => {
          const dayEvents = eventsOnDay(events, day);
          const isOther = day.getMonth() !== month;
          const isToday = sameDay(day, today);
          const isWeekend = i % 7 >= 5;
          const visible = dayEvents.slice(0, maxPerCell);
          const overflow = dayEvents.length - visible.length;
          return (
            <div
              key={i}
              className={[
                'rc-cell',
                isOther && 'is-other',
                isToday && 'is-today',
                isWeekend && 'is-weekend',
              ].filter(Boolean).join(' ')}
              onClick={(e) => {
                // Click on empty area of cell opens day expansion if any
                if (e.target.closest('.rc-chip, .rc-more')) return;
                if (dayEvents.length > 0) onMore(day);
              }}
            >
              <div className="rc-cell-head">
                <span className="rc-cell-num">{day.getDate()}</span>
                {dayEvents.length > 0 && !isToday && (
                  <span className="rc-cell-count">{dayEvents.length}</span>
                )}
              </div>
              {visible.map((e) => (
                <Chip key={e.id} event={e} pkg={packages[e.packageId]} badge={badge}
                      onClick={() => onOpenReservation(e)} />
              ))}
              {overflow > 0 && (
                <button className="rc-more" onClick={(ev) => { ev.stopPropagation(); onMore(day); }}>
                  + {overflow} daha
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Chip (month cell + day-expanded list item) ─────────────────
function Chip({ event, pkg, badge, onClick, withVenue }) {
  return (
    <button
      className="rc-chip"
      style={{ '--rc-pkg-color': pkg.color }}
      onClick={(e) => { e.stopPropagation(); onClick && onClick(); }}
    >
      <span className="rc-chip-time">{fmtTime(event.start)}</span>
      <span className="rc-chip-title">{event.title}</span>
      {badge === 'letter' && <span className="rc-chip-badge">{pkg.short}</span>}
      {badge === 'dot' && <span className="rc-chip-badge" style={{ background: pkg.color, color: 'transparent', width: 10, height: 10 }}>·</span>}
      {withVenue && <span className="rc-chip-venue">{event.venue}</span>}
    </button>
  );
}

// ── Week / Day shared: TimeGrid ────────────────────────────────
// Day window — outside this range the grid is hidden.
// In production the host passes these (e.g. <reservation-calendar day-start="9" day-end="21">).
const DAY_START = 9;
const DAY_END = 21;
const HOURS = Array.from({ length: DAY_END - DAY_START + 1 }, (_, i) => DAY_START + i);
const PX_PER_HOUR = 56;

function positionStyle(event, day) {
  const start = new Date(Math.max(event.start.getTime(), startOfDay(day).getTime()));
  const end   = new Date(Math.min(event.end.getTime(),   addDays(startOfDay(day), 1).getTime()));
  // Clamp to the visible day window
  const startMinAbs = start.getHours() * 60 + start.getMinutes();
  const endMinAbs   = end.getHours() * 60 + end.getMinutes() + (end.getHours() === 0 && end.getMinutes() === 0 ? 24 * 60 : 0);
  const windowStartMin = DAY_START * 60;
  const windowEndMin   = DAY_END * 60;
  const clampedStart = Math.max(startMinAbs, windowStartMin);
  const clampedEnd   = Math.min(endMinAbs, windowEndMin);
  // If the event is entirely outside the window, hide it
  if (clampedEnd <= clampedStart) return { display: 'none' };
  const top = ((clampedStart - windowStartMin) / 60) * PX_PER_HOUR;
  const lenMin = Math.max(30, clampedEnd - clampedStart);
  const height = (lenMin / 60) * PX_PER_HOUR - 2;
  return { top: `${top}px`, height: `${height}px` };
}

// Pack overlapping events into columns
function layoutDay(events) {
  const sorted = [...events].sort((a, b) => a.start - b.start || b.end - a.end);
  const columns = []; // each column = array of events
  const placed = new Map();

  for (const e of sorted) {
    let placedIn = -1;
    for (let i = 0; i < columns.length; i++) {
      const last = columns[i][columns[i].length - 1];
      if (last.end <= e.start) { columns[i].push(e); placedIn = i; break; }
    }
    if (placedIn < 0) { columns.push([e]); placedIn = columns.length - 1; }
    placed.set(e.id, placedIn);
  }
  // count overlapping columns for each event by scanning timeline
  return sorted.map((e) => {
    const overlapping = sorted.filter((x) => !(x.end <= e.start || x.start >= e.end));
    const maxCol = Math.max(...overlapping.map((x) => placed.get(x.id))) + 1;
    return { event: e, col: placed.get(e.id), cols: maxCol };
  });
}

function TimeGrid({ days, events, packages, badge, onOpenReservation }) {
  const isWeek = days.length === 7;
  const today = startOfDay(new Date());
  const bodyRef = useRef(null);
  const [nowY, setNowY] = useState(null);
  const [nowCol, setNowCol] = useState(-1);

  // Scroll to top by default — the visible window already starts at DAY_START
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [days[0]?.toDateString()]);

  // now indicator
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const col = days.findIndex((d) => sameDay(d, now));
      setNowCol(col);
      const nowMin = now.getHours() * 60 + now.getMinutes();
      const windowStartMin = DAY_START * 60;
      const windowEndMin = DAY_END * 60;
      if (col >= 0 && nowMin >= windowStartMin && nowMin <= windowEndMin) {
        setNowY(((nowMin - windowStartMin) / 60) * PX_PER_HOUR);
      } else {
        setNowY(null);
      }
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [days[0]?.toDateString()]);

  return (
    <div className="rc-timegrid">
      <div className={`rc-timegrid-head ${isWeek ? 'rc-week' : 'rc-day'}`}>
        <div></div>
        {days.map((d) => {
          const isToday = sameDay(d, today);
          return (
            <div key={d.toISOString()} className="rc-dayhd-cell">
              <div className={`rc-dayhd ${isToday ? 'is-today' : ''}`}>
                <span className="rc-dayhd-dow">{TR_DOW_SHORT[(d.getDay()+6)%7]}</span>
                <span className="rc-dayhd-num">{d.getDate()}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className={`rc-timegrid-body ${isWeek ? 'rc-week' : 'rc-day'}`} ref={bodyRef}>
        <div className="rc-hours">
          {HOURS.map((h) => (
            <div key={h} className="rc-hour-label">{String(h).padStart(2, '0')}:00</div>
          ))}
        </div>
        {days.map((day, di) => {
          const dayEvents = eventsOnDay(events, day);
          const laid = layoutDay(dayEvents);
          return (
            <div key={day.toISOString()} className="rc-daycol">
              {HOURS.map((h) => <div key={h} className="rc-hour-cell" />)}
              {nowCol === di && nowY != null && (
                <div className="rc-now" style={{ top: `${nowY}px` }} />
              )}
              {laid.map(({ event, col, cols }) => {
                const pkg = packages[event.packageId];
                const pos = positionStyle(event, day);
                const widthPct = 100 / cols;
                const leftPct = widthPct * col;
                return (
                  <div
                    key={event.id}
                    className="rc-event"
                    style={{
                      ...pos,
                      left: `calc(${leftPct}% + 3px)`,
                      width: `calc(${widthPct}% - 6px)`,
                      '--rc-pkg-color': pkg.color,
                    }}
                    onClick={() => onOpenReservation(event)}
                  >
                    <span className="rc-event-time">{fmtTime(event.start)}–{fmtTime(event.end)}</span>
                    <span className="rc-event-title">{event.title}</span>
                    <span className="rc-event-venue">{event.venue}</span>
                    {badge === 'letter' && <span className="rc-event-badge">{pkg.short}</span>}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WeekView({ date, events, packages, badge, onOpenReservation }) {
  const start = startOfWeek(date);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  return <TimeGrid days={days} events={events} packages={packages} badge={badge} onOpenReservation={onOpenReservation} />;
}
function DayView({ date, events, packages, badge, onOpenReservation }) {
  return <TimeGrid days={[startOfDay(date)]} events={events} packages={packages} badge={badge} onOpenReservation={onOpenReservation} />;
}

// ── Modals ─────────────────────────────────────────────────────
function ModalShell({ children, onClose, large }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="rc-modal-bg" onClick={onClose}>
      <div className={`rc-modal ${large ? 'rc-modal-lg' : ''}`} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

function ReservationModal({ reservation: r, pkg, onClose }) {
  const services = window.SERVICES;
  const icons = window.SERVICE_ICONS;
  const fmtTL = (n) => n.toLocaleString('tr-TR') + ' ₺';
  const remaining = Math.max(0, (r.totalPrice || 0) - (r.paidAmount || 0));
  const paidPct = r.totalPrice > 0 ? Math.round((r.paidAmount / r.totalPrice) * 100) : 0;
  const activeCount = r.services ? r.services.filter(Boolean).length : 0;

  const hasVenue = !!r.venue;
  const hasPhone = !!r.phone;
  const hasPhone2 = !!r.phone2;
  const hasGuests = !!r.guests;
  const hasPayment = (r.totalPrice ?? 0) > 0;
  const hasNotes = !!r.notes;

  return (
    <ModalShell onClose={onClose}>
      <div className="rc-modal-head" style={{ '--rc-pkg-color': pkg.color }}>
        <div className="rc-pkg-bar"></div>
        <div className="rc-modal-head-meta">
          <div className="rc-modal-eyebrow">
            <span className="rc-tag">{pkg.label}</span>
            <span>{fmtDate(r.start)}</span>
          </div>
          <div className="rc-modal-title">{r.title}</div>
          <div className="rc-modal-subtitle">{fmtTime(r.start)} – {fmtTime(r.end)}</div>
          {r.hairdresserAt && (
            <div className="rc-modal-hair">
              <span className="rc-modal-hair-icon" aria-hidden="true">
                <svg viewBox="0 0 18 18" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="4.5" cy="13" r="2.2"/><circle cx="13.5" cy="13" r="2.2"/>
                  <path d="M6.5 11.5 14 4M11.5 11.5 4 4"/>
                </svg>
              </span>
              Kuaför <span className="mono">{fmtTime(r.hairdresserAt)}</span>
            </div>
          )}
        </div>
        <button className="rc-modal-close" onClick={onClose} aria-label="Kapat">×</button>
      </div>

      {r.services && (
        <React.Fragment>
          <div className="rc-services-hd">
            <span>Hizmetler</span>
            <span className="rc-services-count">{activeCount} / {services.length}</span>
          </div>
          <div className="rc-services" role="list">
            {services.map((svc, idx) => {
              const on = !!r.services[idx];
              return (
                <div key={svc.id} className={`rc-svc ${on ? 'is-on' : ''}`} role="listitem" aria-label={svc.label}>
                  {icons[idx]}
                  <span className="rc-svc-tip">{svc.label}</span>
                </div>
              );
            })}
          </div>
        </React.Fragment>
      )}

      <div className="rc-modal-body">
        <dl className="rc-detail-grid">
          {hasVenue && (<React.Fragment><dt>Mekân</dt><dd>{r.venue}</dd></React.Fragment>)}
          {hasPhone && (
            <React.Fragment>
              <dt>Telefon</dt>
              <dd>
                <span className="mono">{r.phone}</span>
                {hasPhone2 && <React.Fragment><br/><span className="mono">{r.phone2}</span></React.Fragment>}
              </dd>
            </React.Fragment>
          )}
          {hasGuests && (
            <React.Fragment>
              <dt>Davetli</dt>
              <dd><span className="mono">{r.guests}</span> kişi</dd>
            </React.Fragment>
          )}
          {hasPayment && (
            <React.Fragment>
              <dt>Ödeme</dt>
              <dd>
                <div className="rc-payment">
                  <div className="rc-payment-row">
                    <span className="rc-payment-paid">
                      <span className="rc-amt">{fmtTL(r.paidAmount || 0)}</span> alındı
                    </span>
                    <span className="rc-payment-remain">
                      {remaining > 0
                        ? <React.Fragment><span className="rc-amt">{fmtTL(remaining)}</span> kalan</React.Fragment>
                        : <span className="rc-pill is-ok">Ödeme tamamlandı</span>}
                    </span>
                  </div>
                  <div className="rc-payment-bar">
                    <div
                      className={`rc-payment-bar-fill ${paidPct >= 100 ? 'is-full' : ''} ${paidPct <= 0 ? 'is-empty' : ''}`}
                      style={{ width: `${paidPct}%` }}
                    />
                  </div>
                </div>
              </dd>
            </React.Fragment>
          )}
        </dl>
        {hasNotes && <div className="rc-notes">{r.notes}</div>}
      </div>
    </ModalShell>
  );
}

function DayExpandedModal({ day, events, packages, badge, onClose, onOpenReservation }) {
  const services = window.SERVICES;
  const icons = window.SERVICE_ICONS;
  return (
    <ModalShell onClose={onClose} large>
      <div className="rc-modal-head">
        <div className="rc-modal-head-meta">
          <div className="rc-modal-eyebrow">
            {TR_DOW_LONG[(day.getDay()+6)%7]} · <span className="mono">{events.length}</span> rezervasyon
          </div>
          <div className="rc-modal-title">{day.getDate()} {TR_MONTHS[day.getMonth()]}</div>
          <div className="rc-modal-subtitle">{day.getFullYear()}</div>
        </div>
        <button className="rc-modal-close" onClick={onClose} aria-label="Kapat">×</button>
      </div>
      <div className="rc-modal-body">
        {events.length === 0 && <div className="rc-empty">Bu gün için rezervasyon yok.</div>}
        <div className="rc-daylist">
          {events.map((e) => {
            const pkg = packages[e.packageId];
            return (
              <button
                key={e.id}
                className="rc-dayrow"
                style={{ '--rc-pkg-color': pkg.color }}
                onClick={() => onOpenReservation(e)}
              >
                <span className="rc-dayrow-time">{fmtTime(e.start)}</span>
                <span className="rc-dayrow-badge" aria-label={pkg.label}>{pkg.short}</span>
                <span className="rc-dayrow-title">{e.title}</span>
                <span className="rc-dayrow-services" aria-label="Hizmetler">
                  {services.map((svc, idx) => (
                    <span
                      key={svc.id}
                      className={`rc-mini-svc ${e.services && e.services[idx] ? 'is-on' : ''}`}
                      title={svc.label}
                    >
                      {icons[idx]}
                    </span>
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </ModalShell>
  );
}

// ── Mount ──────────────────────────────────────────────────────
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
