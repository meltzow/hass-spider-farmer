# Optional dashboard prototype

This is a local Home Assistant Lovelace card, not a released HACS frontend or a
replacement for the integration's device page. It uses live HA states and native
HA cards for controls. Labels follow `hass.language` (the viewer's profile), so
English and German users can see different labels without renaming entities.
Outlet aliases are user text and are preserved verbatim.

## Lab installation

Copy `dashboard-model.mjs` and `spider-farmer-dashboard.mjs` into the lab's
`/config/www/spider-farmer-ui/`. Register
`/local/spider-farmer-ui/spider-farmer-dashboard.mjs?v=1` as a JavaScript module
resource in the dashboard settings. Change the version query when replacing
cached files, then reload the browser. No HA Python restart is required.

Add a manual dashboard with a panel view and this card, substituting your own
registry entity IDs and device ID. Keep the actual mapping in private lab config,
not Git. Optional sensor/fan/outlet keys may be omitted.

```yaml
type: custom:spider-farmer-dashboard
device_id: YOUR_DEVICE_REGISTRY_ID
entities:
  light: light.YOUR_LIGHT
  light_mode: select.YOUR_LIGHT_MODE
  light_on_time: time.YOUR_START
  light_off_time: time.YOUR_END
  light_schedule_brightness: number.YOUR_BRIGHTNESS
  temperature: sensor.YOUR_AIR_TEMPERATURE
  humidity: sensor.YOUR_HUMIDITY
  vpd: sensor.YOUR_VPD
  soil_temperature: sensor.YOUR_SOIL_TEMPERATURE
  soil_moisture: sensor.YOUR_SOIL_MOISTURE
  soil_ec: sensor.YOUR_SOIL_EC
  ppfd: sensor.YOUR_PPFD
  co2: sensor.YOUR_CO2
  blower: fan.YOUR_EXHAUST
  fan: fan.YOUR_CIRCULATION
  online: binary_sensor.YOUR_CONTROLLER_ONLINE
  outlet_o1: switch.YOUR_OUTLET_1
  outlet_name_o1: text.YOUR_OUTLET_NAME_1
  # Repeat outlet_o2 / outlet_name_o2 through o5 if present.
```

The lab's cloud integration controls the real controller. Opening the daily-window
dialog is local; **Save and activate** calls the existing real schedule action.
Selecting a profile never calls a service. No controller action was issued while
checking this prototype. Real schedule-write acceptance is still pending.

## Profile concept and limits

A loaded profile compares each current reading against a reference band. Text
distinguishes below/above from inside and the lower/upper end of the band. Colour
is supplementary. Missing readings, incompatible units and absent targets are
never marked healthy. Sensor cards open HA's normal more-info/history dialog.

The tomato daytime example uses 21–27°C and 60–85% RH from
[De Ruiter / Bayer's protected-culture tomato reference](https://www.vegetables.bayer.com/content/dam/deruiterseeds/global/print-collateral/9068_DR_S4_TemperatureHumidityAndWaterInPCTomatoes.pdf).
These are broad examples, not universal optimums: variety, stage, light and medium
matter, and humidity risks are not assessed by this simple band. The Cannabis
entry contains no growing recommendations or targets. Soil values need substrate
and sensor calibration; water consumption is not measured. Dimming percentage
does not substitute for PPFD.

The selection is temporary browser-card state. A later profile manager could add
named profiles, phase-specific references, units, source/date and persisted
assignments per greenhouse. Profile comparison and physical automation should
remain separate actions.

## Verification

Run `./do ui-tests` (Node.js 22+) or `./do tests` (UI plus Python). Model tests cover
both dictionaries, numeric comparison boundaries, unavailable/mismatched values
and time-window validation. Browser acceptance checks English/German labels,
native controls and the dialog; it does not operate devices. Python coverage
reports exclude this frontend. Browser APIs follow the
[HA custom-card documentation](https://contributors.home-assistant.io/frontend/custom-ui/card/).
