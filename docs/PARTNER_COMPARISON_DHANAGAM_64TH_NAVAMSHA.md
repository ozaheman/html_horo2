# Partner Comparison: Dhanagam Yoga and 64th Navamsha Mini-chart Layers

## Added behavior

The Partner Comparison panel now provides two independently selectable mini-chart analysis layers:

- **Money Gain Trail — Jupiter Dhanagam Yoga:** computes Dhanagam significator/trikona sets from each person's own D1 natal planets and Lagna, then evaluates that person's Jupiter transit for the selected comparison date. A `DG` marker is drawn in the transit house containing Jupiter when a gain-sign match is active. The existing Dhanagam engine's own `Dhanesh`, `Labhesh`, and exploratory `Lagnesh` basis labels are retained in the summary.
- **64th Navamsha transit hits:** calculates the 64th Navamsha sensitive longitudes as 210° from each person's natal Lagna, Moon, and other classical natal planets, then checks each transit planet against those points with a half-Navamsha orb (1°40′). A `64` marker is drawn in the transit house where a hit occurs.

## Partner-specific behavior

- Both people are calculated independently from their own natal D1 chart and transit data.
- When **Overlay partner on Mini Charts** is enabled, both sets of markers are drawn in the three existing mini charts: Transit, Lagna Tulya, and Moon Tulya.
- When the partner overlay is disabled, the mini charts show the current native's analysis only.
- The summary below the controls identifies active Dhanagam matches and 64th Navamsha transit hits separately for each visible native.
- Either analysis layer can be switched off without disabling the other.

## Calculation conventions and limits

- Dhanagam calculations call the project's existing `GURU_TRIKONA_DHANAGAM.computeDhanagamSets()` and `evaluateMoment()` methods; no new alternate yoga definition is introduced.
- 64th Navamsha checks use the same 210° offset and half-one-Navamsha orb convention documented in the existing Kaal Purush / 64th Navamsha code.
- A marker indicates an astrological transit condition under the project's chosen convention. It is not a prediction or guarantee of financial outcome or adverse events.
- Mini-chart marker labels: `DG` = Jupiter Dhanagam gain-sign match; `64` = a transit planet is within the 64th Navamsha orb of at least one natal reference point.
