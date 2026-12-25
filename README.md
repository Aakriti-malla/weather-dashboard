# Weather Dashboard

## Known limits of the times shown

I show times exactly as Open-Meteo labels them, and the dashboard displays the UTC offset the API used. Two things can make them differ from the clock on the wall:

- **Daylight saving:** the API applies one fixed offset to the whole date range. In places that change their clocks, times are one hour off for part of the year. For example, when I requested New York data in December, the API used UTC-05:00 throughout, so "00:00" in July was really 01:00.
- **Offsets that are not whole hours:** the API's readings fall on whole UTC hours. In Delhi (UTC+05:30) the reading labelled "00:00" is really from 00:30. The difference is 30 minutes in most of these places and 45 minutes in Nepal.

Daily and weekly values are grouped by these same labels. I chose to label the offset instead of converting the times, because converting would create days with 23 or 25 hours and need extra data at each end of the range.
