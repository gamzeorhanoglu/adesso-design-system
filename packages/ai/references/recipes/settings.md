# Recipe: settings

App shell or TopNavigation; container `default`; tabs or a side list for topics.

```
Section as=main surface=base spacing=md aria-label="Settings"
  Container size=default
  Stack gap=lg
  ├─ Text heading-xl as=h1 "Settings"
  ├─ TabGroup variant=primary items=[Profile, Notifications, Security, Billing]
  └─ Grid ratio=4-8 gap=lg
     ├─ Stack gap=xs: Text heading-xs as=h2 "<topic>" · Text body-sm-regular (what this controls)
     └─ Stack gap=md: Input/Dropdown/SwitchGroup rows · Stack direction=horizontal justify=end: Button primary "Save"
```

Repeat the `Grid ratio=4-8` block per topic group, separated by `Stack gap="xl"`.
Destructive actions go last in their own group with `Button variant="destructive"`
and a confirming `Dialog`. Confirmations use `ToastMessage type="success"`.
