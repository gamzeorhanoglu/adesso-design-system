# Recipe: dashboard

App shell, container `wide`, compact density.

```
Stack direction=horizontal gap=xs align=stretch
├─ Sidebar items=[…] profile={…}
└─ Section as=main surface=base spacing=md aria-label="<page>"
   Container size=wide
   Stack gap=lg
   ├─ Header row: Stack direction=horizontal justify=between align=end wrap
   │  ├─ Stack gap=xs: Breadcrumb · Text heading-xl as=h1 · Text body-md-regular (date range / scope)
   │  └─ ButtonGroup: Button outline "Export" · Button primary "<main action>"
   ├─ KPI row: Grid columns=4 gap=md → 4 × CardKpi (or CardStats for single numbers)
   ├─ Main: Grid ratio=8-4 gap=md
   │  ├─ Stack gap=sm: Text heading-sm as=h2 · TabGroup variant=secondary · Table (TableHeader, 5–8 TableRow, TableFooter)
   │  └─ Stack gap=md: Text heading-sm as=h2 "Notifications" · NotificationList / NotificationMessage × 3
   └─ Optional secondary band: Section surface=surface → Grid columns=3 of CardContent showImage=false
```

Set `Sidebar errorItemLabel` (it renders a sign-out style item, e.g. "Sign out").
Content: domain metrics with units and trends (`increase`/`decrease`), table
cells mixing `person`, `status`, `tag`, `value` and `actions` types, dates relative
to today. `CardKpi`: `showIncrease`/`showDecrease` only when the metric has that
trend. Desktop-first: below 768 px the shell overflows (see composition.md, Known
ADS limits); list a mobile layout under `Blocked` if the request needs one.
