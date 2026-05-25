export function montarPayloadQrAluno(aluno) {
  return JSON.stringify({
    tipo: 'gabaritei-aluno',
    id: aluno.id,
    matricula: aluno.matricula,
    nome: aluno.nome,
  });
}

export function montarPayloadQrFolha({ gabaritoId, folhaId, aluno }) {
  return JSON.stringify({
    tipo: 'gabaritei-folha',
    gabaritoId,
    folhaId,
    alunoId: aluno.id,
    matricula: aluno.matricula,
    nome: aluno.nome,
  });
}

export function parseQrPayload(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function urlQrCode(payload, size = 140) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(payload)}`;
}
