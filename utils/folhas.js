import { montarPayloadQrFolha } from './qr';

export function gerarFolhasGabarito(gabarito, alunos) {
  return alunos.map((aluno) => {
    const folhaId = `folha-${gabarito.id}-${aluno.id}`;
    const qrPayload = montarPayloadQrFolha({
      gabaritoId: gabarito.id,
      folhaId,
      aluno,
    });
    return {
      id: folhaId,
      gabaritoId: gabarito.id,
      alunoId: aluno.id,
      alunoNome: aluno.nome,
      matricula: aluno.matricula,
      qrPayload,
      geradoEm: new Date().toISOString(),
    };
  });
}
