# Free spa email automation

This setup uses Google Sheets + Google Apps Script, which is a free way to send about 50 personalized spa outreach emails per day from Gmail.

## What it does

- Reads spa contacts from a Google Sheet
- Sends up to 50 unsent emails per run
- Personalizes the subject and message with the spa name
- Marks each row as `Sent` so it is not sent twice

## Files

- `spa_mail_merge.gs`: the Google Apps Script code
- `contacts_template.csv`: sample contact sheet structure

## Step-by-step setup

1. Open Google Sheets and create a new spreadsheet.
2. Name the spreadsheet anything you like.
3. Import `contacts_template.csv` into the spreadsheet.
4. Make sure the imported tab contains these columns:
   `spa_name`, `contact_name`, `area`, `email`, `status`, `sent_at`, `notes`
5. Rename that tab to `Leads` if you want to match the default configuration.
6. In the Google Sheet, click `Extensions` -> `Apps Script`.
7. A new Apps Script editor tab will open.
8. Delete any default sample code in the editor.
9. Open `spa_mail_merge.gs` from this folder.
10. Copy all of the code from `spa_mail_merge.gs`.
11. Paste the code into the Apps Script editor.
12. Confirm the `spreadsheetId` in the `CONFIG` block matches your sheet ID.
13. Click `Save`.

## Current spreadsheet ID

This script is currently set to use:

- `1zi_3fZwmI4MAtD-A3Pu3kyNq_ZDtciNsLZYfAs35hUo`

If you use a different Google Sheet later, replace the `spreadsheetId` value in `spa_mail_merge.gs`.

## How sheet selection works

- The script first looks for a tab named `Leads`
- If `Leads` does not exist, it uses the first tab in the spreadsheet
- Renaming your working tab to `Leads` is still the cleanest option

## How to test it

1. In the `Leads` sheet, enter 1 to 3 test contacts first.
2. Use your own email address for at least one test row so you can confirm delivery.
3. In Apps Script, find the function dropdown at the top.
4. Select `previewFirstEmail`.
5. Click `Run`.
6. The first time you run it, Google will ask for authorization.
7. Approve the permissions so the script can access Sheets and send email.
8. Open the `Execution log` to see the sample subject and email body.
9. If the message looks correct, go back to the function dropdown.
10. Select `sendDailyBatch`.
11. Click `Run`.
12. The script will send up to 50 rows where `status` is empty and `email` is filled in.

## How the sheet works

- `spa_name`: the spa or outlet name
- `area`: location such as Shah Alam or Petaling Jaya
- `email`: recipient email address
- `status`: leave blank before sending, script changes it to `Sent`
- `sent_at`: filled automatically after sending
- `notes`: optional internal note, script may also write a send note

## How to send every day automatically

1. In Apps Script, click the `Triggers` icon on the left sidebar.
2. Click `Add Trigger`.
3. Choose function: `sendDailyBatch`
4. Choose deployment: `Head`
5. Choose event source: `Time-driven`
6. Choose type of time based trigger: `Day timer`
7. Choose a time window you prefer.
8. Click `Save`.
9. The script will now run automatically once per day.

## How to avoid mistakes

- Start with only a few test emails
- Check your inbox and spam folder after testing
- Keep the message short and personalized
- Do not remove or rename the required columns
- Do not manually type `Sent` unless you want to skip that contact
- If a row already says `Sent`, the script will ignore it

## Easy customizations

Open `spa_mail_merge.gs` and edit these values near the top:

- `subjectTemplate`
- `bodyTemplate`
- `maxPerRun`
- `fromName`
- `replyTo`

## If any question, contact +60116223242.