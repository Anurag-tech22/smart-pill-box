# Live Deployment — MedBox Care (Smart Pill Box)

- **Live Deployed App:** https://anurag-tech22.github.io/smart-pill-box/
- **GitHub Repository:** https://github.com/Anurag-tech22/smart-pill-box
- **Deployment Workflow:** [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)

## Quick Route Links

### Caregiver Portal
- Overview: https://anurag-tech22.github.io/smart-pill-box/caregiver/overview
- Patients: https://anurag-tech22.github.io/smart-pill-box/caregiver/patients
- Medicines: https://anurag-tech22.github.io/smart-pill-box/caregiver/medicines
- Schedules: https://anurag-tech22.github.io/smart-pill-box/caregiver/schedules
- Adherence Tracking: https://anurag-tech22.github.io/smart-pill-box/caregiver/adherence
- Reports & History: https://anurag-tech22.github.io/smart-pill-box/caregiver/reports
- Alerts & Notifications: https://anurag-tech22.github.io/smart-pill-box/caregiver/alerts
- Smart Pill Box Devices: https://anurag-tech22.github.io/smart-pill-box/caregiver/devices

### Patient Portal
- Today's Schedule: https://anurag-tech22.github.io/smart-pill-box/patient/today
- Medicine Instructions: https://anurag-tech22.github.io/smart-pill-box/patient/instructions
- Dose History: https://anurag-tech22.github.io/smart-pill-box/patient/history

## Redeploying Updates

Every push to `main` automatically runs ESLint, builds the Vite bundle (`VITE_BASE_PATH=/smart-pill-box/`), copies `dist/index.html` to `dist/404.html` for SPA routing, and deploys to GitHub Pages.
