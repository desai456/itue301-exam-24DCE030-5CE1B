export const FEATURES = [
  { icon: "🗓️", title: "No double-bookings", text: "Each doctor, date and time slot can be held by one patient. A second try gets a clear “slot already taken” message, and cancelled slots open up again." },
  { icon: "💳", title: "Fee you can trust", text: "The payable fee is shown live as you choose. Video visits cost 80% of the consultation fee, rounded to the nearest rupee, and the server confirms the final amount." },
  { icon: "📋", title: "Every booking in one place", text: "Patients see all their appointments as cards with colour-coded status, and can filter by status or visit type instantly." },
  { icon: "🩺", title: "Doctor queue panel", text: "Doctors move each patient forward: booked, checked-in, in consultation, completed. No skipping, no going back." },
  { icon: "🔔", title: "Background reminders", text: "After you book, a reminder is queued in the background so confirmation never waits for the SMS to send." },
  { icon: "⚡", title: "Fast doctor list", text: "The doctor list is cached for 60 seconds, so the morning rush reads from memory instead of hitting the database every time." },
];

export const STEPS = [
  { title: "Create your account", text: "Register once with your name, email and phone. Your password is hashed and never shown again." },
  { title: "Choose doctor, day and slot", text: "Pick from available doctors. Taken slots are blocked before you submit, and the fee updates as you choose." },
  { title: "Get your appointment number", text: "On success you receive an appointment number such as MS1733650012345. Keep it for check-in." },
  { title: "Track the visit", text: "Watch the status move from booked to checked-in, in consultation and completed. Cancel any time while it is still booked." },
];

export const FAQS = [
  ["Can two patients book the same doctor and slot?", "No. The server checks for an existing non-cancelled appointment with the same doctor, date and time, and replies with a 409 conflict. A database index keeps that check fast."],
  ["How is the video visit fee calculated?", "Video visits are 80% of the doctor’s consultation fee, rounded to the nearest rupee. A ₹500 doctor costs ₹400 on video."],
  ["Which time slots are available?", "09:00, 09:30, 10:00, 10:30, 11:00, 11:30, 12:00 and 12:30, every day."],
  ["Can I cancel an appointment?", "Yes, while the status is still booked. Once you are checked in, the clinic handles changes. A cancelled slot can be booked by someone else."],
  ["Who can see my appointments?", "Only you. Every request carries a signed token, and cancelling is limited to the owner of the appointment."],
  ["Why can’t I open the doctor panel?", "It is only for accounts with the doctor role. Doctor accounts are created by the clinic, not through public registration."],
];

export const FALLBACK_DOCTORS = [
  { _id: "x1", name: "Dr. Asha Mehta", specialization: "Cardiology", consultationFee: 800, isAvailable: true },
  { _id: "x2", name: "Dr. Rohan Iyer", specialization: "Dermatology", consultationFee: 500, isAvailable: true },
  { _id: "x3", name: "Dr. Neha Kulkarni", specialization: "Paediatrics", consultationFee: 600, isAvailable: false },
];
