# Gift Registry

A shareable gift list for the third trimester, the birth and the first months. Guests log in, claim gifts and can change them later. The parents can edit the whole list. Everything is stored in one Google Sheet.

- `index.html` is the whole app (no build step).
- `items.js` is the starting list of gifts and the five stages. After the first deploy, the live list is edited inside the app.
- `config.js` holds the one setting you must fill in, `API_URL`.
- `apps-script/Code.gs` is the backend that runs inside the Google Sheet. It is generated, so don't edit it by hand.
- `tools/make_script.py` rebuilds `Code.gs` from `items.js` and `tools/Code.template.gs`.
- `tools/dev_server.js` runs everything locally against a fake sheet, for testing.

Until `API_URL` is filled in, the page shows the list read-only and claiming says "Opens soon".

## How logging in works

**Guests** enter a name plus an email, a mobile number, or both. No password. Log in again later with the same email or number to see and change your gifts. There is no code for guests, so anyone who knows a guest's email or number could view or change that guest's gifts. This is fine for a family and friends list, but only share the link with people you trust. Indian mobile numbers (10 digits) are accepted.

**Parents (admins)** log in with their email and must enter a 6-digit code that is emailed to them. That is the only way to get edit rights, because a mobile number cannot be verified without a paid SMS service. A parent who logs in with only a mobile number is treated as a guest.

Parents can:
- add items, edit name, stage, quantity, price band, priority and details, and remove items
- see who is giving what, with contact details and notes, and cancel any claim

Guests only ever see totals ("Claimed", "1 of 2 claimed"), never names. The web app does not return names or contact details to anyone except a logged-in parent.

## Set up the shared sheet (about 10 minutes)

1. Create a new Google Sheet, for example "Gift registry".
2. Open **Extensions > Apps Script**, delete the sample code, and paste in the whole of `apps-script/Code.gs`. Save.
3. Add the admin emails. In Apps Script open **Project Settings > Script Properties > Add script property**:
   - Property: `ADMIN_EMAILS`
   - Value: the parents' emails, comma separated, for example `you@gmail.com, partner@gmail.com`

   The Google account that owns the script is always an admin as well. The emails stay in the script settings and are not in this public repository.
4. Click **Deploy > New deployment > Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Authorize when asked. Google will warn that the app is unverified. Click **Advanced**, then **Go to (project name)**. The script needs permission to read and write the sheet and to send the login-code emails from your account.
6. Copy the **Web app URL** (it ends in `/exec`) and put it in `config.js`:
   ```js
   API_URL: "https://script.google.com/macros/s/XXXX/exec",
   ```
7. Commit and push. Open the page, log in with an admin email, enter the emailed code, and you should see "Parent", "Add item" and "Who is giving what" in the top bar.

The sheet creates three tabs on its own: **Items** (the live list), **Claims** (one row per claim) and **Guests** (everyone who logged in). In **Claims**, set Status to `Cancelled` to free a gift. **Registry > Refresh summary** builds a Summary tab of what is still needed.

Login codes are sent from your Google account. A normal Gmail account can send about 100 emails a day, which is plenty for this.

## Changing the code later

If you edit `items.js` after the sheet already has an Items tab, the sheet keeps its own copy, so edit items in the app instead. To change the backend, run `python3 tools/make_script.py`, paste the new `Code.gs` into Apps Script, then **Deploy > Manage deployments > Edit > Version: New version**. The URL stays the same.

If you used an earlier version of this project, delete its old **Claims** tab first. The columns changed.

## Publish with GitHub Pages

In the repository, go to **Settings > Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`. The site appears at `https://<your-username>.github.io/Gift_registry/`.

## Try it locally

```
ADMIN_EMAILS=you@example.com node tools/dev_server.js
```

Open http://localhost:8787. It runs the real `Code.gs` against a fake in-memory sheet, so nothing touches Google and data resets when you stop it. The login codes that would be emailed are printed in the terminal.

## Privacy notes

- The repository is public, so the page, the item list and the Apps Script URL are public. Names, emails and mobile numbers live only in your Google Sheet.
- Typed text is trimmed and protected against spreadsheet formulas before it is saved.
- Login codes expire after 10 minutes, work once, allow 5 attempts, and are limited to 3 requests per 10 minutes per email.

## Troubleshooting

| What you see on the page | What it means | Fix |
|---|---|---|
| "The registry's backend is out of date" | The deployed web app is still an older `Code.gs`. | Paste the latest `apps-script/Code.gs`, then Deploy > Manage deployments > Edit > Version: New version > Deploy. The URL stays the same. |
| "We could not reach the registry" | The page cannot reach the script: no internet, or the web app is not set to "Anyone". | Redeploy with Execute as: Me and Who has access: Anyone. |
| No login code email arrives | The script has not been authorized to send mail, or `ADMIN_EMAILS` is not set. | In the Apps Script editor pick `authorize` in the function menu and press Run, approve, then redeploy as a new version. Check Project Settings > Script Properties. |

To check the deployed version, open the `/exec` URL in a browser. A current deployment returns JSON that contains `"version":2`.
