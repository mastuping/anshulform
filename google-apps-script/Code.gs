/**
 * Google Apps Script Backend for:
 * Anshul Kharola - Yoga Student Applications
 *
 * Setup:
 * 1. Create a Google Sheet named "Anshul Kharola - Yoga Student Applications".
 * 2. Open Extensions -> Apps Script, paste this code, and set NOTIFICATION_EMAIL if needed.
 * 3. Optional: If not using a bound sheet, set Script Property SPREADSHEET_ID.
 * 4. Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone).
 * 5. Copy the Web App URL into VITE_APPS_SCRIPT_URL in your frontend .env file.
 */

const SHEET_NAME = 'Applications';
const NOTIFICATION_EMAIL = 'Kharolayuko@gmail.com';

const HEADERS = [
  'Submission ID',
  'Submission Date',
  'Full Name',
  'Age Group',
  'WhatsApp Number',
  'Email',
  'Location',
  'Yoga Experience',
  'Exercise Frequency',
  'Training Goals',
  'Main Priority',
  'Selected Programme',
  'Programme-Specific Answers',
  'Injury / Health Information',
  'Weekly Availability',
  'Preferred Time',
  'Start Date',
  'Discovery Source',
  'Instagram Username',
  'Additional Message',
];

const REQUIRED_FIELDS = [
  'submissionId',
  'fullName',
  'ageGroup',
  'whatsappNumber',
  'email',
  'location',
  'yogaExperience',
  'exerciseFrequency',
  'trainingGoals',
  'mainPriority',
  'selectedProgramme',
  'healthInformation',
  'weeklyAvailability',
  'preferredTime',
  'startDate',
  'discoverySource',
];

function jsonOutput(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTargetSheet() {
  const scriptProps = PropertiesService.getScriptProperties();
  const configuredId = scriptProps.getProperty('SPREADSHEET_ID');

  const spreadsheet = configuredId
    ? SpreadsheetApp.openById(configuredId)
    : SpreadsheetApp.getActiveSpreadsheet();

  if (!spreadsheet) {
    throw new Error('Spreadsheet not found. Bind script to a Google Sheet or set SPREADSHEET_ID.');
  }

  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.getSheets()[0] || spreadsheet.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.setName(SHEET_NAME);
    }
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function isDuplicateSubmission(sheet, submissionId) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return false;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0]).trim() === String(submissionId).trim()) {
      return true;
    }
  }
  return false;
}

function buildEmailHtml(data, formattedDate) {
  const rows = [
    ['Submission ID', data.submissionId],
    ['Submission Date', formattedDate],
    ['Student Name', data.fullName],
    ['Age Group', data.ageGroup],
    ['WhatsApp Number', data.whatsappNumber],
    ['Email', data.email],
    ['Location', data.location],
    ['Selected Programme', data.selectedProgramme],
    ['Programme Details', data.programmeSpecificAnswers || 'N/A'],
    ['Experience Level', data.yogaExperience],
    ['Exercise Frequency', data.exerciseFrequency],
    ['Training Goals', data.trainingGoals],
    ['Main Priority', data.mainPriority],
    ['Health Considerations', data.healthInformation],
    ['Preferred Schedule', data.weeklyAvailability + ' · ' + data.preferredTime + ' · Start: ' + data.startDate],
    ['Discovery Source', data.discoverySource],
    ['Instagram Username', data.instagramUsername || 'Not provided'],
    ['Additional Message', data.additionalMessage || 'None'],
  ];

  const rowsHtml = rows
    .map(function (pair) {
      return (
        '<tr>' +
        '<td style="padding:10px 14px;border-bottom:1px solid #E3DED3;color:#5A5D55;font-size:13px;width:36%;vertical-align:top;"><strong>' +
        escapeHtml(pair[0]) +
        '</strong></td>' +
        '<td style="padding:10px 14px;border-bottom:1px solid #E3DED3;color:#30332E;font-size:14px;vertical-align:top;">' +
        escapeHtml(pair[1]).replace(/\n/g, '<br>') +
        '</td>' +
        '</tr>'
      );
    })
    .join('');

  return (
    '<div style="background-color:#F5F1E8;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#30332E;">' +
    '<div style="max-width:640px;margin:0 auto;background-color:#FFFFFF;border:1px solid #E3DED3;padding:28px;">' +
    '<p style="margin:0 0 8px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#7A8364;">Online Yoga Coaching Application</p>' +
    '<h1 style="margin:0 0 20px;font-family:Georgia,serif;font-size:24px;font-weight:normal;color:#30332E;">New Student Application — ' +
    escapeHtml(data.fullName) +
    '</h1>' +
    '<table style="width:100%;border-collapse:collapse;border-top:1px solid #E3DED3;">' +
    rowsHtml +
    '</table>' +
    '</div>' +
    '</div>'
  );
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
  } catch (lockErr) {
    return jsonOutput({
      success: false,
      sheetSaved: false,
      error: 'Server is busy processing another submission. Please retry.',
    });
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonOutput({
        success: false,
        sheetSaved: false,
        error: 'Empty request payload.',
      });
    }

    const data = JSON.parse(e.postData.contents);

    for (let i = 0; i < REQUIRED_FIELDS.length; i++) {
      const key = REQUIRED_FIELDS[i];
      if (!data[key] || String(data[key]).trim() === '') {
        return jsonOutput({
          success: false,
          sheetSaved: false,
          error: 'Missing required field: ' + key,
        });
      }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(data.email).trim())) {
      return jsonOutput({
        success: false,
        sheetSaved: false,
        error: 'Invalid email address.',
      });
    }

    const sheet = getTargetSheet();

    // Prevent accidental duplicate submissions
    if (isDuplicateSubmission(sheet, data.submissionId)) {
      return jsonOutput({
        success: true,
        sheetSaved: true,
        emailSent: true,
        duplicate: true,
        submissionId: data.submissionId,
        submittedAt: data.submittedAt || new Date().toISOString(),
      });
    }

    const formattedDate = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone() || 'Asia/Kolkata',
      'yyyy-MM-dd HH:mm:ss z'
    );

    const rowValues = [
      data.submissionId,
      formattedDate,
      data.fullName,
      data.ageGroup,
      data.whatsappNumber,
      data.email,
      data.location,
      data.yogaExperience,
      data.exerciseFrequency,
      data.trainingGoals,
      data.mainPriority,
      data.selectedProgramme,
      data.programmeSpecificAnswers || 'N/A',
      data.healthInformation,
      data.weeklyAvailability,
      data.preferredTime,
      data.startDate,
      data.discoverySource,
      data.instagramUsername || '',
      data.additionalMessage || '',
    ];

    sheet.appendRow(rowValues);

    // Send email notification; preserve record if email fails
    let emailSent = true;
    let warning = '';
    try {
      const recipient =
        PropertiesService.getScriptProperties().getProperty('NOTIFICATION_EMAIL') ||
        NOTIFICATION_EMAIL;

      MailApp.sendEmail({
        to: recipient,
        replyTo: String(data.email).trim(),
        subject: 'New Yoga Student Application - ' + String(data.fullName).trim(),
        htmlBody: buildEmailHtml(data, formattedDate),
      });
    } catch (mailErr) {
      emailSent = false;
      warning =
        'Your application was saved to our sheet, but the email notification could not be sent right now.';
    }

    return jsonOutput({
      success: true,
      sheetSaved: true,
      emailSent: emailSent,
      submissionId: data.submissionId,
      submittedAt: formattedDate,
      warning: warning || undefined,
    });
  } catch (err) {
    return jsonOutput({
      success: false,
      sheetSaved: false,
      error: err && err.message ? err.message : 'Unexpected server error.',
    });
  } finally {
    lock.releaseLock();
  }
}
