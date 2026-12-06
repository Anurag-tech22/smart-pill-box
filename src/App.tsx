import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { RouteLoadingFallback } from './components/ui/RouteLoadingFallback'
import { PatientPortalProvider } from './context/PatientPortalContext'

const CaregiverOverviewPage = lazy(() =>
  import('./pages/CaregiverOverviewPage').then((m) => ({
    default: m.CaregiverOverviewPage,
  })),
)
const CaregiverPatientsPage = lazy(() =>
  import('./pages/CaregiverPatientsPage').then((m) => ({
    default: m.CaregiverPatientsPage,
  })),
)
const CaregiverMedicinesPage = lazy(() =>
  import('./pages/CaregiverMedicinesPage').then((m) => ({
    default: m.CaregiverMedicinesPage,
  })),
)
const CaregiverSchedulesPage = lazy(() =>
  import('./pages/CaregiverSchedulesPage').then((m) => ({
    default: m.CaregiverSchedulesPage,
  })),
)
const CaregiverAdherencePage = lazy(() =>
  import('./pages/CaregiverAdherencePage').then((m) => ({
    default: m.CaregiverAdherencePage,
  })),
)
const CaregiverAlertsPage = lazy(() =>
  import('./pages/CaregiverAlertsPage').then((m) => ({
    default: m.CaregiverAlertsPage,
  })),
)
const CaregiverReportsPage = lazy(() =>
  import('./pages/CaregiverReportsPage').then((m) => ({
    default: m.CaregiverReportsPage,
  })),
)
const CaregiverDevicesPage = lazy(() =>
  import('./pages/CaregiverDevicesPage').then((m) => ({
    default: m.CaregiverDevicesPage,
  })),
)

const PatientTodayPage = lazy(() =>
  import('./pages/PatientTodayPage').then((m) => ({
    default: m.PatientTodayPage,
  })),
)
const PatientInstructionsPage = lazy(() =>
  import('./pages/PatientInstructionsPage').then((m) => ({
    default: m.PatientInstructionsPage,
  })),
)
const PatientHistoryPage = lazy(() =>
  import('./pages/PatientHistoryPage').then((m) => ({
    default: m.PatientHistoryPage,
  })),
)

export function App() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/caregiver/overview" replace />}
        />

        {/* Caregiver Experience */}
        <Route path="/caregiver" element={<AppShell role="caregiver" />}>
          <Route
            index
            element={<Navigate to="/caregiver/overview" replace />}
          />
          <Route path="overview" element={<CaregiverOverviewPage />} />
          <Route path="patients" element={<CaregiverPatientsPage />} />
          <Route path="medicines" element={<CaregiverMedicinesPage />} />
          <Route path="schedules" element={<CaregiverSchedulesPage />} />
          <Route path="adherence" element={<CaregiverAdherencePage />} />
          <Route path="alerts" element={<CaregiverAlertsPage />} />
          <Route path="reports" element={<CaregiverReportsPage />} />
          <Route path="devices" element={<CaregiverDevicesPage />} />
        </Route>

        {/* Patient Experience */}
        <Route
          path="/patient"
          element={
            <PatientPortalProvider>
              <AppShell role="patient" />
            </PatientPortalProvider>
          }
        >
          <Route index element={<Navigate to="/patient/today" replace />} />
          <Route path="today" element={<PatientTodayPage />} />
          <Route path="instructions" element={<PatientInstructionsPage />} />
          <Route path="history" element={<PatientHistoryPage />} />
        </Route>

        {/* Fallback */}
        <Route
          path="*"
          element={<Navigate to="/caregiver/overview" replace />}
        />
      </Routes>
    </Suspense>
  )
}

export default App
