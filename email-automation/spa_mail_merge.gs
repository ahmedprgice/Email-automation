const CONFIG = {
  spreadsheetId: '1zi_3fZwmI4MAtD-A3Pu3kyNq_ZDtciNsLZYfAs35hUo',
  sheetName: 'Leads',
  maxPerRun: 50,
  fromName: 'Urban Sea Enviro',
  replyTo: 'urbansea15@gmail.com',
  subjectTemplate: 'Deep Cleaning Promotion {{spa_name}}',
  bodyTemplate: `Dear {{spa_name}} Team,

Your clients come to you for relaxation, comfort and a premium experience.
But while the atmosphere may look calming on the surface, dirty upholstery could silently affect the experience you work so hard to create.

Massage beds, waiting area sofas, cushions and relaxation chairs absorb:
• Body oils & sweat
• Dust mites & bacteria
• Odours & moisture
• Stains & hidden allergens

Over time, this can lead to unpleasant smells, unhygienic surfaces, poor customer impressions and even negative reviews.
 
At Urban Sea Enviro, we provide professional upholstery deep cleaning services specially suitable for:
✔ Massage centres
✔ Spa & wellness centres
✔ Reflexology outlets
✔ Beauty salons
✔ Relaxation lounges

Using professional Kärcher extraction machines, we deep clean fabric surfaces by removing trapped dirt, bacteria, allergens and odours from deep within the upholstery — not just surface cleaning.

Why spa owners work with us:
• Enhance client comfort & hygiene
• Improve cleanliness perception & professionalism
• Extend upholstery lifespan
• Remove stubborn odours & stains
• Quick drying & minimal disruption to operations

A cleaner environment creates a better customer experience — and better customer experience leads to stronger retention and reviews.

We would be happy to arrange a consultation or quotation for your outlet.

📞 WhatsApp / Call: +6019-494 9697
📧 urbansea15@gmail.com

`
};

function sendDailyBatch() {
  const sheet = getSheet_();
  const rows = sheet.getDataRange().getValues();
  const headers = rows.shift();
  const headerMap = createHeaderMap_(headers);
  const remainingQuota = MailApp.getRemainingDailyQuota();
  const batchLimit = Math.min(CONFIG.maxPerRun, remainingQuota);

  if (batchLimit <= 0) {
    Logger.log('No remaining daily quota.');
    return;
  }

  let sentCount = 0;

  rows.forEach((row, index) => {
    if (sentCount >= batchLimit) return;

    const status = String(row[headerMap.status] || '').trim().toLowerCase();
    const email = String(row[headerMap.email] || '').trim();

    if (!email || status === 'sent') return;

    const payload = {
      spa_name: String(row[headerMap.spa_name] || '').trim(),
      contact_name: String(row[headerMap.contact_name] || 'Spa & Wellness Team').trim(),
      area: String(row[headerMap.area] || '').trim(),
      email
    };

    const subject = renderTemplate_(CONFIG.subjectTemplate, payload);
    const body = renderTemplate_(CONFIG.bodyTemplate, payload);

    MailApp.sendEmail({
      to: email,
      subject,
      body,
      name: CONFIG.fromName,
      replyTo: CONFIG.replyTo
    });

    const rowNumber = index + 2;
    sheet.getRange(rowNumber, headerMap.status + 1).setValue('Sent');
    sheet.getRange(rowNumber, headerMap.sent_at + 1).setValue(new Date());
    sheet.getRange(rowNumber, headerMap.notes + 1).setValue('Sent by script');

    Utilities.sleep(1500);
    sentCount += 1;
  });

  Logger.log(`Sent ${sentCount} email(s).`);
}

function previewFirstEmail() {
  const sheet = getSheet_();
  const rows = sheet.getDataRange().getValues();
  const headers = rows.shift();
  const headerMap = createHeaderMap_(headers);
  const firstRow = rows.find(row => String(row[headerMap.email] || '').trim());

  if (!firstRow) {
    Logger.log('No contact rows found.');
    return;
  }

  const payload = {
    spa_name: String(firstRow[headerMap.spa_name] || '').trim(),
    contact_name: String(firstRow[headerMap.contact_name] || 'Spa & Wellness Team').trim(),
    area: String(firstRow[headerMap.area] || '').trim(),
    email: String(firstRow[headerMap.email] || '').trim()
  };

  Logger.log(renderTemplate_(CONFIG.subjectTemplate, payload));
  Logger.log(renderTemplate_(CONFIG.bodyTemplate, payload));
}

function setupSheet() {
  const spreadsheet = SpreadsheetApp.openById(CONFIG.spreadsheetId);
  const sheet = spreadsheet.getSheetByName(CONFIG.sheetName)
    || spreadsheet.insertSheet(CONFIG.sheetName);

  const headers = [['spa_name', 'contact_name', 'area', 'email', 'status', 'sent_at', 'notes']];
  sheet.clear();
  sheet.getRange(1, 1, 1, headers[0].length).setValues(headers);
  sheet.setFrozenRows(1);
}

function getSheet_() {
  const spreadsheet = SpreadsheetApp.openById(CONFIG.spreadsheetId);
  const sheet = spreadsheet.getSheetByName(CONFIG.sheetName);

  if (sheet) {
    return sheet;
  }

  const fallbackSheet = spreadsheet.getSheets()[0];
  if (!fallbackSheet) {
    throw new Error(`No sheets found in spreadsheet "${CONFIG.spreadsheetId}".`);
  }

  Logger.log(`Sheet "${CONFIG.sheetName}" not found. Using first tab "${fallbackSheet.getName()}" instead.`);
  return fallbackSheet;
}

function createHeaderMap_(headers) {
  const map = {};
  headers.forEach((header, index) => {
    map[String(header).trim().toLowerCase()] = index;
  });

  ['spa_name', 'contact_name', 'area', 'email', 'status', 'sent_at', 'notes'].forEach(key => {
    if (typeof map[key] === 'undefined') {
      throw new Error(`Missing required column: ${key}`);
    }
  });

  return map;
}

function renderTemplate_(template, payload) {
  return template.replace(/{{\s*([\w_]+)\s*}}/g, (_, key) => payload[key] || '');
}