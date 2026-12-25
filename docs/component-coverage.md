# ADS component coverage

Bu envanter, ADS Figma dosyasının tüm gerçek component sayfalarının programatik
taramasıdır. İki `--` sayfası dosya ayıracıdır ve ürün komponenti içermez.

## Özet

- 343 component seti
- 39 standalone component
- 2.325 varyant veya standalone öğe
- 281 icon seti kodda hazır: 280 ADS ikonu + 10 varyantlı `Flag` component seti
- İkonlar dışında 63 component seti
- Kod kapsamındaki non-icon set: 63 (önceki kapsam + layout primitive'leri `Section`, `Container`, `Stack`, `Grid`, `GridItem`, `Text`, `Card-Content`, `Card-ExternalLink`, `Card-KPI`, `Card-News&Blog`, `Notification/List`, `Notification/Message`, `Messages`, `Logo Tile` ve Table ailesi: `Table`, `Table/Cell`, `Table/Empty`, `Table/Footer`, `Table/Header Cell`, `Table/Row`)
- Eksik non-icon set: 0
- Kod kapsamındaki standalone component: 32 (önceki kapsam + `tabgroup/primary`, `tabgroup/secondary`, `Card-Stats`, `notificationgroup`, `Desktop/Carousel`, `Mobile/Carousel`, `Logo Asset / Akbank`, `Partner Logo Grid/6`, Table `Header` ve `Navigation / Web App / Page Header`)

Button ailesindeki altı ayrı Figma seti tek `Button` React API'sine karşılık
gelir. Input, Search ve TextArea form kontrolleri hazırdır.

## Sayfa bazında kapsam

| Sayfa | Set | Standalone | Varyant/öğe | Kod kapsamı | Eksik |
|---|---:|---:|---:|---:|---:|
| Icons | 281 | 0 | 1.690 | 281 | 0 |
| Accordion | 1 | 0 | 6 | 1 | 0 |
| Avatar | 1 | 0 | 12 | 1 | 0 |
| Brand | 0 | 8 | 8 | 4 | 4 |
| Breadcrumb | 1 | 1 | 5 | 2 | 0 |
| Buttons | 6 | 5 | 197 | 9 | 0 |
| Calendar | 2 | 0 | 8 | 2 | 0 |
| Cards | 4 | 1 | 15 | 5 | 0 |
| Carousel | 0 | 2 | 2 | 2 | 0 |
| Chips | 1 | 1 | 13 | 2 | 0 |
| Date Picker | 1 | 0 | 6 | 1 | 0 |
| Dialog | 2 | 0 | 8 | 2 | 0 |
| Dropdown | 3 | 0 | 13 | 3 | 0 |
| Icons | 1 | 0 | 10 | 1 | 0 |
| Inputs | 3 | 0 | 20 | 3 | 0 |
| Navigation | 2 | 8 | 17 | 10 | 0 |
| Notification | 2 | 1 | 13 | 3 | 0 |
| Pagination | 2 | 1 | 11 | 3 | 0 |
| Partner Logo Grid | 1 | 2 | 4 | 3 | 0 |
| Progress Bar | 1 | 0 | 15 | 1 | 0 |
| Selection | 2 | 2 | 16 | 4 | 0 |
| ↪ Web App Navigation | 3 | 1 | 19 | 4 | 0 |
| Stepper | 3 | 1 | 14 | 4 | 0 |
| Switch | 3 | 1 | 16 | 4 | 0 |
| Tab | 2 | 2 | 26 | 4 | 0 |
| Table | 6 | 1 | 23 | 7 | 0 |
| Tags | 2 | 0 | 30 | 2 | 0 |
| Toasts | 1 | 0 | 8 | 1 | 0 |
| Tooltip | 1 | 0 | 8 | 1 | 0 |

## Aktarım sırası

### 0. Hazır kapsam

`Destructive-Button`, `Ghost-Button`, `IconOnly-Button`, `Outline-Button`, `Primary-Button`, `Secondary-Button`, `buttongroup/icon+button`, `buttongroup/stack_horizontal`, `buttongroup/stack_vertical`, `flag`, `Accordion`, `Input`, `Input/Search`, `Input/TextArea`, `DropdownList`, `Dropdown`, `Language`, `Calendar`, `Calendar-Item`, `DatePicker`, `Desktop/Dialog`, `Mobile/Dialog`, `Chips-Filter`, `chipsgroup/filter`, `Breadcrumb`, `Breadcrumb-Item`, `Carousel Control`, `Dots`, `Navigation / Website / Item`, `logo/original`, `logo/white`, `favicon/original`, `favicon/white`, `Navigation / Website / Footer / Desktop`, `Navigation / Website / Footer / Mobile`, `Navigation / Website / Desktop Menu`, `Navigation / Website / Header / Desktop`, `Navigation / Website / Header / Mobile`, `Checkbox`, `RadioButton`, `ListItem`, `selectiongroup/label`, `selectiongroup/listing`, `Desktop/Switch Button`, `Mobile/Switch Button`, `switchgroup/label`, `Avatar`, `Tags/Soft`, `Tags/Solid`, `Tooltip`, `ProgressBar`, `Sidebar`, `Sidebar-Item`, `Sidebar-Item/Profile`, `DektoConnector`, `Desktop/Steps`, `Mobile/Steps`, `Stepper`, `Primary Tab`, `Secondary Tab`, `tabgroup/primary`, `tabgroup/secondary`

### 1. Temel primitives

Tamamlandı.

### 2. Form kontrolleri

Tamamlandı.

### 3. Navigasyon

Tamamlandı.

### 4. Feedback ve overlays

`Desktop/Dialog`, `Mobile/Dialog`, `Notification/List`, `Notification/Message`, `notificationgroup`, `Messages`

### 5. Data ve composites

`Card-ExternalLink`, `Card-KPI`, `Card-News&Blog`, `Card-Stats`, `Desktop/Carousel`, `Mobile/Carousel`, `Logo Asset / Akbank`, `Logo Tile`, `Partner Logo Grid/6`, `Header`, `Table`, `Table/Cell`, `Table/Empty`, `Table/Footer`, `Table/Header Cell`, `Table/Row`

`Card-Content` is implemented as `CardContent` with desktop/mobile layouts,
default/hover/disabled states, optional image/text/action slots, and an ADS
Ghost Button action. Its width fills the parent; place at most three equal-width
cards in a row and reduce the column count on smaller screens.

`Tags/Soft` and `Tags/Solid` share the ADS `Tag` implementation. Soft is for
routine, low-emphasis information in dense tables and lists; Solid is for
selected high-emphasis statuses, featured content, and compact badges. See
`packages/ai/references/tag-usage.md` for composition guidance.

`notificationgroup` is implemented as `NotificationGroup` (plus
`NotificationGroupHeading`): header with dismiss control, unread information with
an ADS Outline Button, an ADS primary TabGroup, a free `children` slot for
`NotificationList` items and a ghost footer action.

`Messages` is implemented as `ToastMessage` with success/warning/error/info
types, desktop/mobile devices, optional description and an ADS Ghost Button
action, plus a dismiss control.

`Desktop/Carousel` and `Mobile/Carousel` are implemented as one `Carousel` with a
`device` prop: a full-bleed slide (image via `imageSrc`, accent gradient overlay),
title, subtitle, ADS Secondary Button and the existing `CarouselControl`.

`Logo Asset / Akbank`, `Logo Tile` and `Partner Logo Grid/6` are implemented as
`LogoAsset`, `LogoTile` (default/hover) and `PartnerLogoGrid`. By design decision the
Akbank artwork is replaced by a neutral placeholder logo; real partner logos are
supplied through `src` / `logoSrc`.

The Layout page holds six layout primitives: `Section` (Surface base/surface/raised/inset,
Spacing sm-xl), `Container` (Device desktop/mobile gutter; Size full/narrow/default/wide
maps to `layout/container/*` 720/1200/1440), `Stack` (Direction, Gap xs-xl, Align,
Justify, Wrap), `Grid` (Columns 1/2/3/4/6/12, Gap sm-lg, Ratio 8-4/4-8/9-3/3-9),
`GridItem` (Span 1-12) and `Text` (all 28 `text/<role>` typography roles). `Slot` is a
documentation-only placeholder and has no code component. Surfaces map to
`--ads-color-background-page/surface/raised/inset` and spacing to `layout/scale`.
Grids are responsive through `layout/breakpoint/tablet` (768) and
`layout/breakpoint/desktop` (1200): below tablet every grid is one column and every
`GridItem` spans the full row; below desktop 3, 4 and 6 columns and ratios become two
columns, while 12-column grids keep their spans. `useBreakpoint()` exposes the same breakpoints to pages for
structural switches (e.g. Sidebar and PageHeader ↔ Web App Mobile Header) without CSS. The Stack set shows each
Align/Justify/Wrap value once on the horizontal md stack instead of the full matrix.

Navigation has three families: Website (`2334:3742`), Mobile App (`5768:1086`) and
Web App (`5277:516`). Web App Mobile Header (`5768:1022`), Top App Bar (`5640:2574`)
and Bottom Navigation Bar (`5641:4124`) were added after the 2026-12-01 scan, are not
in the counts above and have no React component. The Mobile Drawer has no Figma
component either. Usage rules: `docs/page-composition.md#navigation-families`.

The Web App Navigation page groups Page Header (`5701:25`) with
Sidebar; web applications require both on desktop. PageHeader uses heading/xs, a 4 px breadcrumb gap and 12 px vertical
padding. The open and closed Sidebar widths are 220 and 64 px. Sidebar items fill the
available width and are 40 px tall with 16 px icons. Checkbox and RadioButton
use 20 px controls. Step markers are 48 px on desktop and 32 px on mobile.

Table headers, rows, cells and footers are 48 px tall. Header cells are 40 px
tall and centered within the header.

The Table page is implemented as a composition family: `Table` (container),
`TableHeader` + `TableHeaderCell` (sort default/ascending/descending/actions via
`useTableHeaderSort`), `TableRow` (default/hover/selected/disabled, optional
selection checkbox), `TableCell` (value, person, identity, status, tag, actions,
checkbox; built from ADS Avatar, Tag, Button and Checkbox), `TableFooter`
(pagination via ADS Pagination, or summary) and `TableEmpty` (no-results, no-items,
error). See `packages/ai/references/table-composition.md` for cell selection, status colors, and
column alignment.

`Card-ExternalLink` is implemented as `CardExternalLink` with default/hover
states, editable title and description, and an optional ADS Secondary Button
action.

Use `CardKpi` (`Card-KPI`) only in web applications such as dashboards, admin
panels, portals, analytics and reporting tools. Pair the number with context
and a change indicator. Single shows one metric without a divider. Multiple
separates related metrics with dividers. A metric has exactly one optional
`trend`: green increase, red decrease, or none. Never show both directions for
the same value. Three related KPIs should use Multiple; larger groups must
remain readable or split into balanced rows. Several Single cards do not need
a shared background simply to group them.

`Card-News&Blog` is implemented as `CardNewsBlog` with blog/news types,
default/hover states, editable date and title, and an optional category label.

Use `CardStats` (`Card-Stats`) only on websites for static figures, achievements
and milestones on landing pages, company overviews and online annual reports.
Explain the value with a label and optional caption. Set each card to Fill
Container and give adjacent cards equal widths and consistent gaps.

`Notification/List` is implemented as `NotificationList` with desktop/mobile
devices, default/open/read/read-open states, optional icon, description and ghost
action. Open state and the mobile swipe are handled by `useNotificationListActions`.

`Notification/Message` is implemented as `NotificationMessage` with desktop/mobile
devices, default/hover states, optional description, a dismiss control and an ADS
Ghost Button action.

### 6. Brand ve shell

`Footer`, `Header`, `lime/original`, `lime/white`

## Her komponent için zorunlu teslim kriteri

Bir komponent ancak aşağıdakilerin tamamı bittikten sonra “hazır” sayılır:

1. Figma component property ve varyant sözleşmesi kaydedilir.
2. `ads.config.json` node eşleşmesi eklenir.
3. React API ve ADS token tabanlı CSS uygulanır.
4. Etkileşim gerekiyorsa odaklı hook oluşturulur.
5. Erişilebilirlik ve davranış testleri yazılır.
6. Parserless `.figma.ts` Code Connect şablonu eklenir.
7. Playground örneği ve kullanım dokümantasyonu güncellenir.
8. `npm run check` ve ADS audit geçer.

## İlk uygulama paketi

Phase 1, Phase 2 ve Phase 3 tamamlandı. Phase 4'te Dialog tamamlandı. Phase 5'te
Tüm Card bileşenleri (`Card-Content`, `Card-ExternalLink`, `Card-KPI`,
`Card-News&Blog`, `Card-Stats`) tamamlandı.

Makine-okunur kaynak: `docs/figma-component-inventory.json`.

