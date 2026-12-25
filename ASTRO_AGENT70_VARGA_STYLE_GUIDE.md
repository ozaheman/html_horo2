# Agent70: selectable Varga chart layouts

Open All 23 divisional charts. The standalone report opens this panel by default, with North Indian selected (or the saved preference). Change the Chart style select to switch between fixed-house North Indian and fixed-sign South Indian presentation. The selected style is retained while switching varga/profile and, when storage is permitted, on reload. Printing uses the selected style. The same underlying chart positions and interpretations are used in both styles.

Source changes: src/predictions/analysis/a68_report.js, src/predictions/ui/a68_report_ui.js, tools/make_agent68_preview.js, tests/ASTRO_AGENT70_VARGA_STYLE_TEST.js. All other Agent69 analysis and timing functions are retained. No prediction rules changed.

Verification: 46 real charts (23 divisions x two profiles) checked for all 12 signs, ascendant and nine planets; every ascendant tested in focused geometry unit tests; profile/division selection, navigation and style preference tested via mock DOM; North Indian SVG samples rendered for D1, D9 and D144 for both profiles. Standalone inline scripts compiled. Both prior report UI and BNN calculation fixture passed. Full live browser end-to-end verification was unavailable. Prior Agent69 regression records are retained, not re-run in full.
