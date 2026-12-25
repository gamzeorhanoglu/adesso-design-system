# UX patterns for ADS pages

Pattern choice per need, expressed with ADS components only. Read the section you need.
Never invent a component; if no pattern fits, record it under `Blocked`.

## Choosing options

| Need | Pattern | ADS |
|---|---|---|
| ≤ 5 filters, used often | inline toggles | `ChipGroup` + `Chip` |
| 6–15 choices | dropdown | `Dropdown` (`multiple` for several) |
| long list of choices | searchable | `SearchInput` above `Dropdown`/`Table` |
| ≤ 3 exclusive options | all visible | `SelectionGroup` + `RadioButton` |
| independent on/off | switch group | `SwitchGroup` + `Switch` |
| date or range | picker | `DatePicker` |
| view switching in place | tabs | `TabGroup` + `Tab` |

## Showing data

| Need | Pattern | ADS |
|---|---|---|
| compare, sort, scan rows | table | `Table`, `TableHeader`, `TableRow`, `TableCell` types |
| browse visual items | card grid | `CardContent`, `CardNewsBlog` |
| static website figures | equal-width cards with consistent gaps | `CardStats` (Fill Container) |
| web application performance | one metric or three related KPIs | `CardKpi` (Single or Multiple) |
| long result sets | paging | `Pagination` |
| no data yet | empty state with next action | `TableEmpty` + a primary `Button` |
| hierarchy of detail | progressive disclosure | `Accordion` |

## Moving through the product

| Need | Pattern | ADS |
|---|---|---|
| web application (dashboard, admin, portal), desktop | sidebar and page header, both required | `Sidebar`, `SidebarItem`, `SidebarProfile`, `PageHeader` |
| web application below 1200 px | compact header with a drawer | Web App Mobile Header, Mobile Drawer (no React component; report the gap) |
| website (public, marketing) | top navigation and footer | `TopNavigation`, `NavigationGroup`, `Footer` |
| where am I | breadcrumb | `Breadcrumb` |
| multi-step task | stepper with progress | `Stepper`, `Step` |
| long form | sections with a heading each; `Stepper` when > 1 screen | `Stack`, `Text` |

## Feedback and risk

| Need | Pattern | ADS |
|---|---|---|
| short success/info | toast | `ToastMessage` |
| error on a field | inline message | field `errorMessage` |
| destructive or irreversible | confirm first | `Dialog state="error"` |
| long operation | progress with label | `ProgressBar` |
| help on a complex field | helper text or tooltip | `supportingText`, `Tooltip` |
| unread / system messages | notifications | `NotificationList`, `NotificationMessage` |

## States every page plans for

For each data area decide loading, empty, error and success. Empty and error states
state what happened and the next action; they are part of `page.json` (e.g. a
`TableEmpty` section), not left to the builder.

## Interaction principles

1. Show feedback immediately; anything slower than ~300 ms gets progress.
2. The same thing looks and behaves the same everywhere on the page.
3. Prevent mistakes first (constraints, required marks), allow recovery second.
4. Reveal detail progressively: summary first, depth on demand.
5. One primary action per view; secondary actions are visibly secondary.
6. Icons never carry meaning alone; add a label or an accessible name.
