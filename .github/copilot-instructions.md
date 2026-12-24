# Netatmo-style Thermostat Card

A Home Assistant dashboard card for `climate` entities with a segment display, a plus/minus panel and a mode bar, inspired by the look of the Netatmo Energy app. It is an unofficial community project, distributed through HACS as a dashboard plugin.

## Layout

- `dist/ha-netatmo-style-thermostat-card.js`: the whole card in one hand-written file. There is no build step, no bundler and no dependencies; this file is the source and what users install.
- `README.md`: the documentation, including every configuration option.

## Rules for changes

- Keep it one plain JavaScript file that runs in the browser as it is. Do not add a build step, a framework or an npm dependency.
- It must work with any `climate` entity, not only Netatmo. Read what the entity supports (`hvac_modes`, `preset_modes`, `min_temp`, `max_temp`, `target_temp_step`) and never assume a preset or mode exists.
- Taps on plus and minus update the card at once and are sent as one service call after a short delay. A change must not send one call per tap, and must not let a late state update from the entity overwrite a value the user is still changing.
- Handle a missing, `unavailable` or `unknown` entity without throwing: a card that throws breaks the whole dashboard view.
- Every text has an English and a Hungarian version in the file. Light, dark and automatic appearance must all stay readable.
- A release is a new `CARD_VERSION` in the file; pushing it to `main` publishes the release with the last commit message as its notes. The minimum Home Assistant version is in `hacs.json`.
- A new configuration option needs an entry in the visual editor and in the README.
- "Netatmo" is someone else's trademark. Do not add Netatmo logos or wording that suggests the card is official.

## When you review a pull request

- Look for real defects first: errors on unusual entities, lost or doubled service calls, values outside the entity's range, memory leaks from timers or listeners that are not removed in `disconnectedCallback`.
- Say what breaks and for whom. Skip style remarks.
