// Clarks Amer - ODC & Comp Off App | Google Apps Script backend
const SHEET_ID = '13u1EpEAzMns3FvJ5Iv72Z8V7g-se9eDUqe_bFF0VAsQ';
const ODC_RATE = 500, DUTY_HRS = 8;
const H = {
  Staff: ['Emp ID','Name','Department','Designation','Mobile','Joining Date','Weekly Off','Shift','Address','Status'],
  ODC_Entries: ['Entry ID','Timestamp','Emp ID','Staff Name','Date','In Time','Out Time','Total Hrs','Duty','Amount','Remarks'],
  Adjustment_Entries: ['Entry ID','Timestamp','Emp ID','Staff Name','Date','In Time','Out Time','Total Hrs','Duty','Type','Remarks']
};
const TEXT_COLS = {Staff:[6], ODC_Entries:[5,6,7], Adjustment_Entries:[5,6,7]};

// Ek baar Run karein: headers + sample staff ban jayenge
function setup() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  Object.keys(H).forEach(n => {
    const sh = ss.getSheetByName(n) || ss.insertSheet(n);
    sh.getRange(1,1,1,H[n].length).setValues([H[n]]).setFontWeight('bold').setBackground('#c98f00').setFontColor('#fff');
    sh.setFrozenRows(1);
    TEXT_COLS[n].forEach(c => sh.getRange(2,c,sh.getMaxRows()-1,1).setNumberFormat('@'));
  });
  const st = ss.getSheetByName('Staff');
  if (st.getLastRow() < 2) st.getRange(2,1,2,10).setValues([
    ['SEC001','Ramesh Kumar','Security','Security Guard','9999999991','2022-01-10','Tuesday','Day','Jaipur','Active'],
    ['DRV001','Mahesh Singh','Driver','Driver','9999999992','2021-06-01','Sunday','General','Jaipur','Active']]);
  const d = ss.getSheetByName('Sheet1'); if (d && ss.getSheets().length > 1) ss.deleteSheet(d);
}

function rows_(name) {
  const sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName(name);
  const v = sh.getDataRange().getValues(), h = v.shift();
  return v.filter(r => r[0] !== '').map(r => h.reduce((o,k,i) => (o[k] = r[i] instanceof Date ? Utilities.formatDate(r[i], Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') : r[i], o), {}));
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet(e) {
  try { return out_({ok:true, rate:ODC_RATE, dutyHrs:DUTY_HRS, staff:rows_('Staff'), odc:rows_('ODC_Entries'), adj:rows_('Adjustment_Entries')}); }
  catch (err) { return out_({ok:false, error:String(err)}); }
}

function hrs_(a, b) {
  const t = s => { const p = String(s).split(':'); return +p[0]*60 + +p[1]; };
  let m = t(b) - t(a); if (m <= 0) m += 1440;
  return Math.round(m/60*100)/100;
}

function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents), ss = SpreadsheetApp.openById(SHEET_ID);
    const staff = rows_('Staff').find(s => s['Emp ID'] == d.empId);
    if (!staff) return out_({ok:false, error:'Staff not found'});
    if (!d.date || !d.inTime || !d.outTime) return out_({ok:false, error:'Date/In/Out required'});
    const total = hrs_(d.inTime, d.outTime), duty = Math.round(total/DUTY_HRS*100)/100;
    const id = (d.type === 'odc' ? 'ODC-' : 'ADJ-') + Date.now();
    const ts = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
    if (d.type === 'odc') {
      ss.getSheetByName('ODC_Entries').appendRow([id, ts, staff['Emp ID'], staff['Name'], d.date, d.inTime, d.outTime, total, duty, Math.round(duty*ODC_RATE), d.remarks || '']);
    } else if (d.type === 'adj') {
      ss.getSheetByName('Adjustment_Entries').appendRow([id, ts, staff['Emp ID'], staff['Name'], d.date, d.inTime, d.outTime, total, duty, d.adjType || 'Other', d.remarks || '']);
    } else return out_({ok:false, error:'Invalid type'});
    return out_({ok:true, id, total, duty});
  } catch (err) { return out_({ok:false, error:String(err)}); }
  finally { lock.releaseLock(); }
}
