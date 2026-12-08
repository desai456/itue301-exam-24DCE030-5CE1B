# MediSlot Set B — Report Screenshot Checklist

## Saved in `screenshots/`
1. `01_my_appointments.png` — Live `MyAppointmentsPage` showing 3 `AppointmentCard`s (`booked` + `VIDEO` + `Cancel`, `checked-in`, `cancelled`) and both `Status` & `Visit type` filters (demo patient: `patient@medislot.com` / `Patient@123`).
2. `doctor_panel.png` — Live lazy-loaded `DoctorPanel` (`doctor@medislot.com` / `Doctor@123`).
3. `admin_panel.png` — Live lazy-loaded `AdminPanel` (`admin@medislot.com` / `Admin@123`).
4. `build_output.txt` — Captured `npm run build` output showing `DoctorPanel-*.js` as a separate chunk.
5. `console_reminder_log.txt` — Captured Express server console showing `[POST] /api/v1/appointments [201]` logged ~2s before `[REMINDER] done`.

## Screenshots to Capture in Your External Browser / Apps (for `24DCE030_SetB_Report.pdf`)
1. **Postman `POST /api/v1/appointments` (201) & (409)**:
   - First login via `POST http://localhost:5000/api/v1/auth/login` with `{"email":"patient@medislot.com","password":"Patient@123"}` to get a Bearer token.
   - Send `POST http://localhost:5000/api/v1/appointments` with a free slot (e.g. `date: "2026-12-12"`, `timeSlot: "10:00"`, `visitType: "video"`) → screenshot `201 Created`.
   - Send the exact same request again → screenshot `409 Conflict`.
2. **Postman `X-Cache: MISS` then `HIT`**:
   - Send `GET http://localhost:5000/api/v1/doctors` after 60s (or after `PATCH /doctors/:id`) → screenshot **Headers** tab showing `X-Cache: MISS`.
   - Send `GET http://localhost:5000/api/v1/doctors` again immediately → screenshot **Headers** tab showing `X-Cache: HIT`.
3. **Build Output & DevTools Network Tab (Slow 3G)**:
   - Run `cd frontend && npm run build` in terminal and screenshot the `dist/assets/DoctorPanel-*.js` chunk line.
   - Open Chrome DevTools (`F12`) → **Network** tab → set throttling to **Slow 3G** → log in as `doctor@medislot.com` / `Doctor@123` → navigate to `/doctor` and screenshot `DoctorPanel.jsx` / chunk loading only on `/doctor`.
4. **Backend Console Log**:
   - Screenshot your running `npm start` terminal showing `[POST] /api/v1/appointments [201]` before `[REMINDER] done`.
5. **MongoDB Atlas (`Cluster0`)**:
   - Open your open MongoDB Atlas tab → **Browse Collections** → **`medislot`** → **`appointments`** and screenshot a saved `Appointment` document.
