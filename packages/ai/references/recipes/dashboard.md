# Recipe: dashboard

App shell, container `wide`, compact density. `const { device, isMobile, isDesktop } = useBreakpoint();`

```
Desktop (≥ 1200 px): horizontal layout, no outer inset or column gap
├─ Sidebar items=[…] profile={…} errorItemLabel="…" defaultOpen={isDesktop} (full height)
└─ Main column (fills remaining width)
   ├─ PageHeader title="<page>" breadcrumb={…} actions={…} (full width)
   └─ Content (light theme: background-surface canvas, background-page panels)

Tablet and mobile (< 1200 px): Navigation / Web App / Mobile Header (opens a Mobile Drawer) → Content

Content:
   Section surface=surface spacing=md aria-label="<page> overview"
   Container size=wide device={device}
   Stack gap=lg
   ├─ Optional task row: Stack direction=horizontal justify=between align=end wrap
   │  ├─ Text body-md-regular (date range / scope)
   │  └─ ButtonGroup: Button outline "Export" · Button primary "<main action>"
   ├─ Independent KPIs: Grid columns=2 gap=md → CardKpi Single × 4
   │  Use one column when only one Single fits.
   ├─ Main: Grid ratio=8-4 gap=md
   │  ├─ Stack gap=sm: Text heading-sm as=h2 · TabGroup variant=secondary · Table (TableHeader, 5–8 TableRow, TableFooter)
   │  └─ Stack gap=md: Text heading-sm as=h2 "Notifications" · NotificationList / NotificationMessage × 3
   └─ Optional secondary band: Section surface=surface → Grid columns=3 of CardContent showImage=false
```

On desktop, align the Sidebar and PageHeader top edges. Use the published PageHeader
slots for Breadcrumb above the title and notification, settings and avatar
actions on the right. On tablet and mobile, omit both desktop components.
The Web App Mobile Header (5768:1022) and Mobile Drawer have no React component yet:
record the gap and request approval. Reserve TopNavigation for websites.
Keep the profile, sign-out action and collapse control at the foot of the Sidebar.
Set `Sidebar errorItemLabel` (it renders a sign-out style item, e.g. "Sign out").
Content: domain metrics with units and trends (`increase`/`decrease`), table
cells mixing `person`, `status`, `tag`, `value` and `actions` types, dates relative
to today. `CardKpi`: use one metric `trend` (`increase`, `decrease`, or `none`)
and a matching `change` value. Use Multiple for three related metrics; split a
cramped larger group into balanced rows. Check the available width at every
breakpoint (Single 361 px, Multiple 1200 px). Report a sizing gap if the
required variant cannot fit. Reserve `CardStats` for static website figures.
Mobile: table reduced
to 2–3 columns.
