# Recipe: landing

Marketing density; alternate surfaces strictly.

```
TopNavigation device=desktop (≥ 1200 px) | mobile (< 1200 px)
Section surface=base spacing=xl aria-label="Introduction"   (hero)
  Container size=full → Carousel device=… count=1–4 imageSrc=<manifest> buttonLabel="<CTA>"
  — or, without imagery: Container size=default → Stack gap=md align=start:
    Text label-md-standard (eyebrow) · Text heading-3xl as=h1 · Text body-lg-regular · ButtonGroup (primary + outline)
Section surface=surface spacing=lg aria-labelledby=…        (value / features)
  Container size=default → Stack gap=lg: header block · Grid columns=3 → CardContent × 3 (imageSrc or showImage=false)
Section surface=base spacing=lg                             (proof)
  Container size=default → Grid columns=4 → CardStats × 4  ·  PartnerLogoGrid → LogoTile × 6
Section surface=surface spacing=lg                          (stories / news)
  Container size=default → Grid columns=3 → CardNewsBlog × 3
Section surface=raised spacing=lg                           (FAQ)
  Container size=narrow → Stack gap=sm → Accordion × 4–6
Section surface=base spacing=xl                             (closing CTA)
  Container size=narrow → Stack gap=md align=center: Text heading-xl as=h2 · Text body-lg-regular · Button primary large
Footer device=… (same as TopNavigation)
```
