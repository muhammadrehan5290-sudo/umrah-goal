# Umrah Goal — GitHub Pages + OBS

This package contains:
- `index.html`: Chrome control panel
- `overlay.html`: transparent OBS browser overlay
- `assets/kaaba-emblem.webp`: your Kaaba artwork
- `config.js`: Firebase web-app configuration

Initial amount: **248,700 PKR**  
Goal: **400,000 PKR**

## 1. Create the live database (free tier is enough for this small overlay)

1. Open https://console.firebase.google.com/ and create a project.
2. In Project settings, add a **Web app** and copy its Firebase config.
3. In **Build → Authentication → Sign-in method**, enable **Anonymous**.
4. In **Build → Realtime Database**, create a database.
5. Copy the database URL (it looks like `https://YOUR-PROJECT-default-rtdb.REGION.firebasedatabase.app`).
6. Open `config.js` and replace all `PASTE_...` values with the values from your Firebase web app. Do not put quotes around numbers? Keep the values as quoted strings exactly as shown.

## 2. Set database rules

In Realtime Database → Rules, use:

```json
{
  "rules": {
    "umrahGoal": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

Click **Publish**. Do not use public read/write rules. These rules allow signed-in anonymous app sessions to read and update the goal; anyone who obtains the overlay/control-panel URL can potentially create an anonymous session, so treat the links as unlisted rather than private. For stronger access control, use Firebase App Check and a more restricted authentication/rules setup.

## 3. Publish on GitHub Pages

1. Create a GitHub repository, for example `umrah-goal`.
2. Upload the contents of this folder (not the ZIP file) to the repository root.
3. Go to **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**.
5. Select branch `main`, folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish.

Your links will be:
- Control panel: `https://YOUR-USERNAME.github.io/umrah-goal/`
- OBS overlay: `https://YOUR-USERNAME.github.io/umrah-goal/overlay.html`

## 4. Add to OBS / TikTok LIVE Studio

Add a Browser Source and paste the `overlay.html` URL.
Suggested size: **1866 × 843** to match the reference artwork's wide layout (or use 1600 × 723). Enable refresh browser when scene becomes active if desired. The page background is transparent.

Open the main repository URL in Chrome to control the amount. Enter the current amount and goal, then click **UPDATE LIVE OVERLAY**. OBS updates automatically without a manual refresh.

## Notes

- The percentage is calculated from current amount ÷ goal and capped visually at 100%.
- Amounts are rounded to whole PKR and formatted with commas.
- Keep `config.js` in the repository root alongside the HTML files.
- If the Firebase database URL is wrong or Anonymous sign-in is disabled, the panel will show a connection error.
