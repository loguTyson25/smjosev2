# MJ Mechanical — Website

A 9-page responsive static website for MJ Mechanical, plus a password-protected
admin dashboard that charts enquiries pulled live from a Google Sheet.

## Folder contents

```
index.html             Home
about.html              About Us
services.html           Services (8 services, deep-linkable from the nav dropdown)
gallery.html            Gallery + Before/After + lightbox
testimonials.html       Customer reviews
booking.html            Locations + Quick Enquiry form  ← writes to Google Sheets
contact.html            Contact info + short contact form ← also writes to Google Sheets
admin-login.html        Admin login (gate to the dashboard)
admin-dashboard.html    Admin dashboard: stat cards, 2 charts, enquiries table

style.css               All styles
script.js               Shared site behaviour (nav, slider, lightbox, counters, reveal animations...)
booking.js              Quick Enquiry + Contact form submission logic
admin.js                Admin login check + dashboard charts/table
config.js               ← EDIT THIS: Google Sheet URL + admin username/password
google-apps-script.gs   Backend code to paste into Google Apps Script

assets/images/          All images (currently branded navy/gold placeholder graphics)
```

## 1. Connect the Quick Enquiry form to Google Sheets

The form on `booking.html` (and the short form on `contact.html`) is already
wired up in `booking.js` — it just needs a destination. That destination is a
free Google Apps Script "Web App" sitting in front of a Google Sheet.

1. Go to [sheets.google.com](https://sheets.google.com) and create a new
   spreadsheet, e.g. **"MJ Mechanical Enquiries"**.
2. Open **Extensions → Apps Script**.
3. Delete any starter code in the editor and paste in the entire contents of
   `google-apps-script.gs` (in this folder).
4. Save the project (Ctrl/Cmd + S).
5. Click **Deploy → New deployment**.
   - Click the gear icon next to "Select type" and choose **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, then **Authorize access** when Google prompts you (it
     will warn the app is unverified — this is expected for a personal
     script; click Advanced → Go to project → Allow).
6. Copy the **Web app URL** shown after deployment.
7. Open `config.js` and paste it in as the value of `SHEET_API_URL`:
   ```js
   const SHEET_API_URL = "https://script.google.com/macros/s/XXXXXXXXXXXX/exec";
   ```
8. Open `booking.html` in a browser and submit a test enquiry. A new row
   should appear in your sheet's **Enquiries** tab automatically (the header
   row is created for you the first time).

If you skip this step the forms still work — they just show a success
message without saving anywhere, and the dashboard shows sample demo data
instead of live data.

## 2. Admin Dashboard

Visit `admin-login.html` (there's also a small "Admin" link in the site
footer). Default demo credentials, set in `config.js`:

```
Username: admin
Password: MJMechanical@2026
```

**Change these** before putting the site online. Open `config.js` and edit:

```js
const ADMIN_USERNAME = "your-username";
const ADMIN_PASSWORD = "your-strong-password";
```

⚠️ **Security note:** this login is a client-side convenience gate, not real
authentication — the password lives in `config.js`, which anyone can view in
the page source. It's fine for keeping casual visitors off the dashboard, but
**don't rely on it to protect sensitive data**. For a production deployment,
put the dashboard behind real authentication (e.g. Google OAuth restricted to
your staff's Google accounts, Firebase Auth, or a server-side login) and/or
restrict the Apps Script Web App's access instead of "Anyone".

Once logged in, the dashboard shows:
- Total enquiries, today's enquiries, most-requested service, unique customers
- A bar chart of enquiries by service type
- A line chart of enquiries over the last 14 days
- A table of the most recent enquiries

Click the circular refresh icon any time to re-pull the latest data from the
sheet.

## 3. Images

All images live in `assets/images/`. They are currently branded navy/gold
placeholder graphics (generated, not photographs) so the site works fully
offline today. To swap in real photos, just replace the files with the same
names and similar dimensions:

| File | Used for | Suggested size |
|---|---|---|
| hero-mechanic.jpg | Homepage hero | 1200×900 |
| about-workshop.jpg | About page / home about teaser | 1000×820 |
| service-brake.jpg | Gallery | 1000×750 |
| service-engine.jpg | Gallery | 1000×750 |
| service-battery.jpg | Gallery | 1000×750 |
| service-wheel.jpg | Gallery | 1000×750 |
| service-fleet.jpg | Gallery | 1000×750 |
| service-workshop.jpg | Gallery | 1000×750 |
| before-brake.jpg / after-brake.jpg | Before & After | 600×480 |
| before-engine.jpg / after-engine.jpg | Before & After | 600×480 |
| testimonial-1.jpg … testimonial-5.jpg | Review avatars | 200×200 (square) |
| og-image.jpg | Social share preview | 1200×630 |

## 4. Running the site

This is a fully static site — no build step or server required. Open
`index.html` directly in a browser, or upload the whole folder to any static
host (Netlify, GitHub Pages, your existing web host, etc.).

## 5. WhatsApp number / phone number

Search-and-replace `0362341234` (phone) and `61362341234` (WhatsApp, in
`config.js` as `WHATSAPP_NUMBER`) across the project with your real numbers.
