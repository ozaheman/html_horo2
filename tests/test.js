// Standalone Swiss Ephemeris smoke test using the exact WASM wrapper shipped
// by this application (no separately installed npm package required).
async function test() {
  const { default: SwissEph } = await import('../src/core/swisseph.js');
  const swe = new SwissEph();
  await swe.initSwissEph();
  // Date: 1981-09-18 01:20 IST (+5:30) = 1981-09-17 19:50 UT.
  const jday = swe.julday(1981, 9, 17, 19 + 50 / 60);
  const bodies = [
    ['Sun', swe.SE_SUN], ['Moon', swe.SE_MOON], ['Mercury', swe.SE_MERCURY],
    ['Venus', swe.SE_VENUS], ['Mars', swe.SE_MARS], ['Jupiter', swe.SE_JUPITER],
    ['Saturn', swe.SE_SATURN], ['Rahu (mean node)', swe.SE_MEAN_NODE]
  ];
  const rows = bodies.map(([name, id]) => ({ name, longitude: swe.calc_ut(jday, id, swe.SEFLG_SWIEPH)[0] }));
  if (!rows.every(row => Number.isFinite(row.longitude))) throw new Error('Swiss Ephemeris returned a non-finite longitude');
  console.log('Swiss Ephemeris WASM smoke test: PASS');
  console.log(`Julian Day UT: ${jday.toFixed(8)}`);
  for (const row of rows) console.log(`${row.name}: ${row.longitude.toFixed(6)}° tropical`);
}
test().catch(error => { console.error(error); process.exitCode = 1; });
