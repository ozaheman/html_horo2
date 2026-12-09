# Celebrity Search and Place Coordinate Update

## Implemented
- Added `window.loadCelebObject(c, group)` to apply selected celebrity records to the birth-details form.
- Added `window.applyPartnerCeleb(c)` to apply selected celebrity records to chart-matching partner fields.
- Only fields supplied by the selected record are replaced; missing values do not erase manual entries.
- Approximate birth-time and approximate/missing birthplace-coordinate flags are surfaced for review.
- Place lookup now returns up to five OpenStreetMap Nominatim matches; the user must select the correct place before coordinates are applied.
- Added optional browser device GPS to fill latitude/longitude. It is explicitly distinguished from historical birthplace coordinates.

## Important limitations
- Nominatim coordinates identify the selected place, not necessarily the exact historical birth location.
- Device GPS is the current device location and must not be mistaken for birthplace.
- The user must verify historical UTC offset/timezone independently; this change does not infer historical timezone rules.
- External place lookup requires an internet connection. Browser GPS requires permission and a secure context (HTTPS or localhost).

## Validation
- `node --check assets/js/main.js`: passed.
- `node --check src/data/celebrity_search.js`: passed.
- `node tests_celebrity_place_selection.js`: passed.
