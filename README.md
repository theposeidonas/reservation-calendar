# reservationCalendar

A framework-agnostic reservation calendar built for wedding photographers. Month / week / day views, package color indicators, a fixed service grid, and payment tracking.

[![npm version](https://img.shields.io/npm/v/@theposeidonas%2freservation-calendar.svg)](https://npmjs.com/package/@theposeidonas/reservation-calendar)
[![license](https://img.shields.io/npm/l/reservation-calendar.svg)](https://github.com/your-username/reservation-calendar/blob/main/LICENSE)

> Designed as a Web Component so it drops cleanly into any stack — Vite, Filament + Livewire, Laravel Blade, plain HTML, React, Vue, Svelte.

---

## Features

- **Three views** — month grid, week timegrid, day timegrid
- **Visual package indicators** — color stripe (or fill) **plus** a letter badge, so colorblind users still see the distinction
- **Fixed 12-service grid** — users learn the icon positions over time (icon #5 is always "Outdoor Shoot")
- **Smart month overflow** — max N reservations per cell, the rest collapse into a `+N more` modal
- **Hairdresser time** — separate timestamp shown in the reservation detail modal
- **Payment tracking** — paid amount + remaining amount with a progress bar
- **Light + dark theme** out of the box, fully overridable via CSS custom properties
- **Heroicons by default** — same icon library Filament ships with; override per-service with custom SVG
- **No dependencies, ~12 KB gzipped**

---

## Installation

```bash
npm install @theposeidonas/reservation-calendar
```

```bash
yarn add @theposeidonas/reservation-calendar
```

```bash
pnpm add @theposeidonas/reservation-calendar
```

---

## Quick start

```js
import '@theposeidonas/reservation-calendar';
import '@theposeidonas/reservation-calendar/style.css';
```

```html
<reservation-calendar
  id="my-calendar"
  view="month"
  theme="auto"
  day-start="9"
  day-end="21"
></reservation-calendar>
```

```js
const cal = document.getElementById('my-calendar');

cal.packages = {
  gold:       { label: 'Gold',       color: '#d4a557', short: 'G' },
  platinum:   { label: 'Platinum',   color: '#3a3a44', short: 'P' },
  engagement: { label: 'Engagement', color: '#c97296', short: 'E' },
};

cal.services = [
  { id: 'wedding',  label: 'Wedding' },
  { id: 'engage',   label: 'Engagement' },
  { id: 'savedate', label: 'Save the Date' },
  { id: 'after',    label: 'After Wedding' },
  { id: 'outdoor',  label: 'Outdoor Shoot' },
  { id: 'video',    label: 'Video' },
  { id: 'drone',    label: 'Drone' },
  { id: 'clip',     label: 'Clip' },
  { id: 'album',    label: 'Album' },
  { id: 'studio',   label: 'Studio' },
  { id: 'booth',    label: 'Photo Booth' },
  { id: 'express',  label: 'Express Delivery' },
];

cal.reservations = [
  {
    id: 'r1',
    title: 'Burcu & Baran',
    start: new Date('2026-05-15T14:00'),
    end:   new Date('2026-05-15T18:00'),
    packageId: 'gold',
    hairdresserAt: new Date('2026-05-15T10:00'),
    venue: 'Conrad Bosphorus',
    phone: '+90 555 555 55 55',
    services: [true, false, true, false, true, true, false, false, true, true, false, false],
    totalPrice: 20000,
    paidAmount: 8000,
    notes: 'Preparation starts 2 hours before the ceremony.',
  },
];

cal.addEventListener('reservation-click', (e) => {
  console.log('Clicked:', e.detail.reservation);
});
```

---

## Data shape

Minimum required fields per reservation:

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Unique identifier |
| `title` | `string` | Short label, e.g. `"Burcu & Baran"` |
| `start` | `Date` | Start datetime |
| `end` | `Date` | End datetime |
| `packageId` | `string` | Key into your `packages` map |

Optional fields: `services` (boolean[12]), `hairdresserAt`, `venue`, `phone`, `phone2`, `guests`, `totalPrice`, `paidAmount`, `notes`, `meta`.

See the [full API documentation](./docs.html) for every field, attribute, event, and theming token.

---

## Attributes

| Attribute | Values | Default |
|---|---|---|
| `view` | `month` / `week` / `day` | `month` |
| `theme` | `light` / `dark` / `auto` | `auto` |
| `variant` | `stripe` / `fill` | `stripe` |
| `badge` | `letter` / `dot` / `none` | `letter` |
| `day-start` | `0`–`23` | `9` |
| `day-end` | `1`–`24` | `21` |
| `max-per-cell` | `1`–`6` | `3` |
| `locale` | BCP-47 string | `en-US` |
| `currency` | ISO 4217 | `USD` |
| `first-day` | `0`–`6` | `1` (Mon) |

---

## Events

All events are `CustomEvent`; payload sits on `e.detail`.

| Event | Payload |
|---|---|
| `reservation-click` | `{ reservation }` |
| `day-click` | `{ date, reservations }` |
| `view-change` | `{ view, previousView }` |
| `date-change` | `{ date, view }` |
| `theme-change` | `{ theme }` |

---

## Filament + Livewire

Drop it into a Filament widget — feed reservations from your model, forward clicks back to Livewire:

```php
// app/Filament/Widgets/ReservationCalendarWidget.php
class ReservationCalendarWidget extends Widget
{
    protected string $view = 'filament.widgets.reservation-calendar';
    protected int|string|array $columnSpan = 'full';

    public function getReservations(): array
    {
        return Reservation::query()
            ->where('tenant_id', Filament::getTenant()->id)
            ->with(['package', 'services'])
            ->get()
            ->map(fn ($r) => [
                'id'            => $r->id,
                'title'         => $r->couple_name,
                'start'         => $r->start_at->toIso8601String(),
                'end'           => $r->end_at->toIso8601String(),
                'packageId'     => $r->package->slug,
                'hairdresserAt' => $r->hairdresser_at?->toIso8601String(),
                'venue'         => $r->venue,
                'phone'         => $r->bride_phone,
                'phone2'        => $r->groom_phone,
                'services'      => $r->getServiceFlags(),
                'totalPrice'    => $r->total_price,
                'paidAmount'    => $r->paid_amount,
                'notes'         => $r->notes,
            ])
            ->all();
    }
}
```

```blade
{{-- resources/views/filament/widgets/reservation-calendar.blade.php --}}
<x-filament-widgets::widget>
    <div x-data="{
        init() {
            const cal = $refs.cal;
            cal.reservations = @js($this->getReservations());
            cal.packages     = @js(config('reservation-calendar.packages'));
            cal.services     = @js(config('reservation-calendar.services'));

            cal.addEventListener('reservation-click', (e) => {
                $wire.dispatch('openReservation', { id: e.detail.reservation.id });
            });
        }
    }">
        <reservation-calendar
            x-ref="cal"
            view="month"
            theme="auto"
            day-start="9"
            day-end="21">
        </reservation-calendar>
    </div>
</x-filament-widgets::widget>
```

Register the bundle through Filament's asset system:

```php
// AppServiceProvider.php
use Filament\Support\Facades\FilamentAsset;
use Filament\Support\Assets\Js;

public function boot(): void
{
    FilamentAsset::register([
        Js::make('reservation-calendar', Vite::asset('resources/js/app.js')),
    ]);
}
```

---

## Theming

Every color and metric is a CSS custom property. Override on `:root` or scoped to the element:

```css
reservation-calendar {
  --rc-bg: #fdfbf6;
  --rc-surface: #ffffff;
  --rc-text: #1f1c18;
  --rc-font: 'Manrope', system-ui, sans-serif;
  --rc-radius-lg: 18px;
}
```

See [full theming reference](./docs.html#theming) for the complete token list.

---

## Service icons

Defaults to [Heroicons](https://heroicons.com) outline (same library Filament uses). Override per-service:

```js
cal.services = [
  { id: 'wedding', label: 'Wedding' },                            // → heart (default)
  { id: 'custom',  label: 'Custom', icon: '<svg>...</svg>' },     // → your SVG
];
```

From Filament/PHP:

```php
use function BladeUI\Icons\svg;

$services = [
    ['id' => 'wedding', 'label' => 'Wedding', 'icon' => svg('heroicon-o-heart')->toHtml()],
    ['id' => 'video',   'label' => 'Video',   'icon' => svg('heroicon-o-video-camera')->toHtml()],
    // ...
];
```

---

## Browser support

Modern evergreen browsers — last 2 versions of Chrome, Firefox, Safari, and Edge. Uses standard Web Components, CSS Grid, and `color-mix()`.

---

## Development

```bash
# Install
npm install

# Run the demo locally
npm run dev

# Build the library
npm run build

# Publish to npm
npm run release
```

---

## License

MIT © Baran Arda

---

## Links

- [Full API documentation](./docs.html)
- [Live demo](./index.html)
- [Issues](https://github.com/your-username/reservation-calendar/issues)
