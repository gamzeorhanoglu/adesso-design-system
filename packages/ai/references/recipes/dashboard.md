# Recipe: dashboard

App shell, container `wide`, compact density. `const { device, isMobile, isDesktop } = useBreakpoint();`

```
desktop/tablet: Stack direction=horizontal gap=xs align=stretch
├─ Sidebar items=[…] profile={…} errorItemLabel="…" defaultOpen={isDesktop}
mobile: TopNavigation device="mobile" above the main Section (no Sidebar)
└─ Section as=main surface=base spacing=md aria-label="<page>"
   Container size=wide device={device}
   Stack gap=lg
   ├─ Header row: Stack direction=horizontal justify=between align=end wrap
   │  ├─ Stack gap=xs: Breadcrumb · Text heading-xl as=h1 · Text body-md-regular (date range / scope)
   │  └─ ButtonGroup: Button outline "Export" · Button primary "<main action>"
   ├─ KPI row: desktop → Grid columns=2 gap=md → CardKpi × 4
   │           tablet/mobile → Grid columns=4 gap=md → CardStats × 4 (collapses itself)
   ├─ Main: Grid ratio=8-4 gap=md
   │  ├─ Stack gap=sm: Text heading-sm as=h2 · TabGroup variant=secondary · Table (TableHeader, 5–8 TableRow, TableFooter)
   │  └─ Stack gap=md: Text heading-sm as=h2 "Notifications" · NotificationList / NotificationMessage × 3
   └─ Optional secondary band: Section surface=surface → Grid columns=3 of CardContent showImage=false
```

Set `Sidebar errorItemLabel` (it renders a sign-out style item, e.g. "Sign out").
Content: domain metrics with units and trends (`increase`/`decrease`), table
cells mixing `person`, `status`, `tag`, `value` and `actions` types, dates relative
to today. `CardKpi`: use one metric `trend` (`increase`, `decrease`, or `none`)
and a matching `change` value. Use Multiple for three related metrics; split a
cramped larger group into balanced rows. Mobile: `heading-lg` h1, table reduced
to 2–3 columns.
