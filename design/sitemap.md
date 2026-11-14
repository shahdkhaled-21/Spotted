# Sitemap

```mermaid
flowchart TD
  APP["Spotted (AppHeader on every screen)"]
  APP --> EXP["Explore  /"]
  APP --> LOG["Login and sign-up  /login, /signup"]
  APP --> SAV["Saved  /saved  (login required)"]
  APP --> NF["Page not found  *"]
  EXP --> PRO["Place profile  /place/:id"]
  EXP --> CMP["Compare  /compare?ids="]
  PRO --> CMP
  SAV --> SP["Tab: saved places  ?tab=places"]
  SAV --> SC["Tab: saved comparisons  ?tab=comparisons"]
  PRO -.-> DLG1["Dialog: AuthDialog"]
  PRO -.-> DLG2["Dialog: CrowdReportDialog"]
  CMP -.-> DLG1
```

Solid lines are pages. Dotted lines are dialogs on top of the current page.
