# Artistry Contracts script: setup and updates (Windows PC)

This is the new, separate Google script that saves estimate PDFs to Google Drive
(Artistry Suite > Artistry Estimates > category > client folder). It uses the **same private key**
as the Artistry Suite Data client list (the "Private key" already saved in the apps' Settings).

Have ready: the private key, and sign in to Google as **sales@artistrypavers.com** (the account that owns Artistry Suite Data).

## Part 1: Create the script (standalone, so the client-list script is never touched)
1. Open https://script.google.com/home
2. Click **New project**.
3. At the top left click **Untitled project** and rename it to **Artistry Contracts**.

(Do not use Extensions > Apps Script in the Artistry Suite Data sheet: that opens the client-list script.)

## Part 2: Paste the code
1. In the editor, click inside the code area, press **Ctrl+A**, then **Delete**.
2. Open the file `contracts/Code.gs`, select all (**Ctrl+A**), copy (**Ctrl+C**), and paste it into the editor (**Ctrl+V**).
3. Click the **Save** icon (floppy disk).

## Part 3: Settings file (time zone and permissions)
1. Click the **gear** icon (Project Settings) on the left.
2. Check **Show "appsscript.json" manifest file in editor**.
3. Click the **< >** (Editor) icon on the left, then click **appsscript.json** in the file list.
4. Select all, delete, and paste the contents of `contracts/appsscript.json`. Click **Save**.

## Part 4: Save the private key
1. Click the **gear** icon (Project Settings).
2. Scroll down to **Script Properties** and click **Add script property**.
3. Property: `ARTISTRY_KEY`
4. Value: the same private key used for Artistry Suite Data.
5. Click **Save script properties**.

## Part 5: Deploy
1. Click **Deploy > New deployment** (top right).
2. Click the **gear** next to "Select type" and choose **Web app**.
3. Description: `Contracts A1`.
4. **Execute as:** Me (sales@artistrypavers.com).
5. **Who has access:** Anyone.
6. Click **Deploy**.
7. Click **Authorize access**, pick your account.
   - If Google says "Google hasn't verified this app", click **Advanced**, then **Go to Artistry Contracts (unsafe)**. This is your own script.
   - Click **Allow**. (It asks for Google Drive access.)
8. Copy the **Web app URL**. It ends in **/exec**. Send it to us, or paste it in Estimates.

## Part 6: Connect Estimates (after v1.14 is published)
1. Open Artistry Estimates > **Settings**.
2. Under **Google Drive saving**, paste the URL into **Contracts connection URL**.
3. Tap **Test Drive connection**. It should say **Connected to Google Drive saving.**
4. Save a test estimate. Under the Save button it should say **Saved to Drive ✓** with an **Open in Drive** link.
5. Check Google Drive: Artistry Suite > Artistry Estimates > [category] > [Last name - Street].

## Updating the script to a NEW VERSION (keeps the same URL)
Do this for the v1.15 update (project files / Open from Drive). It takes about 3 minutes.
1. Open https://script.google.com/home and open **Artistry Contracts**.
2. Click **Code.gs** in the file list, click inside the code, press **Ctrl+A**, then **Delete**.
3. Open the new `contracts/Code.gs` (or `Code.gs.txt`), press **Ctrl+A**, **Ctrl+C**, paste with **Ctrl+V**, and click **Save**.
4. Click **Deploy > Manage deployments** (top right).
5. Click the **pencil** icon on the existing deployment.
6. Under **Version**, choose **New version**.
7. Click **Deploy**. The Web app URL ending in /exec stays the same, so nothing needs to change in Estimates.
8. Do NOT use "New deployment": that would create a different URL.

After the update, Estimates v1.15 shows **Open from Drive** at the top of Folders.
