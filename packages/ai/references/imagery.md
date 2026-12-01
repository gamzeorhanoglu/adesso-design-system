# Imagery

## ADS image slots

| Slot | Ratio | Minimum size | Notes |
|---|---|---|---|
| `Carousel.imageSrc` (desktop) | 2:1 (1440×720 frame) | 2880×1440 | backdrop behind bottom-aligned text; keep the lower third calm |
| `Carousel.imageSrc` (mobile) | ≈ 9:16 (393×720 frame) | 1080×1980 | cropped with `object-position: 85%`, so keep the subject right of centre |
| `CardContent.imageSrc` | ≈ 2:1 (fluid width × 200 px) | 850×425 | subject centred, cropped top/bottom on wide cards; no text in the image |
| `Avatar.src` | 1:1 | 256×256 | face centred; only for fictional or consenting people |
| `LogoAsset.src`, `LogoTile.logoSrc` | — | — | real partner logos come from the user; otherwise keep the ADS placeholder |

## Sources

1. Files the user supplies.
2. The project's approved stock source. Default: Unsplash API
   (`ADS_STOCK_API_KEY` in the environment); attribution recorded in
   `media-manifest.json`. Projects may replace it; record the change here.
3. The component's ADS default image (leave the prop unset).

Never: hotlinked URLs, images of real identifiable people as fictional users,
competitor brands or logos, images containing text, AI-generated images
presented as photographs of real places or people.

## Art direction

Pending design approval — the brand imagery rules (subjects, colour mood,
people/office/abstract mix) must come from the ADS design owner before media
curation is used for client-facing work. Until then: neutral professional
settings, natural light, muted colours that do not compete with the ADS brand
blue, consistent mood across one page.
