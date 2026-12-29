<p align="center"><img src="https://raw.githubusercontent.com/adkulik/ha-netatmo-style-thermostat-card/main/images/logo.png" alt="Netatmo-style Thermostat Card logo" width="128"></p>

# Netatmo-style Thermostat Card

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=adkulik&repository=ha-netatmo-style-thermostat-card&category=plugin)
[![GitHub release](https://img.shields.io/github/v/release/adkulik/ha-netatmo-style-thermostat-card)](https://github.com/adkulik/ha-netatmo-style-thermostat-card/releases)
[![License](https://img.shields.io/github/license/adkulik/ha-netatmo-style-thermostat-card)](LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-adkulik-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/adkulik)
[![GitHub Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-adkulik-EA4AAA?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/adkulik)

A Home Assistant dashboard card for `climate` entities with a blocky segment display, a "+ / −" panel and a mode bar — inspired by the look of the Netatmo Energy app.

![Preview](https://raw.githubusercontent.com/adkulik/ha-netatmo-style-thermostat-card/main/images/preview.png)

> **Unofficial.** This is a community project. It is not affiliated with, endorsed by or sponsored by Netatmo or Legrand. "Netatmo" is a trademark of its owner and is used only to describe the visual style.

## Features

- **Instant feedback** – tapping + / − updates the card at once, taps add up, and the final value is sent once after a short delay. Cloud thermostats (like Netatmo, which polls about once a minute) feel as responsive as local ones.
- **Segment display** – target temperature on the dark panel, measured temperature on the white "stem", half degrees as a small superscript.
- **Mode bar** – current preset or HVAC mode with an icon, plus round buttons for presets such as *frost guard* and *away*. Tap an active preset again to go back to the schedule.
- Works with **any `climate` entity** (Netatmo, Tado, Zigbee/Z-Wave TRVs, generic thermostat, …). Preset buttons appear only for presets the entity supports.
- Optional outside temperature and "until HH:MM" end time.
- Light, dark or automatic (theme) appearance.
- Visual editor. English and Hungarian.

## Installation

### Marketplace / HACS (recommended)

[![Open your Home Assistant instance and open this repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=adkulik&repository=ha-netatmo-style-thermostat-card&category=plugin)

1. Open **Settings → Marketplace** (HACS on Home Assistant 2026.10 and older).
2. Search for **Netatmo-style Thermostat Card** and install it.
3. Reload your browser.

### Manual

1. Download `ha-netatmo-style-thermostat-card.js` from the [latest release](https://github.com/adkulik/ha-netatmo-style-thermostat-card/releases).
2. Copy it to `/config/www/`.
3. Add it as a dashboard resource: **Settings → Dashboards → ⋮ → Resources**, URL `/local/ha-netatmo-style-thermostat-card.js`, type **JavaScript module**.

## Configuration

Add the card from the card picker (search for "Netatmo-style"), or in YAML:

```yaml
type: custom:netatmo-style-thermostat-card
entity: climate.living_room
outside_entity: sensor.outdoor_temperature        # optional
end_time_entity: sensor.living_room_setpoint_end  # optional (Netatmo: "Setpoint end time")
```

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `entity` | string | **required** | A `climate` entity. |
| `name` | string | friendly name | Title in the header. |
| `outside_entity` | string | – | Temperature sensor shown as "outside 2.4 °C" under the title. |
| `end_time_entity` | string | – | Timestamp sensor; shown as "until HH:MM" while a manual setpoint is active. |
| `presets` | list | `frost_guard`, `away` | Preset buttons in the bottom bar. Strings (`- away`) or objects (`- preset: eco` / `icon: mdi:leaf`). Only presets the entity supports are shown. |
| `step` | number | entity's `target_temp_step` or `0.5` | Change per tap. |
| `debounce` | number | `1500` | Milliseconds to wait after the last tap before sending. |
| `appearance` | `light` \| `dark` \| `auto` | `light` | `auto` follows the dark mode of your Home Assistant theme. |
| `show_header` | boolean | `true` | Show the title and outside temperature. |

### Taps

- **+ / −** – change the target temperature.
- **Number on the panel** – opens the entity's more-info dialog.
- **Mode text** – returns to the schedule if the entity has a `schedule` preset, otherwise opens more-info.
- **Preset button** – switches to that preset; tapping the active one returns to the schedule.

## Notes

- Dual setpoint (`heat_cool` with low/high targets) is not supported yet.
- The send delay only affects the dashboard. Home Assistant shows the new value once the integration reports it.

## Support

This card is free and will stay free. If you find it useful, you can support further development:

<a href="https://buymeacoffee.com/adkulik"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
<a href="https://github.com/sponsors/adkulik"><img src="https://raw.githubusercontent.com/adkulik/ha-netatmo-style-thermostat-card/main/images/github-sponsors-button.png" alt="Sponsor on GitHub" height="50"></a>

## License

MIT
