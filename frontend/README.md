# MediSlot Frontend (React + Vite)

## Run
```bash
npm install
cp .env.example .env     # set VITE_API_URL to your Express API
npm run dev              # http://localhost:5173
npm run build            # check dist/assets for the DoctorPanel chunk
```

## Pages
| Route | Page | Access |
|---|---|---|
| `/` | Home + Login/Register (hero, sample chat flow, stats) | Public |
| `/features`, `/how-it-works`, `/doctors`, `/about`, `/faq`, `/contact` | Information pages | Public |
| `/book`, `/my-appointments` | Booking and tracking | Logged in |
| `/doctor` | Doctor panel (React.lazy chunk) | Role: doctor |

## Bundle size (measured with `npm run build`)
| Build | Main JS bundle (kB) |
|---|---|
| Before lazy loading | 194.26 kB (gzip: 62.12 kB) |
| After lazy loading (DoctorPanel) | 192.03 kB (gzip: 62.00 kB) + `DoctorPanel-C1rVZ88E.js` (3.80 kB) |

For "before", temporarily use a normal `import DoctorPanel from "./pages/DoctorPanel.jsx"` in `App.jsx` and build.

## Expected API shapes
- `POST /auth/login` -> `{ token, user: { id, name, role } }`
- `GET /doctors`, `GET /appointments/my` -> `{ data: [...] }` or a raw array (appointments need populated `doctorId.name`)
