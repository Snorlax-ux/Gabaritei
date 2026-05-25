import { urlQrCode } from './qr';

const ALTERNATIVAS = ['A', 'B', 'C', 'D', 'E'];

function linhasQuestoes(questoes) {
  const nums = questoes.length
    ? questoes.map((q) => q.numero)
    : Array.from({ length: 10 }, (_, i) => i + 1);
  return nums
    .map((num) => {
      const cells = ALTERNATIVAS.map(
        (alt) =>
          `<td class="bubble-cell"><span class="bubble">${alt}</span></td>`,
      ).join('');
      return `<tr><td class="q-num">${num}</td>${cells}</tr>`;
    })
    .join('');
}

function paginaFolha(folha, gabarito, turmaNome) {
  const qrUrl = urlQrCode(folha.qrPayload, 120);
  const total = gabarito.questoes ?? (gabarito.detalhes?.length || 0);
  return `
    <div class="page">
      <div class="header">
        <div class="header-left">
          <h1>${escapeHtml(gabarito.titulo)}</h1>
          <p class="meta">${escapeHtml(turmaNome)} · ${total} questões</p>
          <p class="aluno"><strong>Aluno:</strong> ${escapeHtml(folha.alunoNome)}</p>
          <p class="aluno"><strong>Matrícula:</strong> ${escapeHtml(folha.matricula)}</p>
        </div>
        <div class="qr-box">
          <img src="${qrUrl}" width="120" height="120" alt="QR" />
          <p class="qr-label">Identificação única</p>
        </div>
      </div>
      <table class="gabarito-table">
        <thead>
          <tr>
            <th>Q.</th>
            ${ALTERNATIVAS.map((a) => `<th>${a}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${linhasQuestoes(gabarito.detalhes ?? [])}
        </tbody>
      </table>
      <p class="footer">Gabaritei · Folha ${escapeHtml(folha.id.slice(-8))}</p>
    </div>
  `;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function htmlGabaritoCompleto(gabarito, folhas, turmaNome) {
  const pages = folhas.map((f) => paginaFolha(f, gabarito, turmaNome)).join('');
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <style>
        * { box-sizing: border-box; }
        body { font-family: Helvetica, Arial, sans-serif; margin: 0; color: #0f172a; }
        .page {
          page-break-after: always;
          padding: 28px 32px;
          min-height: 100vh;
        }
        .page:last-child { page-break-after: auto; }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 24px;
          border-bottom: 2px solid #1e40af;
          padding-bottom: 16px;
        }
        h1 { font-size: 20px; margin: 0 0 8px; color: #1e40af; }
        .meta { font-size: 12px; color: #64748b; margin: 0 0 8px; }
        .aluno { font-size: 13px; margin: 4px 0; }
        .qr-box { text-align: center; }
        .qr-label { font-size: 10px; color: #64748b; margin-top: 4px; }
        .gabarito-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }
        .gabarito-table th {
          background: #1e40af;
          color: #fff;
          padding: 8px 4px;
          text-align: center;
        }
        .gabarito-table td {
          border: 1px solid #cbd5e1;
          padding: 6px 4px;
          text-align: center;
        }
        .q-num { font-weight: 700; background: #f1f5f9; width: 36px; }
        .bubble {
          display: inline-block;
          width: 22px;
          height: 22px;
          line-height: 22px;
          border-radius: 50%;
          border: 1.5px solid #334155;
          font-size: 11px;
          font-weight: 600;
        }
        .footer {
          margin-top: 20px;
          font-size: 10px;
          color: #94a3b8;
          text-align: center;
        }
      </style>
    </head>
    <body>${pages}</body>
    </html>
  `;
}

export function htmlFolhaUnica(folha, gabarito, turmaNome) {
  return htmlGabaritoCompleto(gabarito, [folha], turmaNome);
}
