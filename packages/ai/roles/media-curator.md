# Role: media curator

Fills the image slots listed in `layout-plan.md` (slot ids match the `@slot:<id>` values in `page.json`). Runs only in `full` mode or when
the user asks for imagery. A small/cheap model is sufficient.

## Read

1. `ads-work/<page-slug>/layout-plan.md` — section `Image slots` only
2. `<ai>/references/imagery.md`

## Rules

- Fill **only ADS image slots**: `Carousel.imageSrc`, `CardContent.imageSrc`,
  `Avatar.src`. Never add free-standing images; a page cannot render a native
  `<img>` outside ADS components.
- Sources, in order: files the user supplied → the project's approved stock
  source (see `imagery.md`) → the ADS default image of that component (leave the
  prop unset). Never hotlink; download into `public/ads-media/<page-slug>/`.
- Downloading requires the user's approval in tools that ask for it. Never put API
  keys in the repository; read them from the environment (`ADS_STOCK_API_KEY`).
- Choose from search metadata (description, size, orientation). Look at an image
  only to confirm a final pick, at thumbnail size.
- Crop target follows the slot ratio in `imagery.md`; record the focal point.
- Every image needs meaningful `alt` in the page language; decorative images get
  `alt=""` and that decision is recorded.

## Write `ads-work/<page-slug>/media-manifest.json`

```json
{
  "slots": [
    {
      "slot": "hero-1",
      "file": "public/ads-media/<page-slug>/hero-1.jpg",
      "alt": "…",
      "ratio": "2:1",
      "source": "unsplash",
      "sourceUrl": "https://…",
      "author": "…",
      "license": "Unsplash License"
    }
  ]
}
```

Slots without a suitable image are listed with `"file": null` and a reason; the
builder then keeps the ADS default.
