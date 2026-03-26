/* ==============================================================
   KODE DATABASE ROHKRIS - VERSI LENGKAP v3.0
   Fitur: Smart Matching, Avatar Drive, Absensi Real-time Log
================================================================*/
var NAMA_SHEET_AKUN = "users"; 
var NAMA_KOLOM_FOTO = "avatar"; 

// ==========================================
// doGet: Ambil data user dari sheet "users"
// ==========================================
function doGet(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NAMA_SHEET_AKUN);
  var data = sheet.getDataRange().getDisplayValues();
  var result = [];
  var headers = data[0];
  
  for (var i = 1; i < data.length; i++) {
    var obj = {};
    var isEmpty = true;
    for (var j = 0; j < headers.length; j++) {
      if (data[i][j] !== "") isEmpty = false;
      obj[headers[j]] = data[i][j];
    }
    if (!isEmpty) result.push(obj); // lewati baris kosong
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

// ==========================================
// doPost: Terima data dari web app
// ==========================================
function doPost(e) {
  var rawData = (e.parameter && e.parameter.payload) ? e.parameter.payload : (e.postData ? e.postData.contents : null);
  if (!rawData) return ContentService.createTextOutput("No Data").setMimeType(ContentService.MimeType.TEXT);
  
  try {
    var requestData = JSON.parse(rawData);

    // ========================================
    // ACTION 1: Update data user + foto avatar
    // ========================================
    if (requestData.action === 'updateUser') {
      var id = requestData.id;
      var updates = requestData.updates;
      
      // Proses simpan foto ke Google Drive (jika ada base64)
      if (updates.avatar && updates.avatar.indexOf('data:image/') === 0) {
        var base64Part = updates.avatar.split(',')[1];
        var decoded = Utilities.base64Decode(base64Part);
        var blob = Utilities.newBlob(decoded, "image/jpeg", "avatar_rohkris_" + new Date().getTime() + ".jpg");

        var folder;
        var folders = DriveApp.getFoldersByName("Avatar_Rohkris");
        if (folders.hasNext()) folder = folders.next();
        else folder = DriveApp.createFolder("Avatar_Rohkris");
        
        var file = folder.createFile(blob);
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        updates.avatar = "https://drive.google.com/uc?export=view&id=" + file.getId();
      }

      // Update baris di spreadsheet (dengan Smart Matching)
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var sheet = ss.getSheetByName(NAMA_SHEET_AKUN);
      var data = sheet.getDataRange().getValues();
      var headers = data[0];
      var idCol = headers.indexOf("id");
      var mathId = parseInt(id);

      for (var i = 1; i < data.length; i++) {
        var isMatch = false;
        // Cek cocok by kolom ID, atau fallback ke urutan baris
        if (idCol > -1 && String(data[i][idCol]) === String(id)) isMatch = true; 
        else if (i === mathId) isMatch = true;

        if (isMatch) {
          for (var key in updates) {
            var targetColName = (key === 'avatar') ? NAMA_KOLOM_FOTO : key;
            var cIdx = headers.indexOf(targetColName);
            if (cIdx > -1) {
              sheet.getRange(i + 1, cIdx + 1).setValue(updates[key]);
            }
          }
          break;
        }
      }
    }

    // ================================================
    // ACTION 2: Catat absensi ke sheet AttendanceLog + AbsensiDetail
    // ================================================
    if (requestData.action === 'recordAttendance') {
      var d = requestData.data || {};
      var ss2 = SpreadsheetApp.getActiveSpreadsheet();
      var logSheet = ss2.getSheetByName("AttendanceLog");
      
      // Buat sheet AttendanceLog otomatis jika belum ada
      if (!logSheet) {
        logSheet = ss2.insertSheet("AttendanceLog");
        var headerRow = ["Timestamp", "Sumber / Tipe", "ID / PJ", "Nama Lengkap", "Kelas", "Keterangan"];
        logSheet.appendRow(headerRow);
        logSheet.getRange("1:1")
          .setFontWeight("bold")
          .setBackground("#3c3c3c")
          .setFontColor("white");
        logSheet.setFrozenRows(1);
        logSheet.setColumnWidth(1, 160);
        logSheet.setColumnWidth(2, 200);
        logSheet.setColumnWidth(4, 200);
        logSheet.setColumnWidth(6, 250);
      }
      
      var source = d.source || "Unknown";
      var ts = new Date();
      
      // Handle BATCH data (per-student detail rows)
      if (source.indexOf("Batch") > -1 && d.batch && Array.isArray(d.batch)) {
        var detailSheet = ss2.getSheetByName("AbsensiDetail");
        if (!detailSheet) {
          detailSheet = ss2.insertSheet("AbsensiDetail");
          detailSheet.appendRow(["Tanggal", "Kelas", "Nama Siswa", "Status", "Penginput", "Waktu Input"]);
          detailSheet.getRange("1:1")
            .setFontWeight("bold")
            .setBackground("#1a365d")
            .setFontColor("white");
          detailSheet.setFrozenRows(1);
          detailSheet.setColumnWidth(1, 120);
          detailSheet.setColumnWidth(2, 80);
          detailSheet.setColumnWidth(3, 200);
          detailSheet.setColumnWidth(4, 100);
          detailSheet.setColumnWidth(5, 160);
          detailSheet.setColumnWidth(6, 160);
        }
        
        // Append each student as a separate row
        for (var b = 0; b < d.batch.length; b++) {
          var student = d.batch[b];
          detailSheet.appendRow([
            student.date || d.date || "", 
            student.userClass || d.class || "", 
            student.userName || "", 
            student.status || "Hadir", 
            student.submittedBy || d.submittedBy || "-", 
            ts
          ]);
        }
        
        // Also log a summary row to the main log
        logSheet.appendRow([
          ts, "We Care Batch Sync", d.submittedBy || "-", 
          "Detail Kelas " + (d.class || "-"), d.class || "-", 
          "Hadir: " + (d.totalPresent || 0) + " | Tidak Hadir: " + (d.totalAbsent || 0) + " → " + d.batch.length + " rows synced"
        ]);
      }
      // Bedakan: data kolektif kelas vs data individu
      else if (source.indexOf("We Care") > -1 || source.indexOf("Budi Pekerti") > -1) {
        var presentCount = d.presentIds ? d.presentIds.length : 0;
        var absentCount  = d.absentIds  ? d.absentIds.length  : 0;
        logSheet.appendRow([
          ts, 
          source, 
          d.submittedBy || "-", 
          "Laporan Kelas " + (d.class || "-"), 
          d.class || "-", 
          "Hadir: " + presentCount + " | Tidak Hadir: " + absentCount
        ]);
      } else {
        // Individu: QR Code atau OTP
        logSheet.appendRow([
          ts, 
          source, 
          d.userId || "-", 
          d.userName || "-", 
          d.userClass || "-", 
          "Check-in Berhasil ✓"
        ]);
      }
    }

    // ================================================
    // ACTION 3: Upload Dokumen PDF ke Google Drive
    // ================================================
    if (requestData.action === 'uploadDocument') {
      var docName = requestData.filename || ("Dokumen_Rohkris_" + new Date().getTime());
      var base64Data = requestData.base64; // tanpa prefix data:application/pdf;base64,
      
      var decoded = Utilities.base64Decode(base64Data);
      var blob = Utilities.newBlob(decoded, "application/pdf", docName + ".pdf");
      
      var folder;
      var folders = DriveApp.getFoldersByName("Arsip_Dokumen_Rohkris");
      if (folders.hasNext()) folder = folders.next();
      else folder = DriveApp.createFolder("Arsip_Dokumen_Rohkris");
      
      var file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      
      return ContentService.createTextOutput(JSON.stringify({ 
        success: true, 
        fileId: file.getId(), 
        url: "https://drive.google.com/file/d/" + file.getId() + "/view" 
      })).setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService.createTextOutput("Success").setMimeType(ContentService.MimeType.TEXT);
  } catch(f) {
    return ContentService.createTextOutput("Error: " + f.message).setMimeType(ContentService.MimeType.TEXT);
  }
}
