# Agent76 Release Notes

Agent76 adds a Sarvatobhadra Chakra (SBC) Vedha cross-check to every transiting-Moon Nakshatra interval already calculated by Agent75.

At each interval midpoint, the report asks the configured sidereal transit provider for a complete planetary snapshot and evaluates it through the existing `SARVATOBHADRA_ENGINE`. It then displays relevant Moon/Janma/transit-star Vedha, Janma Nakshatra anchor contacts, and sensitive-star contacts. Supportive, challenging, mixed, neutral, partial, and unavailable states are kept distinct.

No second SBC geometry engine or event score was introduced. The report explicitly explains that midpoint evaluation is not a continuous contact timeline, and no-contact does not prove absence of an event.

Agent76 also adds a per-window KP event bridge: the existing Placidus cusp promise and MD/AD rule are compared with the SBC snapshot for each Moon-star window. SBC evidence is reused from Agent75 rather than recalculated. Agent73, Agent74, Agent75, Agent76, Agent15–17 and Agent21–26 regression suites passed. The Agent18 Swiss daily integration test timed out in this environment. Live browser validation using a real user profile remains pending.
