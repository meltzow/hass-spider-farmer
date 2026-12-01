# Observed Spider Farmer protocol

These are unofficial OpenAPI and AsyncAPI documents from the sanitized
2026-11-16 developer handoff. The YAML copies have trailing whitespace removed;
their parsed content still matches the original JSON. They describe observed app traffic, not a vendor
contract or an executable client. They contain no personal device IDs, account
data, tokens, outlet names or raw captures.

- `spider-farmer.openapi.yaml` / `.json`: decoded REST payload shapes. The
  actual v2 transport uses AES-128-CBC/PKCS7 and Base64, so plaintext calls
  generated from this description will not work.
- `spider-farmer.wire.openapi.json`: encrypted REST transport representation.
- `spider-farmer.asyncapi.yaml` / `.json`: observed MQTT request/reply shapes,
  including `getConfigFile.plan`. MQTT `DOWN` means client to controller; `UP`
  carries replies or pushes. Shared topics do not prove which client sent a
  command.

The REST template endpoints `psd/getPlantSysTemList/v2` and
`userPlanting/getTemplateList/v2` are documented, but the integration does not
yet retrieve/apply templates. The controller's `getConfigFile.plan` can be read;
its stage dates, targets and light blocks need further validation before writes.
`setConfigField` sends a full subconfiguration and can overwrite newer settings
when replayed from stale state. See [the plant-plan design](../docs/plant-plan.md).

Source bundle in the local workspace:
`spider-farmer-handoff/spider-farmer-developer-bundle-2026-11-16/`.
This directory is the maintained repository copy.
