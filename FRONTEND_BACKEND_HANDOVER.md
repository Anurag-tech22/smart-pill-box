# MedBox Care (Smart Pill Box) — Frontend-to-Backend Integration Handover Document

> **Document Scope & Status Legend**
> This document audits the **completed React + TypeScript frontend** in `smart-pill-box` and defines the **proposed backend, database, authentication, and IoT integration specifications** required to move from local demonstration data to a production system.
>
> - **[EXISTING FRONTEND]**: Implemented and verified in the current codebase using local demonstration data and React state.
> - **[PROPOSED BACKEND]**: Recommended backend/API/database/IoT architecture to be built in subsequent phases. **No backend code, API calls, database connections, or hardware integrations exist in this repository today.**

---

## 1. Frontend Architecture & Folder Structure **[EXISTING FRONTEND]**

### 1.1 Tech Stack & Build Configuration
Verified from `package.json`, `tsconfig.app.json`, `eslint.config.js`, and `vite.config.ts`:

| Layer | Technology / Version | Notes |
| --- | --- | --- |
| Framework | React `^19.3.1`, React DOM `^19.3.1` | Wrapped in `<StrictMode>` (`src/main.tsx`) |
| Language | TypeScript `~6.0.3` | `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noUnusedLocals`, `noUnusedParameters` |
| Bundler | Vite `^8.4.0` + `@vitejs/plugin-react` `^6.3.0` | Rolldown `codeSplitting` groups for `vendor-react`, `vendor-icons`, `vendor-recharts`, `vendor-charts-deps` |
| Styling | Tailwind CSS `^4.3.5` + `@tailwindcss/vite` `^4.3.5` | Design tokens in `src/index.css` (`@theme` navy, emerald, slate surfaces, shadows, print utilities) |
| Routing | React Router `^7.18.7` | `BrowserRouter` in `src/main.tsx`; route-level `React.lazy()` + `<Suspense>` in `src/App.tsx` |
| Icons & Charts | `lucide-react ^1.88.0`, `recharts ^3.11.3` | Used across overview, adherence, and reports modules |
| Linting | ESLint `^10.15.0` | Flat config with `typescript-eslint`, `react-hooks` v7, `react-refresh` |

### 1.2 Directory Structure

```text
Smart Pill Box/
├── index.html
├── package.json
├── eslint.config.js
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── vite.config.ts
├── public/
│   └── favicon.svg
└── src/
    ├── main.tsx                          # BrowserRouter mount
    ├── App.tsx                           # Lazy-loaded Caregiver & Patient route tree
    ├── index.css                         # Tailwind v4 @theme tokens & surface utilities
    ├── utils/
    │   └── cn.ts                         # Zero-dependency className joiner
    ├── config/
    │   └── navigation.ts                 # PORTAL_CONFIGS, CAREGIVER_NAV_ITEMS, PATIENT_NAV_ITEMS
    ├── context/
    │   ├── PatientPortalContext.tsx      # Shared local state provider for Patient Portal routes
    │   └── usePatientPortal.ts           # Context hook consumer
    ├── types/
    │   ├── adherence.ts
    │   ├── alert.ts
    │   ├── caregiver.ts
    │   ├── device.ts
    │   ├── medicine.ts
    │   ├── navigation.ts
    │   ├── patient.ts
    │   ├── patientPortal.ts
    │   └── schedule.ts
    ├── data/                             # Local demonstration datasets & pure calculations
    │   ├── adherenceLedgerMockData.ts
    │   ├── alertsMockData.ts
    │   ├── caregiverMockData.ts
    │   ├── devicesMockData.ts
    │   ├── medicinesMockData.ts
    │   ├── patientPortalMockData.ts
    │   ├── patientsMockData.ts
    │   └── schedulesMockData.ts
    ├── components/
    │   ├── ui/                           # Reusable primitives: Badge, Button, Card, StatCard, RouteLoadingFallback
    │   ├── layout/                       # AppShell, Sidebar, Header, PageContainer
    │   ├── caregiver/                    # AdherenceChartCard, MedicationActivityTable, MissedAlertsPanel, PatientOverviewList, PatientDetailModal
    │   ├── patients/                     # PatientDirectoryTable, PatientFormModal, PatientDetailDrawer, DeletePatientDialog
    │   ├── medicines/                    # MedicineDirectoryTable, MedicineFormModal, MedicineDetailDrawer, DeleteMedicineDialog
    │   ├── schedules/                    # ScheduleCalendar, ScheduleDirectoryTable, ScheduleFormModal, ScheduleDetailDrawer, DeleteScheduleDialog
    │   ├── adherence/                    # AdherenceAnalyticsGrid, PatientAdherenceTable, PatientAdherenceDrawer
    │   ├── reports/                      # ReportsChartsGrid, ReportDetailTable
    │   ├── alerts/                       # AlertsFeedCard, AlertDetailDrawer, DeleteAlertDialog, NotificationPreferencesModal
    │   ├── devices/                      # DeviceOverviewCard, DeviceDetailDrawer, DeviceFormModal, DeleteDeviceDialog
    │   └── patient/                      # ConfirmDoseModal, PatientMedicineDetailModal
    └── pages/
        ├── CaregiverOverviewPage.tsx
        ├── CaregiverPatientsPage.tsx
        ├── CaregiverMedicinesPage.tsx
        ├── CaregiverSchedulesPage.tsx
        ├── CaregiverAdherencePage.tsx
        ├── CaregiverReportsPage.tsx
        ├── CaregiverAlertsPage.tsx
        ├── CaregiverDevicesPage.tsx
        ├── PatientTodayPage.tsx
        ├── PatientInstructionsPage.tsx
        └── PatientHistoryPage.tsx
```

### 1.3 Layout & Shell Behavior **[EXISTING FRONTEND]**
- `AppShell` (`src/components/layout/AppShell.tsx`) receives `role: 'caregiver' | 'patient'`, manages mobile/tablet slide-over sidebar state (`Escape` key + backdrop close), scrolls to top on route changes, and renders `Sidebar`, sticky `Header`, and `<Outlet />`.
- `Header` (`src/components/layout/Header.tsx`) renders the active portal badge, active page title from `getActiveNavItem`, `Demonstration Data` badge, a one-click **Switch to Patient / Switch to Caregiver** button, and a mock notification preview popover linking to `/caregiver/alerts` or `/patient/today`.
- `Sidebar` (`src/components/layout/Sidebar.tsx`) and `Header` include `print:hidden` so browser printing (`window.print()`) prints clean report views.

---

## 2. Application Routes **[EXISTING FRONTEND]**

| Route | Role / Portal | Page Component | Purpose |
| --- | --- | --- | --- |
| `/` | Redirect | `Navigate` | Redirects to `/caregiver/overview` |
| `/caregiver` | Redirect | `Navigate` | Redirects to `/caregiver/overview` |
| `/caregiver/overview` | Caregiver | `CaregiverOverviewPage` | Daily care KPIs, 7-day Recharts bar chart, missed alerts, activity log, patient overview |
| `/caregiver/patients` | Caregiver | `CaregiverPatientsPage` | Patient directory, search/filter/sort, Add/Edit modal, detail drawer, delete confirmation |
| `/caregiver/medicines` | Caregiver | `CaregiverMedicinesPage` | Prescription inventory, category/status filters, Add/Edit modal, Pause/Resume, detail drawer |
| `/caregiver/schedules` | Caregiver | `CaregiverSchedulesPage` | Month/Week/Day calendar, 32 schedules directory, Add/Edit modal, slot completion |
| `/caregiver/adherence` | Caregiver | `CaregiverAdherencePage` | 4 Recharts analytics panels, eligible adherence table, patient adherence detail drawer |
| `/caregiver/reports` | Caregiver | `CaregiverReportsPage` | Date-range & patient filtered reports, 4 charts, detail table, CSV export, browser print |
| `/caregiver/alerts` | Caregiver | `CaregiverAlertsPage` | Category tabs, multi-filter alert feed, read/resolve/delete actions, local preferences modal |
| `/caregiver/devices` | Caregiver | `CaregiverDevicesPage` | Demo smart box grid, telemetry warnings, 7-compartment visual inspector, local simulations |
| `/patient` | Redirect | `Navigate` | Redirects to `/patient/today` |
| `/patient/today` | Patient | `PatientTodayPage` | Welcome header, daily progress bar, upcoming reminder, timeline, `Mark as Taken` confirmation |
| `/patient/instructions` | Patient | `PatientInstructionsPage` | Plain-language medicine guides, food timing, precautions, category filters, detail modal |
| `/patient/history` | Patient | `PatientHistoryPage` | 7-day summary strip, date/medicine/status filters, scheduled vs. event table, print & CSV |
| `*` | Fallback | `Navigate` | Redirects unknown routes to `/caregiver/overview` |

---

## 3. TypeScript Interfaces & Data Models **[EXISTING FRONTEND]**

All domain interfaces live under `src/types/` and follow `erasableSyntaxOnly` (union string literals rather than TypeScript `enum`).

### 3.1 Navigation (`src/types/navigation.ts`)
- `PortalRole`: `'caregiver' | 'patient'`
- `BadgeTone`: `'neutral' | 'emerald' | 'amber' | 'rose' | 'navy'`
- `NavItemConfig`: `{ id, label, path, description, section, icon, badge?, badgeTone?, end? }`
- `PortalConfig`: `{ role, label, shortLabel, subtitle, basePath, badgeLabel, personaName, personaInitials, personaMeta }`

### 3.2 Caregiver Overview (`src/types/caregiver.ts`)
- `DoseActivityStatus`: `'Taken' | 'Upcoming' | 'Missed'`
- `AlertSeverity`: `'Critical' | 'High' | 'Moderate'`
- `PatientCareStatus`: `'On Track' | 'Needs Attention' | 'Missed Today'`
- `StatTone`: `'navy' | 'emerald' | 'amber' | 'rose'`
- `WeeklyAdherencePoint`: `{ day, fullDay, adherence, taken, scheduled }`
- `MedicationActivityRecord`: `{ id, patientId, patientName, medicineName, dosage, compartment, scheduledTime, status, lastUpdated }`
- `MissedDoseAlert`: `{ id, patientId, patientName, medicineName, dosage, scheduledTime, delayLabel, severity, compartment }`
- `PatientOverviewRecord`: `{ id, name, initials, age, boxId, medicineCount, adherenceRate, status, primaryCondition, caregiverNote, medicines }`
- `DailyCareSnapshot`: `{ totalPatients, dosesScheduled, dosesTaken, missedDoses, overallAdherence, adherenceTrend, weeklyAdherence, activity, missedAlerts }`

### 3.3 Patients (`src/types/patient.ts`)
- `PatientStatus`: `'Active' | 'Needs Attention' | 'Inactive'`
- `PatientGender`: `'Female' | 'Male' | 'Non-binary' | 'Prefer not to say'`
- `PatientSortOption`: `'name-asc' | 'name-desc' | 'adherence-desc' | 'adherence-asc'`
- `AssignedMedicineItem`: `{ id, name, dosage, schedule, compartment }`
- `PatientDoseActivityItem`: `{ id, medicineName, scheduledTime, status: 'Taken' | 'Upcoming' | 'Missed', updatedAt }`
- `PatientMissedDoseItem`: `{ id, medicineName, dateLabel, scheduledTime, reason }`
- `PatientRecord`: `{ id, fullName, initials, age, gender, contactNumber, email, address, emergencyContact, notes, boxId, adherenceRate, status, assignedMedicines, todayActivity, recentMissedDoses }`
- `PatientFormValues`: `{ fullName, age: string, gender, contactNumber, email, address, emergencyContact, notes, status }`

### 3.4 Medicines (`src/types/medicine.ts`)
- `DosageForm`: `'Tablet' | 'Capsule' | 'Syrup'`
- `MedicineStatus`: `'Active' | 'Paused' | 'Completed'`
- `MedicineCategory`: `'Cardiovascular' | 'Endocrine' | 'Anticoagulant' | 'Lipid Control' | 'Gastrointestinal' | 'Supplement' | 'Antibiotic' | 'Respiratory' | 'Urology'`
- `MedicineSortOption`: `'name-asc' | 'name-desc' | 'start-desc' | 'start-asc'`
- `MedicineActivityEvent`: `{ id, dateLabel, scheduledTime, status: 'Taken' | 'Upcoming' | 'Missed' | 'Skipped', note }`
- `MedicineRecord`: `{ id, name, category, strength, dosageForm, patientId, doseAmount, frequency, scheduleSlots, instructions, startDate, endDate, status, attentionReason?, notes, compartment, recentActivity }`
- `MedicineFormValues`: form string equivalents + `status`

### 3.5 Schedules (`src/types/schedule.ts`)
- `ScheduleStatus`: `'Active' | 'Paused' | 'Completed'`
- `ScheduleFrequency`: `'Once daily' | 'Twice daily' | 'Three times daily' | 'Custom'`
- `WeekdayCode`: `'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'`
- `CalendarViewMode`: `'month' | 'week' | 'day'`
- `DoseOutcome`: `'Taken' | 'Upcoming' | 'Missed'`
- `CalendarEventStatus`: `'Taken' | 'Upcoming' | 'Missed' | 'Paused' | 'Completed'`
- `MedicationScheduleRecord`: `{ id, patientId, medicineId, doseAmount, frequency, times, daysOfWeek, startDate, endDate, instructions, reminderEnabled, status, todayOutcomes }`
- `CalendarScheduleEvent`: `{ eventId, scheduleId, slotIndex, dateIso, time24, timeLabel, patientId, patientName, patientInitials, medicineName, medicineStrength, doseAmount, frequency, eventStatus, scheduleStatus }`
- `ScheduleFormValues`: form input model

### 3.6 Adherence & Reports (`src/types/adherence.ts`)
- `AdherenceStatusTier`: `'Good' | 'Needs Attention' | 'Critical'`
- `DoseEventOutcome`: `'Taken' | 'Missed' | 'Held'`
- `DoseEventSource`: `'Compartment Sensor' | 'Caregiver Confirmed' | 'Window Elapsed' | 'Clinician Hold'`
- `ScheduledDoseSlot`: `{ id, patientId, medicineId, dateIso, weekIndex, timeWindow: 'Morning' | 'Afternoon' | 'Evening', scheduledTime, isFuture }`
- `DoseEventRecord`: `{ id, slotId, patientId, medicineId, dateIso, outcome, recordedAt, source, note }`
- `AdherenceSummaryMetrics`: `{ totalScheduledAll, eligibleScheduled, excludedFuture, takenCount, missedCount, heldCount, adherencePercent }`
- `PatientAdherenceSummary`: per-patient aggregate with `lastActivityLabel` and `status`
- `MedicineAdherenceBreakdown`: per patient-medicine pair aggregate
- `TrendPoint`: `{ label, fullLabel, adherencePercent, takenCount, eligibleCount, missedCount }`
- `ReportDatePreset`: `'7d' | '30d' | '8w' | 'custom'`

### 3.7 Alerts (`src/types/alert.ts`)
- `AlertCategory`: `'Missed Dose' | 'Upcoming Reminder' | 'Device Warning' | 'Low Battery' | 'System Notification'`
- `AlertSeverity`: `'Critical' | 'High' | 'Medium' | 'Low'`
- `AlertRecord`: `{ id, title, description, patientId?, medicineId?, deviceId?, dateLabel, timeLabel, category, severity, isRead, isResolved, recommendedAction }`
- `NotificationPreferences`: `{ missedDoseAlerts, upcomingReminders, deviceWarnings, lowBatteryWarnings, quietHoursEnabled, quietHoursStart, quietHoursEnd, soundEnabled }`

### 3.8 Devices (`src/types/device.ts`)
- `DeviceConnectionStatus`: `'Online' | 'Offline'`
- `WifiSignalStrength`: `'Strong' | 'Good' | 'Weak' | 'None'`
- `DeviceHealthStatus`: `'Normal' | 'Warning' | 'Critical'`
- `CompartmentSensorStatus`: `'Open' | 'Closed' | 'Unknown'`
- `DeviceActivityEventType`: `'Device connected' | 'Synchronization completed' | 'Compartment opened' | 'Battery warning' | 'Device disconnected'`
- `DeviceWarningType`: `'Low battery' | 'Offline device' | 'Weak Wi-Fi signal' | 'Synchronization overdue' | 'Unknown compartment sensor status'`
- `DeviceCompartment`: `{ compartmentNumber, medicineId, medicineName, medicineStrength, nextScheduledDose, sensorStatus }`
- `DeviceActivityLogItem`: `{ id, type, timestamp, detail }`
- `SmartPillBoxDevice`: `{ id, deviceId, deviceName, patientId, connectionStatus, batteryPercent, wifiSignal, wifiDbmLabel, firmwareVersion, lastSync, lastSeen, syncOverdue, compartments, activityLogs }`
- `DeviceFormValues`: form input model

### 3.9 Patient Portal (`src/types/patientPortal.ts`)
- `PatientDoseStatus`: `'Taken' | 'Upcoming' | 'Missed' | 'Held'`
- `FoodTimingRule`: `'With Meal' | 'Before Meal' | 'After Meal' | 'With Water (Anytime)'`
- `PatientTodayDose`: `{ id, medicineId, medicineName, dosage, doseAmount, compartment, scheduledTime, timeOfDay, instructions, foodTiming, status, recordedEventLabel, recordedAt? }`
- `PatientMedicineGuide`: `{ id, medicineName, strength, dosageForm, category, compartment, purpose, doseAmount, foodTiming, foodDetails, instructions, frequency, scheduledTimes, precautions, notes }`
- `PatientHistoryRecord`: `{ id, dateIso, dateLabel, scheduledTime, medicineId, medicineName, dosage, isFuture, scheduledWindowStatus, eventStatus, eventSource, recordedAt, eventNote }`

---

## 4. Mock Data Structures & Relationships **[EXISTING FRONTEND]**

### 4.1 Entity Relationship Overview

```text
INITIAL_PATIENTS (12 records, pat-arthur .. pat-grace, boxId SPB-01 .. SPB-12)
   ├──< INITIAL_MEDICINES (24 records, med-1 .. med-24; 2 per patient via patientId)
   │       └──< INITIAL_SCHEDULES (32 records, sch-1 .. sch-32; references patientId + medicineId)
   ├──< HISTORICAL_DOSE_SLOTS (1,248 eligible past slots + 36 future slots; references patientId + medicineId)
   │       └──1──0..1 HISTORICAL_DOSE_EVENTS (1,248 events via slotId; Taken=1,148, Missed=72, Held=28)
   ├──< INITIAL_ALERTS (18 records; optional patientId, medicineId, deviceId)
   └──< INITIAL_DEVICES (8 records, SPB-02..SPB-11; patientId nullable, 7 DeviceCompartments linked to medicines/schedules)
```

### 4.2 Dataset Inventory & Cross-Module Linkages
1. **`src/data/patientsMockData.ts`**: `INITIAL_PATIENTS` holds 12 patients (`10 Active`, `2 Needs Attention`; average adherence `92%`). Note: each `PatientRecord` embeds summary `assignedMedicines`, `todayActivity`, and `recentMissedDoses` arrays used by `PatientDetailDrawer`.
2. **`src/data/medicinesMockData.ts`**: `INITIAL_MEDICINES` holds 24 prescriptions (`18 Active`, `3 Paused`, `3 Completed`) keyed to `INITIAL_PATIENTS` via `patientId` (`getPatientMap()`).
3. **`src/data/schedulesMockData.ts`**: `INITIAL_SCHEDULES` holds 32 recurring schedules (`26 Active`, `3 Paused`, `3 Completed`) keyed to `patientId` and `medicineId`. The 26 `Active` schedules expand to **48** daily dose slots (`39 Taken`, `6 Upcoming`, `3 Missed`).
4. **`src/data/adherenceLedgerMockData.ts`**: `buildHistoricalLedger(todayIso)` generates `HISTORICAL_DOSE_SLOTS` (1,248 non-future eligible slots + 36 future `isFuture: true` slots) and `HISTORICAL_DOSE_EVENTS` (1,148 `Taken`, 72 `Missed`, 28 `Held`) separately. Pure helper `computeAdherenceSummary` enforces `takenCount / eligibleScheduled = 1148 / 1248 = 92%` with future slots excluded.
5. **`src/data/alertsMockData.ts`**: `INITIAL_ALERTS` (18 alerts across 5 categories) and `DEFAULT_NOTIFICATION_PREFERENCES`.
6. **`src/data/devicesMockData.ts`**: `INITIAL_DEVICES` (8 smart pill boxes) calls `buildCompartmentsForPatient(patientId)` to populate 7 compartments from `INITIAL_MEDICINES` and `INITIAL_SCHEDULES`, and dynamically computes `getDeviceWarnings` and `getDeviceHealthStatus`.
7. **`src/data/caregiverMockData.ts`**: `TODAY_CARE_SNAPSHOT`, `PATIENT_OVERVIEW_LIST` (6 highlighted patients), `WEEKLY_ADHERENCE_SERIES`, and `getSnapshotForDate(selectedIso, todayIso)` for the Overview page.
8. **`src/data/patientPortalMockData.ts`**: Scoped to `ACTIVE_DEMO_PATIENT_ID = 'pat-arthur'` (Arthur Jenkins, `#SPB-04`). `INITIAL_PATIENT_TODAY_DOSES` mirrors Arthur's `todayActivity` (`4` doses: `2 Taken`, `1 Upcoming`, `1 Missed`), `PATIENT_MEDICINE_GUIDES` documents his 4 medicines, and `buildPatientHistoricalRecords()` reads Arthur's `HISTORICAL_DOSE_SLOTS` & `HISTORICAL_DOSE_EVENTS`.

> **Important Handover Note:** Currently, `caregiverMockData.ts` (`TODAY_CARE_SNAPSHOT`) and `PatientRecord.assignedMedicines` (which gives Arthur 4 meds, whereas `INITIAL_MEDICINES` assigns 2 meds per patient = 24 total) are static mock files. When migrating to a real backend, **Patients, Medicines, Schedules, DoseSlots, and DoseEvents should be normalized into single-source relational tables/collections**, with Overview and Patient Portal views querying the unified records.

---

## 5. Frontend Operations Requiring Backend Support

| Module | User Operation **[EXISTING FRONTEND]** | Required Backend Support **[PROPOSED BACKEND]** |
| --- | --- | --- |
| Overview (`/caregiver/overview`) | Change date, view KPIs, view 7-day trend, mark dose taken, acknowledge missed alert, inspect patient, log reminder | Date-scoped care summary query, manual dose-event logging, alert acknowledgement mutation, reminder dispatch log |
| Patients (`/caregiver/patients`) | Search/filter/sort directory, view profile drawer, add patient, edit patient, delete/deactivate patient | Paginated/filtered patient CRUD, server-side validation, patient detail aggregation (active meds + today slots + missed logs) |
| Medicines (`/caregiver/medicines`) | Search/filter/sort, add prescription, edit prescription, pause/resume, delete prescription | Prescription CRUD scoped to `patientId`, status transition (`Active` ↔ `Paused`), schedule/compartment validation |
| Schedules (`/caregiver/schedules`) | View Month/Week/Day calendar, add schedule (patient-filtered medicines), edit, pause/resume, mark slot taken, delete | Recurring schedule CRUD, calendar expansion endpoint by `[start, end]`, slot dose-event logging |
| Adherence (`/caregiver/adherence`) | View 7d/8w trends, dose distribution, patient comparison, search/filter/sort table, inspect patient drawer | Aggregation queries separating `ScheduledDoseSlot` vs `DoseEvent`, per-patient & per-medicine breakdown endpoints |
| Reports (`/caregiver/reports`) | Filter by date preset/custom range + patient + search, view 4 charts & table, export CSV, print | Filtered report query endpoint + optional server-side CSV export endpoint for large datasets |
| Alerts (`/caregiver/alerts`) | Category/severity/read/resolved filters, mark read/unread, mark all read, resolve/reopen, delete, save preferences | Persistent alert inbox CRUD, bulk mark-read endpoint, caregiver notification preference persistence |
| Devices (`/caregiver/devices`) | Search/filter devices, inspect 7 compartments, add/edit/remove device, assign/unassign patient, view activity logs | Device registry CRUD, patient pairing/unpairing, live/latest device telemetry + 7-compartment readout, telemetry audit log |
| Patient Portal (`/patient/*`) | View today's schedule, confirm `Mark as Taken`, view medicine instructions, filter/export/print dose history | Authenticated patient-scoped endpoints: today's slots, patient dose confirmation event, medicine guides, dose history query |

---

## 6. Expected API Endpoints **[PROPOSED BACKEND]**

Base prefix recommendation: `/api/v1` (JSON over HTTPS).

| Domain | Method & Path | Purpose |
| --- | --- | --- |
| **Auth** | `POST /api/v1/auth/login` | Caregiver / Patient sign-in (returns token or sets HttpOnly cookie) |
| **Auth** | `POST /api/v1/auth/logout` | Invalidate session / refresh token |
| **Auth** | `GET /api/v1/auth/me` | Return authenticated user profile & `role` (`caregiver` \| `patient`) |
| **Overview** | `GET /api/v1/caregiver/overview?date=YYYY-MM-DD` | Daily KPIs, 7-day trend, today's activity, missed alerts, compact patient list |
| **Overview** | `POST /api/v1/caregiver/patients/:patientId/reminders` | Log or dispatch caregiver follow-up reminder |
| **Patients** | `GET /api/v1/patients` | List patients (`search`, `status`, `sort`, `page`, `limit`) + summary counts |
| **Patients** | `GET /api/v1/patients/:patientId` | Full patient profile, adherence, medicines, today activity, recent missed doses |
| **Patients** | `POST /api/v1/patients` | Create patient record |
| **Patients** | `PATCH /api/v1/patients/:patientId` | Update patient record |
| **Patients** | `DELETE /api/v1/patients/:patientId` | Soft-delete or archive patient record |
| **Medicines** | `GET /api/v1/medicines` | List medicines (`search`, `status`, `category`, `patientId`, `sort`) + summary counts |
| **Medicines** | `GET /api/v1/medicines/:medicineId` | Full medicine details, assigned patient, schedule summary, recent activity |
| **Medicines** | `POST /api/v1/medicines` | Create prescription assigned to a patient |
| **Medicines** | `PATCH /api/v1/medicines/:medicineId` | Update prescription details or status (`Active`, `Paused`, `Completed`) |
| **Medicines** | `DELETE /api/v1/medicines/:medicineId` | Archive / delete prescription |
| **Schedules** | `GET /api/v1/schedules` | List recurring schedules (`search`, `status`, `patientId`) + today counts |
| **Schedules** | `GET /api/v1/schedules/calendar?start=YYYY-MM-DD&end=YYYY-MM-DD` | Expanded calendar dose events across date range |
| **Schedules** | `POST /api/v1/schedules` | Create recurring medication schedule |
| **Schedules** | `PATCH /api/v1/schedules/:scheduleId` | Update schedule times, days, dates, status, or reminders |
| **Schedules** | `DELETE /api/v1/schedules/:scheduleId` | Delete / archive schedule |
| **Dose Actions** | `POST /api/v1/dose-slots/:slotId/events` | Record manual dose event (`Taken`, `Missed`, `Held`) by caregiver or patient |
| **Adherence** | `GET /api/v1/adherence/summary` | Overall metrics (`eligibleScheduled`, `excludedFuture`, `takenCount`, `missedCount`, `adherencePercent`), 7d & 8w trends, patient table |
| **Adherence** | `GET /api/v1/adherence/patients/:patientId` | Patient-specific medicine breakdown, 7-day timeline, recent events, missed history |
| **Reports** | `GET /api/v1/reports/adherence?start=...&end=...&patientId=...&search=...` | Report metrics, time series, missed-by-window analysis, patient-medicine rows |
| **Reports** | `GET /api/v1/reports/adherence/export?format=csv&...` | Optional server-generated CSV download |
| **Alerts** | `GET /api/v1/alerts` | List alerts (`category`, `severity`, `read`, `resolved`, `search`) + counts |
| **Alerts** | `PATCH /api/v1/alerts/:alertId` | Update `isRead` or `isResolved` |
| **Alerts** | `POST /api/v1/alerts/mark-all-read` | Mark all caregiver alerts as read |
| **Alerts** | `DELETE /api/v1/alerts/:alertId` | Dismiss / delete alert |
| **Alerts** | `GET /api/v1/alerts/preferences` & `PUT /api/v1/alerts/preferences` | Read / save caregiver notification preferences |
| **Devices** | `GET /api/v1/devices` | List registered smart pill boxes (`search`, `connectionStatus`, `health`) |
| **Devices** | `GET /api/v1/devices/:deviceId` | Device telemetry, 7-compartment status, derived warnings, activity logs |
| **Devices** | `POST /api/v1/devices` | Register new smart pill box |
| **Devices** | `PATCH /api/v1/devices/:deviceId` | Edit device metadata or assign/unassign `patientId` |
| **Devices** | `DELETE /api/v1/devices/:deviceId` | Decommission / remove device |
| **Patient Portal** | `GET /api/v1/patient/today` | Authenticated patient's today doses, progress, upcoming reminders |
| **Patient Portal** | `GET /api/v1/patient/medicines` | Authenticated patient's active medicines + food/precaution guides |
| **Patient Portal** | `GET /api/v1/patient/history?start=...&end=...&medicineId=...&status=...` | Authenticated patient's scheduled windows + recorded dose events |
| **IoT Ingestion** | `POST /api/v1/iot/devices/:deviceId/telemetry` | ESP32 heartbeat (battery, Wi-Fi RSSI, firmware, 7 compartment states) |
| **IoT Ingestion** | `POST /api/v1/iot/devices/:deviceId/events/batch` | ESP32 live + SD-card buffered compartment open/close event batch |
| **IoT Sync** | `GET /api/v1/iot/devices/:deviceId/schedule-manifest` | ESP32 fetches active compartment schedule rules & reminder times |

---

## 7. Endpoint Contracts: HTTP Methods & Sample JSON **[PROPOSED BACKEND]**

Standard error response envelope recommended across all endpoints:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "End date cannot be earlier than start date.",
    "fields": { "endDate": "Must be on or after 2026-12-07" }
  }
}
```

### 7.1 Overview
- **`GET /api/v1/caregiver/overview?date=2026-12-07`**
  ```json
  {
    "date": "2026-12-07",
    "stats": {
      "totalPatients": 12,
      "dosesScheduled": 48,
      "dosesTaken": 39,
      "missedDoses": 3
    },
    "overallAdherence": 92,
    "adherenceTrend": "+2.4% vs last week",
    "weeklyAdherence": [
      { "day": "Mon", "fullDay": "Monday", "adherence": 94, "taken": 45, "scheduled": 48 }
    ],
    "activity": [
      {
        "id": "slot-101",
        "patientId": "pat-arthur",
        "patientName": "Arthur Jenkins",
        "medicineName": "Lisinopril",
        "dosage": "10 mg",
        "compartment": "Slot A1",
        "scheduledTime": "08:00 AM",
        "status": "Missed",
        "lastUpdated": "2026-12-07T08:45:00Z"
      }
    ],
    "missedAlerts": [
      {
        "id": "alrt-1",
        "patientId": "pat-margaret",
        "patientName": "Margaret Chen",
        "medicineName": "Warfarin 5 mg",
        "dosage": "5 mg",
        "scheduledTime": "08:30 AM",
        "delayLabel": "Overdue 45 min",
        "severity": "Critical",
        "compartment": "Slot B1"
      }
    ]
  }
  ```

### 7.2 Patients
- **`POST /api/v1/patients`**
  - Request:
    ```json
    {
      "fullName": "Dorothy Alvarez",
      "age": 72,
      "gender": "Female",
      "contactNumber": "(555) 019-4820",
      "email": "dorothy.alvarez@example.com",
      "address": "210 Cedar St, Brookline",
      "emergencyContact": "Luis Alvarez (Son) · (555) 019-9110",
      "notes": "Prefers morning chime reminder."
    }
    ```
  - Response (`201 Created`):
    ```json
    {
      "id": "pat-dorothy",
      "fullName": "Dorothy Alvarez",
      "initials": "DA",
      "age": 72,
      "gender": "Female",
      "contactNumber": "(555) 019-4820",
      "email": "dorothy.alvarez@example.com",
      "address": "210 Cedar St, Brookline",
      "emergencyContact": "Luis Alvarez (Son) · (555) 019-9110",
      "notes": "Prefers morning chime reminder.",
      "boxId": null,
      "adherenceRate": 100,
      "status": "Active"
    }
    ```
- **`PATCH /api/v1/patients/:patientId`** (partial update of profile or `status: 'Active' | 'Needs Attention' | 'Inactive'`) → `200 OK` updated `PatientRecord`.
- **`DELETE /api/v1/patients/:patientId`** → `204 No Content` (or `200 OK` `{ "deleted": true, "id": "pat-dorothy" }`).

### 7.3 Medicines
- **`POST /api/v1/medicines`**
  - Request:
    ```json
    {
      "name": "Metoprolol",
      "category": "Cardiovascular",
      "strength": "25 mg",
      "dosageForm": "Tablet",
      "patientId": "pat-arthur",
      "doseAmount": "1 tablet",
      "frequency": "Once daily",
      "instructions": "Take with breakfast and water.",
      "startDate": "2026-12-07",
      "endDate": "2027-06-07",
      "notes": "Monitor resting heart rate."
    }
    ```
  - Response (`201 Created`):
    ```json
    {
      "id": "med-25",
      "name": "Metoprolol",
      "category": "Cardiovascular",
      "strength": "25 mg",
      "dosageForm": "Tablet",
      "patientId": "pat-arthur",
      "doseAmount": "1 tablet",
      "frequency": "Once daily",
      "scheduleSlots": ["08:00 AM"],
      "instructions": "Take with breakfast and water.",
      "startDate": "2026-12-07",
      "endDate": "2027-06-07",
      "status": "Active",
      "notes": "Monitor resting heart rate.",
      "compartment": "Slot A2"
    }
    ```
- **`PATCH /api/v1/medicines/:medicineId`** (includes pausing/resuming `{ "status": "Paused" }`) → `200 OK`.

### 7.4 Schedules & Calendar
- **`POST /api/v1/schedules`**
  - Request:
    ```json
    {
      "patientId": "pat-arthur",
      "medicineId": "med-1",
      "doseAmount": "1 tablet",
      "frequency": "Twice daily",
      "times": ["08:00", "20:00"],
      "daysOfWeek": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      "startDate": "2026-12-07",
      "endDate": "2027-03-31",
      "instructions": "Take with a full glass of water.",
      "reminderEnabled": true
    }
    ```
  - Response (`201 Created`): returns created `MedicationScheduleRecord` with `"status": "Active"` and generated upcoming slots.
- **`GET /api/v1/schedules/calendar?start=2026-12-01&end=2026-12-31`** → returns `{ "events": CalendarScheduleEvent[] }`.

### 7.5 Adherence & Reports
- **`GET /api/v1/adherence/summary`**
  - Response (`200 OK`):
    ```json
    {
      "summary": {
        "totalScheduledAll": 1284,
        "eligibleScheduled": 1248,
        "excludedFuture": 36,
        "takenCount": 1148,
        "missedCount": 72,
        "heldCount": 28,
        "adherencePercent": 92
      },
      "dailyTrend": [],
      "weeklyTrend": [],
      "patients": []
    }
    ```
- **`GET /api/v1/reports/adherence?start=2026-10-13&end=2026-12-07&patientId=pat-arthur`** → returns `{ "summary": AdherenceSummaryMetrics, "timeSeries": TrendPoint[], "missedByWindow": [], "rows": MedicineAdherenceBreakdown[] }`.

### 7.6 Alerts & Preferences
- **`PATCH /api/v1/alerts/:alertId`**
  - Request: `{ "isRead": true, "isResolved": true }`
  - Response (`200 OK`): updated `AlertRecord`.
- **`PUT /api/v1/alerts/preferences`**
  - Request & Response: `NotificationPreferences` JSON object.

### 7.7 Devices & Compartments
- **`POST /api/v1/devices`**
  - Request:
    ```json
    {
      "deviceId": "SPB-14",
      "deviceName": "Harold's Kitchen Pill Box",
      "patientId": "pat-harold",
      "firmwareVersion": "v2.4.1"
    }
    ```
  - Response (`201 Created`): returns `SmartPillBoxDevice` with initialized 7 `compartments` and initial registration log.
- **`PATCH /api/v1/devices/:deviceId`** (assign/unassign `{ "patientId": null }` or `"pat-harold"`, update `deviceName`) → `200 OK`.

### 7.8 Patient Dose Actions
- **`GET /api/v1/patient/today`** → returns `{ "patient": {...}, "doses": PatientTodayDose[], "summary": { "total": 4, "taken": 2, "upcoming": 1, "missed": 1 } }`.
- **`POST /api/v1/dose-slots/:slotId/events`**
  - Request:
    ```json
    {
      "outcome": "Taken",
      "source": "Patient Confirmed",
      "clientTimestamp": "2026-12-07T19:02:15Z",
      "idempotencyKey": "pt-dose-4-2026-12-07",
      "note": "Confirmed by patient in Patient Portal"
    }
    ```
  - Response (`201 Created`):
    ```json
    {
      "eventId": "evt-9041",
      "slotId": "pt-dose-4",
      "outcome": "Taken",
      "source": "Patient Confirmed",
      "recordedAt": "2026-12-07T19:02:15Z"
    }
    ```

---

## 8. Authentication & Authorization Requirements **[PROPOSED BACKEND]**

Currently, **there is no authentication** (`Header.tsx` and `Sidebar.tsx` allow switching freely between Caregiver and Patient UIs for demonstration). For production:

1. **Role-Based Access Control (RBAC):**
   - `caregiver` role: Access to `/caregiver/*` endpoints for assigned patients/clinic scope; can create/edit/pause/delete patients, medicines, schedules, alerts, and devices.
   - `patient` role: Strictly scoped to `/api/v1/patient/*` and `POST /api/v1/dose-slots/:slotId/events` **only for slots where `slot.patientId === auth.user.patientId`**. Patients must never read or mutate another patient's data or caregiver-only routes.
   - `device` credential (API key / mTLS / per-device HMAC secret): Restricted solely to `/api/v1/iot/devices/:deviceId/*` endpoints matching the authenticated `deviceId`.
2. **Session & Token Handling:**
   - Prefer `HttpOnly`, `Secure`, `SameSite=Lax` session/refresh cookies paired with short-lived JWT access tokens (or opaque server sessions).
   - Never store sensitive PII or secrets in `localStorage`.
3. **Frontend Route Guards (to be added during auth integration):**
   - Wrap `/caregiver/*` and `/patient/*` in `<RequireAuth allowedRoles={['caregiver']} />` and `<RequireAuth allowedRoles={['patient']} />`.
   - Remove or gate the one-click Caregiver ↔ Patient header switcher to development/admin preview accounts only.

---

## 9. Smart Pill Box IoT Device Communication **[PROPOSED BACKEND]**

### 9.1 Connectivity & Sync Protocol
- **Device-to-Backend Transport:** HTTPS REST over TLS 1.2+ (or MQTT over TLS bridged to backend ingestion workers) from the ESP32 controller.
- **Heartbeat / Telemetry (`POST /api/v1/iot/devices/:deviceId/telemetry`):** Sent every 5–15 minutes with battery %, Wi-Fi RSSI (dBm), firmware version, SD-card queue depth, and current 7-compartment Reed/Hall/IR sensor readings (`Open` | `Closed` | `Unknown`).
- **Offline / SD Card Batch Sync (`POST /api/v1/iot/devices/:deviceId/events/batch`):** When Wi-Fi drops, ESP32 buffers timestamped compartment events to local SD card/flash and uploads them in chronological batches with unique `eventUuid` idempotency keys upon reconnection.
- **Schedule Manifest Pull (`GET /api/v1/iot/devices/:deviceId/schedule-manifest`):** ESP32 polls (or receives wake-sync push) when caregiver edits/pauses schedules so onboard RTC alarms, LEDs, and buzzers stay synchronized.

### 9.2 Sample Device Telemetry & Event Batch Payloads
```json
// POST /api/v1/iot/devices/SPB-04/telemetry
{
  "deviceId": "SPB-04",
  "firmwareVersion": "v2.4.1",
  "batteryPercent": 21,
  "wifiRssiDbm": -54,
  "sentAt": "2026-12-07T09:05:00Z",
  "compartments": [
    { "compartmentNumber": 1, "sensorStatus": "Closed" },
    { "compartmentNumber": 2, "sensorStatus": "Open" }
  ]
}
```

```json
// POST /api/v1/iot/devices/SPB-04/events/batch
{
  "deviceId": "SPB-04",
  "events": [
    {
      "idempotencyKey": "spb04-20261207-081102-c2",
      "compartmentNumber": 2,
      "eventType": "COMPARTMENT_OPENED",
      "occurredAt": "2026-12-07T08:11:02Z",
      "bufferedOffline": false
    }
  ]
}
```

### 9.3 Device Rules & Thresholds
- **Debounce Validation:** Ignore rapid lid-bounce transitions shorter than a configured debounce threshold (e.g., `< 2–3 seconds`) to prevent false sensor triggers (matching the `Lid Sensor Calibration Warning` scenario modeled in `alertsMockData.ts`).
- **Offline & Sync-Overdue Detection:** Backend background scheduler marks a device `Offline` if `now - lastSeen > heartbeatTimeout` (e.g., 30 min) and raises a `Device Warning` alert if `syncOverdue` exceeds threshold.
- **Low Battery Escalation:** Trigger `Low Battery` alert at `< 25%` (`Medium`/`High`) and `Critical` at `< 15%`.
- **Clinical Accuracy Policy:** Compartment-open events must be stored as `source: 'Compartment Sensor'` **access events**, never labeled as proof of swallowing/ingestion.

---

## 10. Current Local State vs. Required Persistent Storage

| Store Location **[EXISTING FRONTEND]** | Ephemeral UI State (Keep Local) | Domain State Requiring Backend Persistence **[PROPOSED BACKEND]** |
| --- | --- | --- |
| `CaregiverOverviewPage.tsx` | `selectedDate`, `searchQuery`, `statusFilter`, `activityPatientId`, `inspectedPatient` | `manuallyTakenByDate`, `acknowledgedAlertIds`, `remindedPatientIds`, aggregated daily overview snapshots |
| `CaregiverPatientsPage.tsx` | `searchQuery`, `statusFilter`, `sortOption`, `selectedPatientId`, `formModal`, `deleteTarget`, `feedbackBanner` | `patients` (`INITIAL_PATIENTS`) |
| `CaregiverMedicinesPage.tsx` | `searchQuery`, `statusFilter`, `categoryFilter`, `sortOption`, `selectedMedicineId`, `formModal`, `deleteTarget` | `medicines` (`INITIAL_MEDICINES`) |
| `CaregiverSchedulesPage.tsx` | `viewMode`, `focusDate`, `searchQuery`, `statusFilter`, `selectedDetail`, `formModal`, `deleteTarget` | `schedules` (`INITIAL_SCHEDULES`) and per-slot `todayOutcomes` |
| `CaregiverAdherencePage.tsx` | `searchQuery`, `statusFilter`, `sortOption`, `selectedPatientId` | Historical `ScheduledDoseSlot` & `DoseEventRecord` ledger (`adherenceLedgerMockData.ts`) |
| `CaregiverReportsPage.tsx` | `datePreset`, `customStart`, `customEnd`, `patientFilter`, `searchQuery`, `exportMessage` | Queryable historical slot/event store backing report calculations |
| `CaregiverAlertsPage.tsx` | `categoryFilter`, `searchQuery`, `severityFilter`, `readFilter`, `resolvedFilter`, `selectedAlertId`, `prefsModalState` | `alerts` (`INITIAL_ALERTS`) and `preferences` (`NotificationPreferences`) |
| `CaregiverDevicesPage.tsx` | `searchQuery`, `connectionFilter`, `healthFilter`, `selectedDeviceId`, `formModal`, `deleteTarget` | `devices` (`INITIAL_DEVICES`), compartment assignments, telemetry history, activity logs |
| `PatientPortalContext.tsx` | Modal/filter state in `PatientTodayPage`, `PatientInstructionsPage`, `PatientHistoryPage` | `todayDoses`, `historyRecords`, and `markDoseAsTaken` mutations |
| `Header.tsx` | `noticesOpen` | `readIds` (backed by real user alerts endpoint) |

---

## 11. Recommended Backend Integration Sequence **[PROPOSED BACKEND]**

1. **Step 1 — Database Schema & Auth Foundation:**
   - Provision relational tables (`users`, `patients`, `medicines`, `schedules`, `scheduled_dose_slots`, `dose_events`, `devices`, `device_compartments`, `device_logs`, `alerts`, `notification_preferences`).
   - Implement Caregiver/Patient authentication, RBAC middleware, and frontend login/session context.
2. **Step 2 — Core Registry CRUD (Patients, Medicines, Schedules):**
   - Replace `INITIAL_PATIENTS`, `INITIAL_MEDICINES`, and `INITIAL_SCHEDULES` in `CaregiverPatientsPage`, `CaregiverMedicinesPage`, and `CaregiverSchedulesPage` with API data fetching + optimistic/loading/error states.
   - Generate `ScheduledDoseSlot` records server-side whenever schedules are created or updated.
3. **Step 3 — Dose Events, Adherence Engine & Reports:**
   - Implement `POST /api/v1/dose-slots/:slotId/events` and server-side adherence aggregation (`AdherenceAnalyticsGrid`, `CaregiverAdherencePage`, `CaregiverReportsPage`).
4. **Step 4 — Patient Portal & Caregiver Overview Unification:**
   - Replace `PatientPortalContext` and `caregiverMockData.ts` with live queries so marking a dose taken in `/patient/today` immediately reflects in `/patient/history`, `/caregiver/overview`, and `/caregiver/adherence`.
5. **Step 5 — IoT Ingestion, Missed-Dose Scheduler & Alerts:**
   - Stand up ESP32 telemetry & SD-card batch ingestion endpoints, automated missed-dose window evaluator (background cron/queue), and persistent alert generation + preferences (`CaregiverAlertsPage`, `CaregiverDevicesPage`).

---

## 12. Validation, Security & Data Consistency Requirements **[PROPOSED BACKEND]**

1. **Adherence Calculation Invariants:**
   - **Separation of schedule and event:** Scheduled slots must live in `scheduled_dose_slots` and actual confirmations/sensor triggers in `dose_events`. Never mark a scheduled dose as `Taken` automatically when its time passes.
   - **Future-dose exclusion:** Filter out `scheduled_at > now` (`isFuture`) from eligible denominators (`adherence = taken / eligible_scheduled`).
   - **Clinical representation:** Label sensor-logged doses as compartment access events (`Compartment Sensor`), never claiming verification of ingestion/swallowing.
2. **Input & State Validation (Mirroring Frontend Rules):**
   - Patients: `fullName` (>= 2 chars), `age` (integer `1..120`), valid `email`, phone (>= 7 digits), `address` (>= 5 chars), `emergencyContact` (>= 3 chars).
   - Medicines & Schedules: `endDate >= startDate`, `patientId` must exist, `medicineId` must belong to `patientId`, at least 1 valid `HH:mm` time slot and 1 weekday code.
   - Devices: unique normalized `deviceId` (e.g., `SPB-14`), `batteryPercent` clamped `0..100`, valid 1–7 compartment mapping without overwriting conflicting active assignments silently.
3. **Security & Privacy:**
   - Treat patient names, contacts, addresses, emergency contacts, and medication lists as sensitive healthcare PII: enforce TLS everywhere, strict tenant/patient authorization checks, parameterized queries, rate limiting, and explicit CORS allowlists.
   - Never trust client-supplied `patientId` on Patient Portal endpoints—always derive from the authenticated session.
   - Sanitize any CSV export values against formula injection (prefixing leading `=`, `+`, `-`, `@` if needed in server exports).
4. **Idempotency & Timezone Safety:**
   - Require `idempotencyKey` on IoT compartment event batches and manual dose-taken actions to prevent duplicate `Taken` events on network retries or SD card resyncs.
   - Store all timestamps in UTC (`TIMESTAMPTZ`) alongside the patient's IANA timezone (e.g., `America/New_York`) so daily dose windows (`08:00 AM`) and midnight boundaries evaluate accurately across Caregiver, Patient, and ESP32 RTC clocks.
