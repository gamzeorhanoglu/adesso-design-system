# Recipe: form

Container `narrow`, one column, generous spacing.

```
TopNavigation
Section surface=base spacing=lg aria-labelledby=<h1 id>
  Container size=narrow
  Stack gap=lg
  ├─ Stack gap=xs: Breadcrumb · Text heading-xl as=h1 · Text body-lg-regular (purpose, time to complete)
  ├─ Stepper steps=[…] currentStep=n            (multi-step only, 3–5 steps)
  ├─ Group × n: Stack gap=md
  │  ├─ Text heading-xs as=h2 "<group title>"
  │  ├─ Grid columns=2 gap=md: Input × 2 (paired short fields: first/last name, city/postcode)
  │  ├─ Input / Dropdown / DatePicker / TextArea (full width fields)
  │  └─ SelectionGroup or SwitchGroup (choices, consent)
  ├─ NotificationMessage (only for a form-level error or important notice)
  └─ Stack direction=horizontal justify=between: Button ghost "Back"/"Cancel" · Button primary "<verb>"
Section surface=surface spacing=sm → Text body-sm-regular help/contact line
Footer
```

Every field has a real `label`, `supportingText` where the format is not obvious,
and an example `errorMessage` only in error-state demos.
