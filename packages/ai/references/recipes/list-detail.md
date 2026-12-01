# Recipe: list-detail

Container `wide`; filters above or beside the results.

```
TopNavigation (or the dashboard app shell)
Section surface=surface spacing=sm aria-label="Filters"
  Container size=wide
  Stack direction=horizontal justify=between align=center wrap gap=md
  ├─ Stack direction=horizontal gap=sm wrap: SearchInput · Dropdown (status) · DatePicker
  └─ ChipGroup: Chip × 3–5 (quick filters)
Section surface=base spacing=md aria-labelledby=<results heading id>
  Container size=wide
  Stack gap=md
  ├─ Stack direction=horizontal justify=between align=end: Text heading-lg as=h1 "<Entity> (count)" · Button primary "New <entity>"
  ├─ Table: TableHeader selectable · TableRow × 8 (TableCell person/identity/status/tag/value/actions) · TableFooter type=pagination
  └─ Empty result: TableEmpty type=no-results inside Table instead of rows
```

Detail variant: `Grid ratio="8-4"` — left the selected record (`Stack` of
`Text`+`ListItem`s or `Accordion`s), right a summary `CardStats` column and actions.
Opening details in place uses `Dialog`.
