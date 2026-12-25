# Weather Dashboard

A dashboard for exploring historical hourly weather from the [Open-Meteo Historical Weather API](https://open-meteo.com/en/docs/historical-weather-api). You can search for a place, pick a date range, and see temperature, humidity, wind speed and precipitation as charts, summary cards and a table, by hour, day or week.

Built with React, TypeScript, Vite and Apache ECharts.

## Live Demo

https://weather-history-dashboard.vercel.app/

## Install and run

You need Node.js 22.12 or newer, 24 LTS recommended, and an internet connection. There is no API key.

```bash
git clone https://github.com/Aakriti-malla/weather-dashboard.git
cd weather-dashboard
npm install
npm run dev
```

Open the address that Vite prints, usually http://localhost:5173.

| Command | What it does |
|---|---|
| `npm test` | Runs the unit tests |
| `npm run build` | Type-checks, then builds into `dist` |
| `npm run preview` | Serves the build; run `npm run build` first |

The build prints a warning about a chunk over 500 kB. That is ECharts, which is loaded separately and only when there is data to draw.

## Component structure

```
App                    selected location, dates, resolution and metrics
├── LocationSearch     city search with suggestions
├── DateRange          date inputs and validation message
├── ChartControls      resolution and metric toggles
└── WeatherResults     aggregates the data and lays out the results
    ├── SummaryCards   latest, min, average and max for each metric
    ├── WeatherCharts  lazy-loaded, one MetricChart per metric
    │   └── MetricChart    the only component that talks to ECharts
    └── DataTable      sorting, with Pagination below it
```

`StatusMessage` is shared by every loading, empty and error state. `ErrorBoundary` shows an error if the chart code fails to load.

The rest of `src`:

- `api.ts` builds URLs, fetches, checks responses and holds the caches.
- `hooks/useFetch.ts` handles debounce, cancelling, loading, errors and retry.
- `metrics.ts` describes the four metrics. The controls, cards, charts and table all read from it.
- `utils/` holds plain functions: aggregation, summary, sorting, dates, formatting, cache and chart settings.

## Data flow and state

1. `App` keeps the selections in `useState`. I did not need a state library, because there is one page and the state is passed down only a few levels.
2. The dates are validated on every render. If they are invalid, no request is sent.
3. Valid selections become a URL, which is also the cache key. `useFetch` returns cached data, or waits 400 ms after the last change and fetches. The first load and Retry skip the wait.
4. If the selection changes during a request, the request is aborted and its result ignored.
5. Every request asks for all four metrics, so showing or hiding one never needs the network.
6. The summary cards use the raw hourly data. The charts and table use the hourly, daily or weekly version.

Precipitation is added up for each day or week, and the other metrics are averaged. Weeks start on Monday, so the first and last week can be partial. Missing values are ignored, and a period with no readings stays empty, not zero.

Dates stop five days before today. The API returns newer hours too, but some of them are forecasts. One request can cover up to 10 years.

## Performance choices and trade-offs

| Choice | Benefit | Trade-off |
|---|---|---|
| Canvas charts with LTTB sampling | No DOM element per data point | Zoomed out, small details can be hidden; zooming in shows them |
| Data kept as arrays, as the API sends it | No object per row | Code works with row numbers, which is less obvious |
| Table shows 50 rows per page | Small DOM, and sorting still covers all rows | No continuous scrolling |
| Last 10 weather responses cached in memory | Going back to a selection needs no request | Lost on page reload |
| ECharts loaded separately (183 kB gzipped) | Smaller first download (74 kB gzipped) | The charts appear slightly later the first time |
| `useMemo` for aggregation, summaries, chart times and sorting | Toggling a metric or changing page does not repeat them | A little more code |

I measured the production build with hourly data for New Delhi from 2020 to 2025: 52,608 rows. These are median times from headless Chrome on my laptop. The slow CPU is simulated with Chrome's 4x slowdown, not a real device.

| | Normal CPU (5 runs) | Simulated slow CPU (3 runs) |
|---|---|---|
| Parsed response to everything on screen | 85 ms | 719 ms |
| Longest pause while loading | 63 ms | 549 ms |
| Daily to hourly | 72 ms | 610 ms |
| Sort the whole table | 23 ms | 112 ms |
| Typical frame while zooming and panning | 17 ms | 17 ms |
| Slowest frame while zooming and panning | 34 ms | 300 ms |

The page had 465 DOM elements with all 52,608 rows loaded.

I did not add a web worker. On the simulated slow CPU, my own calculations took about 94 ms of the 719 ms, so a worker would not remove most of the pause.

## Why there is no backend

Open-Meteo is public, needs no key and can be called from the browser, so a backend would only add something to run and deploy. I would add one when there is a need for:

- **A shared cache:** past weather rarely changes, so one stored response could serve every user.
- **Rate limits:** many users could hit Open-Meteo's limits, and a server could queue and combine requests.
- **Server-side aggregation:** for longer ranges, the server could send daily or weekly values instead of every hour.

I would start with a small Node service with one endpoint that takes location, dates and resolution, checks a cache such as Redis, calls Open-Meteo if needed, and returns the same arrays. In the frontend, `api.ts` would call this service, and the resolution would become part of the request.

## Known limits of the times shown

I show times exactly as Open-Meteo labels them, and the dashboard displays the UTC offset the API used. Two things can make them differ from the clock on the wall:

- **Daylight saving:** the API applies one fixed offset to the whole date range. In places that change their clocks, times are one hour off for part of the year. For example, when I requested New York data in December, the API used UTC-05:00 throughout, so "00:00" in July was really 01:00.
- **Offsets that are not whole hours:** the API's readings fall on whole UTC hours. In Delhi (UTC+05:30) the reading labelled "00:00" is really from 00:30. The difference is 30 minutes in most of these places and 45 minutes in Nepal.

Daily and weekly values are grouped by these same labels. I chose to label the offset instead of converting the times, because converting would create days with 23 or 25 hours and need extra data at each end of the range.

## Tablet testing

Pinch to zoom, dragging to pan and scrolling the page over a chart all work on an iPad. I also tested them with simulated touch in headless Chrome, at 768 and 1024 px wide.

## What remains

- **The pause on slow devices.** Loading six years of hourly data froze the page for about 550 ms on the simulated slow CPU. I would draw the charts one at a time, starting with those on screen, so the page can respond in between.
- **Swiping on the zoom slider.** A vertical swipe that starts on the slider under a chart does not scroll the page. I would hide the sliders on touch screens, where pinch already zooms.
- **Automated UI tests.** The unit tests cover aggregation, summaries, sorting, dates and formatting. I would add browser tests for the main flows.
