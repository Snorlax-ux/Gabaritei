export async function enviarParaGoogleForms(webhookUrl, dados) {
  if (!webhookUrl?.trim()) {
    return {
      ok: false,
      erro: 'URL do Google Forms não configurada.',
    };
  }

  try {
    const response = await fetch(webhookUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });

    if (!response.ok) {
      const texto = await response.text().catch(() => '');
      return {
        ok: false,
        erro: `Falha ao enviar (${response.status}). ${texto}`.trim(),
      };
    }

    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      erro: e.message || 'Erro de rede ao enviar para o Google Forms.',
    };
  }
}

export function montarPayloadEnvio({
  gabarito,
  aluno,
  folha,
  resultado,
}) {
  return {
    timestamp: new Date().toISOString(),
    gabaritoId: gabarito.id,
    gabaritoTitulo: gabarito.titulo,
    folhaId: folha?.id ?? null,
    alunoId: aluno.id,
    alunoNome: aluno.nome,
    matricula: aluno.matricula,
    acertos: resultado.acertos,
    erros: resultado.erros,
    totalQuestoes: resultado.total,
    nota: resultado.nota,
    notaPercentual: `${resultado.nota}%`,
  };
}

export const INSTRUCOES_GOOGLE_FORMS = `Para receber notas na planilha do Google Forms:

1. Crie um Google Form vinculado a uma planilha.
2. Em Extensões → Apps Script, cole um script que receba POST JSON e grave na planilha.
3. Publique como "Aplicativo da Web" (qualquer pessoa com o link).
4. Cole a URL gerada em Configurar Google Forms no app.

Campos enviados: alunoNome, matricula, gabaritoTitulo, acertos, erros, nota, notaPercentual.`;
