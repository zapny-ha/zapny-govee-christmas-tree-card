<p align="center">
  <img src="docs/logo.png" width="128" alt="Zapny Govee Christmas Tree Card">
</p>

<h1 align="center">Zapny Govee Christmas Tree Card</h1>

<p align="center">
  <b>English</b> · <a href="README.sk.md">Slovensky</a> · <a href="https://zapny.eu">zapny.eu</a>
</p>

<p align="center">
  <a href="https://www.home-assistant.io/integrations/marketplace/"><img src="https://img.shields.io/badge/Marketplace-Custom-orange.svg" alt="Marketplace: custom repository"></a>
  <img src="https://img.shields.io/github/v/release/zapny-ha/zapny-govee-christmas-tree-card" alt="Release">
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/light-desktop.png">
    <img src="docs/screenshots/dark-desktop.png" width="720" alt="Zapny Govee Christmas Tree Card">
  </picture>
</p>

---

**Zapny Govee Christmas Tree Card** is a Lovelace card that controls the lighting effects of a Govee Christmas tree or string light. It uses the `light` entity from the **govee2mqtt** integration (effects are Govee scenes) and adds a live tree preview, colour swatches, brightness, big favourite-effect buttons and a visual editor. Part of the [Zapny](https://zapny.eu) family: small, dependable add-ons for Home Assistant.

> [!WARNING]
> Early version. The card needs the **govee2mqtt** integration. The preview is an estimate; the real colours and motion come from Govee.

## Install from the Marketplace

1. Go to **Settings → Marketplace**, select **Add from link** and enter `https://github.com/zapny-ha/zapny-govee-christmas-tree-card`.
2. Install **Zapny Govee Christmas Tree Card** and hard-refresh the browser (Ctrl+F5).
3. The Marketplace adds the resource automatically. If not, go to **Settings → Dashboards → ⋮ → Resources** and add `/local/community/zapny-govee-christmas-tree-card/govee-tree-card.js` as a **JavaScript module**.
4. Edit a dashboard → **Add card** → **Zapny Govee Christmas Tree Card**, or use `type: custom:zapny-govee-christmas-tree-card`.

On Home Assistant 2026.10 or older, add the same link in HACS under **Custom repositories**, type **Dashboard**.

Manual install: copy `govee-tree-card.js` to `/config/www/` and add `/local/govee-tree-card.js` as a JavaScript module.

If the card is missing in the picker, open the browser console (F12) and look for `ZAPNY-GOVEE-CHRISTMAS-TREE-CARD v2.0.0`. If it is not there, the resource is not loaded or is cached.

Requires a recent Home Assistant with the Lovelace dashboards.

## Upgrading from `govee-tree-card` (before v2.0.0)

The card type changed from `custom:govee-tree-card` to `custom:zapny-govee-christmas-tree-card`.

- **Nothing breaks.** Existing dashboards that use `type: custom:govee-tree-card` keep working. The old type is kept as an alias and logs a deprecation warning in the browser console. It is not listed in the card picker.
- **To migrate**, change the type in each dashboard (raw configuration editor): `type: custom:govee-tree-card` → `type: custom:zapny-govee-christmas-tree-card`. All other options are unchanged, and favourites stored in the browser or in your `input_text` helper are kept.
- **Repository moved.** In the Marketplace, remove the old custom repository (`stanogustafik/govee-christmas-tree---lovelace-custom-card`) and add `https://github.com/zapny-ha/zapny-govee-christmas-tree-card`. The file name `govee-tree-card.js` is unchanged.

## Configuration

```yaml
type: custom:zapny-govee-christmas-tree-card
entity: light.christmas_tree_lights
segment_prefix: light.christmas_tree_lights_segment_   # ..._segment_001 .. _010
segment_count: 10
layout: auto                      # auto | horizontal | vertical
speed_entity: number.my_speed     # optional
favorites_entity: input_text.tree_favorites   # optional
allow_edit: true
effects: [Christmas Eve, Twinkle] # optional: limit the effect list
favorites:
  - effect: Christmas Eve
    icon: "🎅"
    name: Christmas
  - Twinkle
```

| Option | Default | Description |
|---|---|---|
| `entity` | required | Main govee2mqtt light. Its `effect_list` attribute provides the effects. |
| `name` | translated title | Card title. |
| `segment_prefix` | `light.christmas_tree_lights_segment_` | Prefix of segment entities; `001`… is appended. |
| `segment_count` | `10` | Number of segments; `0` disables them. |
| `layout` | `auto` | `horizontal` = 16:9 tile, `vertical`, or `auto` (switches at ~600 px). |
| `effects` | all | Limit the displayed effects. Do not set it to an empty list. |
| `favorites` | built-in set | Favourite buttons: an effect name or `{effect, icon, name}`. |
| `favorites_entity` | none | `input_text` helper that stores favourites edited in the card, shared across devices. |
| `allow_edit` | `true` | Shows the pencil button for editing favourites. |
| `speed_entity` | none | Optional `number` entity written via `number.set_value`. |

The card language follows your Home Assistant language (English and Slovak).

### Editing favourites

Press the pencil, then **+** or an existing button. Type part of an effect name (case and accents ignored), pick it from the list, then optionally set an emoji and a label. Favourites are stored in `favorites_entity` if set, otherwise in the browser's local storage. Create the helper under **Settings → Devices & services → Helpers → Text** with **maximum length 255**.

### Limitations

- The Govee API does not expose the speed of built-in effects, so the speed slider only changes the preview unless you set `speed_entity`.
- Segment entities can be `unknown` or `unavailable` until govee2mqtt reports them.
- If the effect list is empty, check in **Developer tools → States** that `entity` has an `effect_list` attribute and remove any `effects: []` from the card.

## Support

- Bugs and ideas: [Issues](https://github.com/zapny-ha/zapny-govee-christmas-tree-card/issues)
- Please include your Home Assistant version, the card version and the browser console output.
- Docs and news: [zapny.eu](https://zapny.eu)

## License

MIT

---
<sub>Zapny is an independent project and is not affiliated with Home Assistant, Nabu Casa, Govee or Govee2MQTT. / Zapny je nezávislý projekt, nie je spojený s Home Assistant, Nabu Casa ani s výrobcom Govee.</sub>
