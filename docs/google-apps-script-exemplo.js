/**
 * Cole este código em Extensões → Apps Script na planilha do Google Forms.
 * Publique como "Aplicativo da Web": Executar como "Eu", Acesso "Qualquer pessoa".
 * Use a URL gerada no app Gabaritei → Google Forms.
 */
function doPost(e) {
  try {
    const sheet =
      SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Respostas') ||
      SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    const data = JSON.parse(e.postData.contents);

    sheet.appendRow([
      new Date(data.timestamp || new Date().toISOString()),
      data.alunoNome || '',
      data.matricula || '',
      data.gabaritoTitulo || '',
      data.acertos ?? '',
      data.erros ?? '',
      data.nota ?? '',
      data.notaPercentual || '',
      data.folhaId || '',
      data.gabaritoId || '',
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true }),
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: err.message }),
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
