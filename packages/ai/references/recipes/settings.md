# Recipe: settings

Web application: [dashboard shell](dashboard.md); website: `TopNavigation` … `Footer`. Container `default`; tabs or a side list for topics.

```
Section as=main surface=base spacing=md aria-label="Settings"
  Container size=default
  Stack gap=lg
  ├─ Text heading-xl as=h1 "Settings" (website only; the PageHeader title replaces it in a web application)
  ├─ TabGroup variant=primary items=[Profile, Notifications, Security, Billing]
  └─ Grid ratio=4-8 gap=lg
     ├─ Stack gap=xs: Text heading-xs as=h2 "<topic>" · Text body-sm-regular (what this controls)
     └─ Stack gap=md: Input/Dropdown/SwitchGroup rows · Stack direction=horizontal justify=end: Button primary "Save"
```

Repeat the `Grid ratio=4-8` block per topic group, separated by `Stack gap="xl"`.
Destructive actions go last in their own group with `Button variant="destructive"`
and a confirming `Dialog`. Confirmations use `ToastMessage type="success"`.
