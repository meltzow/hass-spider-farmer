# Changelog

This file records changes in the `meltzow/hass-spider-farmer` fork relative to
upstream 0.1.0. Entries under Unreleased are development changes, not a published
HACS/Marketplace release. The integration version remains 0.1.0 until a release
is prepared.

## Unreleased

### Added

- Cloud outlet names for SF-GGS-PS5 outlets 1–5: read the names from the app,
  edit them through configuration text entities, and refresh explicitly.
  Writes update one outlet only and require a fresh readback. Cached names
  survive restarts; local entity-name overrides and entity IDs are preserved.
- An isolated Docker Home Assistant lab and `./do` commands for setup, starting,
  restarting, stopping, logs, tests, lint and coverage.
- A bounded, read-only `./do debug` MQTT probe that prints selected actuator
  numbers without account identifiers, outlet aliases or raw messages.
- Line and branch coverage reports, including an HTML report. Default pytest
  discovery now includes both protocol and Home Assistant tests.
- Explicit English/German labels for air temperature, relative humidity, CO₂
  and Wi-Fi signal strength. Generated names follow HA's system language;
  explicit user name overrides remain intact.

### Fixed

- Automatic-mode fan reports with `level` but no `on` no longer produce an
  unknown state when the speed is known. Zero means off, a positive speed
  means on, and an explicit `on` field takes precedence.
- The outlet-name REST request includes the PS5's verified numeric device type.
- Rejected alias REST sessions preserve cached names and do not interrupt the
  independent MQTT connection. Diagnostics redact cloud aliases.

### Validation and limitations

- 71 automated tests passed on 2026-12-01: 92.1% statement coverage and 70.7%
  branch coverage for integration code. Test framework: HA 2026.10.4.
- Alias rename/readback/restore was accepted against a real PS5 in the isolated
  HA 2026.11.1 lab on 2026-11-16. The fan-state correction was checked against
  real level-only reports in the lab on 2026-12-01. These observations do not
  establish physical actuator acceptance for every control.
- PPFD mode selection exists, but a full editor for PPFD targets/periods,
  multi-period light plans and planting stages is not implemented.
- The prepared CI coverage-workflow change is not yet published: updating
  GitHub workflow files needs credentials with the `workflow` permission.

## 0.1.0 — upstream baseline

The upstream integration provides cloud MQTT sensor updates, manual outlet/fan/
light controls, light mode selection and existing time-window controls,
diagnostics and one-time cloud history import. Those features are not new work
of this fork.

For subsequent changes, add a short user-visible entry under Unreleased in the
same commit as the change. Record what works and any relevant limitations;
avoid presenting proposals as implemented features.
