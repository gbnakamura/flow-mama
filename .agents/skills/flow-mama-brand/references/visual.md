# Visual guidelines

## Logo

| Background | File colour |
|---|---|
| Coral #ED8A7B | `white` (first choice) |
| White | `coral` when large, `display-coral` for more contrast |
| Cream, or a bright photo | `ink` |
| Ink, or a dark photo | `cream-light` or `white` |

- `flowmama-horizontal-*` is the main logo. Use `flowmama-stacked-*` when the space is narrow or square.
- Instagram and WhatsApp avatar: `flowmama-profile-coral.png`, uploaded as it is.
- Clear space: at least the height of the "o" on every side. Venue details and dates stay outside it.
- Below about 100 px wide use a `small` file. The name cannot be read at 16 px, so browser-tab icons use `assets/social/icon-m.svg`, the "m" from the wordmark on coral. Use it only for icons under 48 px, never as a logo.
- Never stretch, retype, outline, shadow, tilt or change the letter spacing. Never place it over a face or a busy patch of a photo.
- The older logo with a heart drawn on a looping line is retired, and so is the heart icon. Replace it wherever it turns up.
- In sentences write "Flow Mama", two words with capitals. Lowercase is for the logo only. "Flow Mama Northfields" is for listings and first mentions. Northfields is the place, so never build it into the logo.

## Colour

Main colours are in SKILL.md. Supporting colours, used sparingly:

| Name | Hex | Use |
|---|---|---|
| Coral pale | #FBDDD5 | Soft section background. Text on it is Deep coral #8A4034 or ink |
| Sage | #8A9770 | Small accent circles only |
| Line | #E8E2D7 | Hairline dividers |
| Label | #6A6459 | Captions and small labels |
| Footer ink | #211F1B | Website footer |

Contrast, so text stays readable:

| Pair | Ratio | Meaning |
|---|---|---|
| Ink on white, or on cream | 14.4, 12.6 | Any size |
| Body on white | 7.4 | Any size |
| Ink on coral | 5.8 | Any size. Use this for small text on coral |
| Display coral on white | 4.2 | Headings and large text, not paragraphs |
| White on coral | 2.5 | Logo, large headings and bold button labels only |
| Coral on white | 2.5 | Logo and decoration, never text |

White labels on coral buttons are a deliberate brand choice. Keep them bold and at least 14 px. No gradients, and no dark overlay across photos or video.

## Type

| Role | Font | Style |
|---|---|---|
| Headings | Gabarito 600 to 700 | Letter spacing -0.022em, line height 1.04 |
| Accent phrase | Newsreader Italic 300, or 400 when small or on coral | Display coral on light backgrounds, white on coral |
| Body | Hanken Grotesk 400 | Line height about 1.65 |
| Buttons | Gabarito or Hanken Grotesk 700 | Sentence case |
| Small label | Hanken Grotesk 600 | 11 px, capitals, letter spacing 0.22em. One per section at most |

Sentence case everywhere else. One italic phrase per heading, two to four words, usually at the end.

## Layout

- Plenty of empty space. One idea per post or section.
- Corner radius: 26 to 34 px on photos and large cards, 14 to 20 px on small cards, full pill on buttons.
- Flat colour. A soft shadow only on hover or a floating menu.
- Main button: coral fill, white bold label. Second button: ink fill, cream light label.
- Left-align longer text. Centre only short headlines.
- Icons are simple single-weight lines with rounded ends.

## Photography

- Real moments from real classes: eye contact, laughing, holding, coffee in hand, toys on the mat. Imperfect is good.
- Bright natural light, warm cream walls. Lift the exposure a little if needed. No heavy filters, sepia or cold tones.
- Keep faces clear of text and logos. Put words on a flat colour panel beside the photo, as in `assets/social/share-image-1200x630.jpg`.
- Credit Bumblebee Photography where a credit fits.

## Common sizes

| Item | Size in px |
|---|---|
| Instagram post, portrait | 1080 x 1350 |
| Instagram or WhatsApp story | 1080 x 1920, keep text out of the top and bottom 250 |
| Square | 1080 x 1080 |
| Link share image | 1200 x 630 |
| A5 flyer | 148 x 210 mm, plus 3 mm bleed |

## CSS tokens

```css
:root{
  --coral:#ED8A7B; --coral-deep:#C75C48; --coral-pale:#FBDDD5; --deep-coral:#8A4034;
  --ink:#2B2A25; --footer-ink:#211F1B; --body:#5A554B; --label:#6A6459;
  --cream:#F8EFE0; --cream-light:#FCF7ED; --line:#E8E2D7; --sage:#8A9770;
  --display:"Gabarito","Hanken Grotesk",sans-serif;
  --text:"Hanken Grotesk",system-ui,sans-serif;
  --accent:"Newsreader",Georgia,serif;
}
```
