# Recipe: article

Reading width, quiet surfaces.

```
TopNavigation
Section as=main surface=base spacing=lg aria-labelledby=<h1 id>
  Container size=default
  Grid ratio=9-3 gap=lg
  ├─ Stack gap=md (article, Container-narrow-like measure through the 9 column)
  │  ├─ Breadcrumb · Tag (category) · Text heading-2xl as=h1 · Text body-sm-regular (author · date · reading time)
  │  ├─ CardContent showButton=false (lead image, optional)
  │  └─ Body: Text heading-sm as=h2 / Text body-lg-regular as=p blocks; ListItem for lists; Accordion for asides
  └─ Stack gap=md (rail): Text heading-xs as=h2 "Related" · ListItem × 4 · NotificationMessage (newsletter)
Section surface=surface spacing=lg aria-label="More stories"
  Container size=default → Grid columns=3 → CardNewsBlog × 3
Footer
```
