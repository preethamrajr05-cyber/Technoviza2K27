# TECHNOVIZA 2K27 — Registration Website

Official symposium registration website for **TECHNOVIZA 2K27: Where Ideas Meet Intelligence**  
Organized by the **Department of AIML, Shree Venkateshwara Hi-Tech Engineering College**

- **Date:** 29/01/2027 (Friday)
- **Venue:** College Auditorium (Lunch will be provided)
- **Last Date to Register:** 27/01/2027 (11:59 PM IST — enforced on both frontend and server)
- **Registration Fee:** ₹300 per person (Leader + each team member)
- **UPI ID:** `8073911926@nyes`
- **Technical Events:**
  1. Paper Presentation
  2. Project Presentation
  3. Web Design
  4. Technical Quiz
- **Staff Coordinator:** Mathiyalagan — 80725 82882
- **Student Coordinator:** Rajesh A — 63805 15896

---

## Files in This Folder

| File | Purpose |
| --- | --- |
| `index.html` | Front page with AI banner, date, venue, "Lunch will be provided", fee ₹300 per person, countdown, and "Register Now" button |
| `events.html` | The four technical events with editable rules & timings modal |
| `register.html` | Registration form (saves details in `sessionStorage` and continues to `payment.html`) |
| `payment.html` | Total amount, dynamic UPI QR code, **12-digit UPI Transaction ID (UTR)** input, and "Submit Registration" button |
| `contact.html` | Staff & student coordinators with tap-to-call buttons |
| `style.css` | Shared dark AI-themed responsive stylesheet |
| `script.js` | Shared multi-page logic, `EVENTS_CONFIG`, `sessionStorage` handoff, dynamic UPI QR, UTR validation, and backend submission |
| `Code.gs` | Sheet-bound Google Apps Script backend (saves rows to Google Sheet, rejects duplicate UTRs) |
| `README.md` | This beginner setup guide |

---

## 1. Run Locally (Preview on Your Computer)

1. Double-click `index.html`, or use VS Code **Live Server**, or run `python -m http.server 8000`.
2. Open `http://localhost:8000/` in your browser.

---

## 2. Deploy the Google Apps Script Backend (`Code.gs`)

This script is **bound to your Google Sheet** — no Google Drive folder is needed!

1. Open your Google Sheet and click **Extensions → Apps Script**.
2. Replace everything inside `Code.gs` with the contents of `Code.gs` from this folder.
3. Save (`Ctrl + S`).
4. Select **`setup`** in the toolbar dropdown and click **Run** once to grant permissions and create the formatted column headings automatically:
   - `Date and Time`
   - `Name`
   - `College`
   - `Department`
   - `Year`
   - `Email`
   - `Phone`
   - `Events`
   - `Team Members`
   - `Total Amount`
   - `Transaction ID (UTR)`
   - `Payment Status`
5. Click **Deploy → New deployment** (or **Manage deployments → Edit → New version** if already deployed).
6. Choose **Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
7. Copy the Web App URL (ends with `/exec`) and paste it into `CONFIG.SCRIPT_URL` in `script.js`.

---

## 3. Host for Free on GitHub Pages

1. Create a public GitHub repository and upload: `index.html`, `events.html`, `register.html`, `payment.html`, `contact.html`, `style.css`, and `script.js` (you do not need to upload `Code.gs`).
2. Go to **Settings → Pages → Build and deployment**.
3. Set **Source** to `Deploy from a branch`, **Branch** to `main` / `/ (root)`, and click **Save**.
4. Open your published GitHub Pages URL on mobile and desktop to verify.

---

## 4. How Organizers Verify Payments

1. Open your Google Sheet (`Registrations` tab).
2. Every submission arrives with **`Payment Status = Pending verification`** and a unique **12-digit `Transaction ID (UTR)`**.
3. Duplicate UTRs are automatically rejected by `Code.gs`.
4. Cross-check each UTR and **Total Amount** in your UPI app (`8073911926@nyes`), then update **Payment Status** to `Verified` or `Rejected`.
