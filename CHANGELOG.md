# Changelog

## Unreleased

- Transparent product logo in the README and English screenshots; the Slovak README has its own screenshots. No change to the card itself.

## 2.0.0

- Card type renamed to `custom:zapny-govee-christmas-tree-card`. The old `custom:govee-tree-card` keeps working as a deprecated alias. The file name `govee-tree-card.js` is unchanged.
- The card now appears in the **Add card** picker as "Zapny Govee Christmas Tree Card".
- Zapny design language: amber accent with navy text, theme colours for surfaces and text, light and dark theme support, MDI icons instead of emoji in controls, visible focus, 44 px touch targets, `aria-label` on icon buttons.
- Texts moved to a dictionary (English and Slovak, follows the Home Assistant language). The visual editor is translated too.
- `prefers-reduced-motion` shows a static preview and stops UI animations.
- English README as default, Slovak README linked, Zapny brand icons, load test and HACS validation workflow.
- Repository moved to `zapny-ha/zapny-govee-christmas-tree-card`.
- Configuration keys and favourites storage are unchanged.
