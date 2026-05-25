const ALTERNATIVAS = ['A', 'B', 'C', 'D', 'E'];

export function calcularResultado(gabarito, respostasAluno) {
  const detalhes = gabarito.detalhes ?? [];
  let acertos = 0;
  const porQuestao = detalhes.map((q) => {
    const marcada = respostasAluno[q.numero] ?? null;
    const correta = q.respostaCorreta;
    const acertou = marcada === correta;
    if (acertou) acertos += 1;
    return {
      numero: q.numero,
      materia: q.materia,
      marcada,
      correta,
      acertou,
    };
  });
  const total = detalhes.length || gabarito.questoes || 0;
  const erros = total - acertos;
  const nota =
    total > 0 ? Math.round((acertos / total) * 1000) / 10 : 0;

  return { acertos, erros, total, nota, porQuestao };
}

export function simularRespostasEscaneadas(gabarito) {
  const detalhes = gabarito.detalhes ?? [];
  const respostas = {};
  detalhes.forEach((q) => {
    const rand = Math.random();
    if (rand < 0.7) {
      respostas[q.numero] = q.respostaCorreta;
    } else {
      const outras = ALTERNATIVAS.filter((a) => a !== q.respostaCorreta);
      respostas[q.numero] =
        outras[Math.floor(Math.random() * outras.length)];
    }
  });
  return respostas;
}
