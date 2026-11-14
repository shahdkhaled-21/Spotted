# Screen-to-screen navigation

```mermaid
flowchart LR
  EXP["Explore"] -->|"Select a place"| PRO["Place profile"]
  EXP -->|"Open comparison, 2 to 3 places"| CMP["Compare"]
  PRO -->|"Back to results, filters kept"| EXP
  PRO -->|"Open comparison, 2 to 3 places"| CMP
  CMP -->|"Back to results, filters kept"| EXP
  CMP -->|"View profile"| PRO
  CMP -->|"Add a place"| EXP

  PRO -->|"Save place"| Q1{"Logged in?"}
  Q1 -->|"No"| AUTH["AuthDialog"]
  AUTH -->|"Log in, action resumes"| PRO
  AUTH -->|"Sign up instead"| LOG["Login and sign-up page"]
  Q1 -->|"Yes"| PRO

  PRO -->|"Report crowd level"| Q2{"Logged in?"}
  Q2 -->|"No"| AUTH
  Q2 -->|"Yes"| CRD["CrowdReportDialog"]
  CRD -->|"Send or cancel"| PRO

  CMP -->|"Save comparison"| Q3{"Logged in?"}
  Q3 -->|"No"| AUTH
  Q3 -->|"Yes"| CMP

  HDR["Header: Log in"] --> LOG
  LOG -->|"Success, goes to next or Explore"| EXP
  HDR2["Header: user menu, Saved"] --> SAV["Saved"]
  SAV -->|"Guest is sent to login, next=/saved"| LOG
  SAV -->|"View place"| PRO
  SAV -->|"Open comparison"| CMP
  SAV -->|"Add to compare"| EXP
```

This matches the flow in `requirements.md` Section 1.7: after login the interrupted action resumes and the user stays on the same screen.
