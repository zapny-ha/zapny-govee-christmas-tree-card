<p align="center">
  <img src="docs/logo.png" width="128" alt="Zapny Govee Christmas Tree Card">
</p>

<h1 align="center">Zapny Govee Christmas Tree Card</h1>

<p align="center">
  <a href="README.md">English</a> · <b>Slovensky</b> · <a href="https://zapny.eu">zapny.eu</a>
</p>

<p align="center">
  <a href="https://www.home-assistant.io/integrations/marketplace/"><img src="https://img.shields.io/badge/Marketplace-Custom-orange.svg" alt="Marketplace: custom repository"></a>
  <img src="https://img.shields.io/github/v/release/zapny-ha/zapny-govee-christmas-tree-card" alt="Release">
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/sk/light-desktop.png">
    <img src="docs/screenshots/sk/dark-desktop.png" width="720" alt="Zapny Govee Christmas Tree Card">
  </picture>
</p>

---

**Zapny Govee Christmas Tree Card** je Lovelace karta na ovládanie svetelných efektov vianočného stromčeka alebo svetelnej reťaze Govee. Používa entitu `light` z integrácie **govee2mqtt** (efekty sú Govee scény) a pridáva živý náhľad stromčeka, výber farieb, jas, veľké tlačidlá obľúbených efektov a vizuálny editor. Súčasť rodiny [Zapny](https://zapny.eu): malé, spoľahlivé doplnky pre Home Assistant.

> [!WARNING]
> Skorá verzia. Karta vyžaduje integráciu **govee2mqtt**. Náhľad je len odhad, skutočné farby a pohyb určuje Govee.

## Inštalácia cez Marketplace

1. Otvor **Nastavenia → Marketplace**, vyber **Pridať z odkazu** a vlož `https://github.com/zapny-ha/zapny-govee-christmas-tree-card`.
2. Nainštaluj **Zapny Govee Christmas Tree Card** a obnov prehliadač (Ctrl+F5).
3. Marketplace pridá zdroj sám. Ak nie, v **Nastavenia → Dashboardy → ⋮ → Zdroje** pridaj `/local/community/zapny-govee-christmas-tree-card/govee-tree-card.js` ako **JavaScript modul**.
4. Uprav dashboard → **Pridať kartu** → **Zapny Govee Christmas Tree Card**, alebo použi `type: custom:zapny-govee-christmas-tree-card`.

V Home Assistante 2026.10 a staršom pridaj ten istý odkaz v HACS cez **Vlastné repozitáre**, typ **Dashboard**.

Ručná inštalácia: skopíruj `govee-tree-card.js` do `/config/www/` a pridaj `/local/govee-tree-card.js` ako JavaScript modul.

Ak sa karta v zozname nezobrazí, otvor konzolu prehliadača (F12) a hľadaj `ZAPNY-GOVEE-CHRISTMAS-TREE-CARD v2.0.0`. Ak tam nie je, zdroj sa nenačítal alebo je v cache.

## Prechod z `govee-tree-card` (pred v2.0.0)

Typ karty sa zmenil z `custom:govee-tree-card` na `custom:zapny-govee-christmas-tree-card`.

- **Nič sa nerozbije.** Existujúce dashboardy s `type: custom:govee-tree-card` fungujú ďalej. Starý typ ostáva ako alias a v konzole prehliadača vypíše upozornenie. V zozname kariet sa nezobrazuje.
- **Migrácia:** v každom dashboarde (surový editor konfigurácie) zmeň `type: custom:govee-tree-card` na `type: custom:zapny-govee-christmas-tree-card`. Ostatné voľby ostávajú rovnaké a obľúbené uložené v prehliadači alebo v helperi `input_text` sa zachovajú.
- **Repozitár sa presunul.** V Marketplace odstráň starý vlastný repozitár (`stanogustafik/govee-christmas-tree---lovelace-custom-card`) a pridaj `https://github.com/zapny-ha/zapny-govee-christmas-tree-card`. Názov súboru `govee-tree-card.js` sa nezmenil.

## Konfigurácia

```yaml
type: custom:zapny-govee-christmas-tree-card
entity: light.christmas_tree_lights
segment_prefix: light.christmas_tree_lights_segment_   # ..._segment_001 .. _010
segment_count: 10
layout: auto                      # auto | horizontal | vertical
speed_entity: number.moja_rychlost     # voliteľné
favorites_entity: input_text.tree_favorites   # voliteľné
allow_edit: true
effects: [Christmas Eve, Twinkle] # voliteľné: obmedzí zoznam efektov
favorites:
  - effect: Christmas Eve
    icon: "🎅"
    name: Vianoce
  - Twinkle
```

| Voľba | Predvolené | Popis |
|---|---|---|
| `entity` | povinné | Hlavné svetlo z govee2mqtt. Jeho `effect_list` určuje zoznam efektov. |
| `name` | preložený názov | Názov karty. |
| `segment_prefix` | `light.christmas_tree_lights_segment_` | Predpona entít segmentov; pripojí sa `001`… |
| `segment_count` | `10` | Počet segmentov; `0` ich vypne. |
| `layout` | `auto` | `horizontal` = dlaždica 16:9, `vertical`, alebo `auto` (prepína pri ~600 px). |
| `effects` | všetky | Obmedzí zobrazené efekty. Nenastavuj prázdny zoznam. |
| `favorites` | vstavaná sada | Tlačidlá obľúbených: názov efektu alebo `{effect, icon, name}`. |
| `favorites_entity` | žiadna | Helper `input_text` na ukladanie obľúbených upravených v karte, zdieľaný medzi zariadeniami. |
| `allow_edit` | `true` | Zobrazí ceruzku na úpravu obľúbených. |
| `speed_entity` | žiadna | Voliteľná entita `number`, do ktorej sa zapíše cez `number.set_value`. |

Jazyk karty sa riadi jazykom Home Assistanta (slovenčina a angličtina).

### Úprava obľúbených

Stlač ceruzku, potom **+** alebo existujúce tlačidlo. Napíš časť názvu efektu (na veľkosti písmen a diakritike nezáleží), vyber ho zo zoznamu a voliteľne nastav emoji a popis. Obľúbené sa ukladajú do `favorites_entity`, ak je nastavená, inak do lokálneho úložiska prehliadača. Helper vytvoríš v **Nastavenia → Zariadenia a služby → Pomocníci → Text** s **maximálnou dĺžkou 255**.

### Obmedzenia

- Govee API nezverejňuje rýchlosť vstavaných efektov, takže posuvník rýchlosti mení len náhľad, ak nenastavíš `speed_entity`.
- Entity segmentov môžu byť `unknown` alebo `unavailable`, kým ich govee2mqtt nenahlási.
- Ak je zoznam efektov prázdny, v **Nástroje pre vývojárov → Stavy** skontroluj, že `entity` má atribút `effect_list`, a z karty odstráň `effects: []`.

## Podpora

- Chyby a nápady: [Issues](https://github.com/zapny-ha/zapny-govee-christmas-tree-card/issues)
- Pri hlásení uveď verziu Home Assistanta, verziu karty a výpis z konzoly prehliadača.
- Dokumentácia a novinky: [zapny.eu](https://zapny.eu)

## Licencia

MIT

---
<sub>Zapny is an independent project and is not affiliated with Home Assistant, Nabu Casa, Govee or Govee2MQTT. / Zapny je nezávislý projekt, nie je spojený s Home Assistant, Nabu Casa ani s výrobcom Govee.</sub>
