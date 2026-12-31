# Gift Registry

A shareable gift list for the third trimester, the birth and the first months. Visitors claim a gift and it is marked taken for everyone else. Only the owners can see who claimed what.

- `index.html` is the whole app (no build step).
- `items.js` is the list of gifts. Edit it freely.
- `config.js` holds the one setting you need to fill in, `API_URL`.
- `apps-script/Code.gs` is the backend that runs inside a Google Sheet.
- `tools/make_script.py` rebuilds `Code.gs` after you edit `items.js`.

Until `API_URL` is filled in, the page runs in preview mode and claims are saved only in the visitor's own browser.

## Set up the shared sheet (about 5 minutes)

1. Create a new Google Sheet, for example "Gift registry claims".
2. Open **Extensions > Apps Script**, delete the sample code, and paste in the whole of `apps-script/Code.gs`. Save.
3. Click **Deploy > New deployment**. Choose the type **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Authorize when asked, then copy the **Web app URL** (it ends in `/exec`).
5. Put it in `config.js`:
   ```js
   API_URL: "https://script.google.com/macros/s/XXXX/exec",
   ```
6. Commit and push. The page now shares claims between everyone.

The sheet creates a **Claims** tab on the first claim. Each row shows the time, item, quantity, giver's name and note. To free a gift, change its Status to `Cancelled` or delete the row. **Registry > Refresh summary** (the menu appears after reloading the sheet) builds a Summary tab of what is still needed.

If you edit `items.js` and change item ids or quantities, run `python3 tools/make_script.py`, paste the new `Code.gs` into Apps Script, then use **Deploy > Manage deployments > Edit > New version** so the same URL keeps working.

## Publish with GitHub Pages

In the repository, go to **Settings > Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`. The site appears at `https://<your-username>.github.io/Gift_registry/`.

## Privacy notes

- The web app only ever returns totals per item, never names or notes.
- The repository is public, so the list and the Apps Script URL are public too. Anyone with the page link can claim gifts, so share the link only with people you want to include.
- Typed text is trimmed and protected against spreadsheet formulas before it is saved.
