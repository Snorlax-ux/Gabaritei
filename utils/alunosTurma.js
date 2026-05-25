export function alunosDaTurma(alunos, turmaId) {
  return alunos.filter((a) => (a.turmaIds ?? []).includes(turmaId));
}

export function alunosDoAno(alunos, turmas, anoEscolar) {
  const turmaIdsDoAno = turmas
    .filter((t) => t.anoEscolar === anoEscolar)
    .map((t) => t.id);
  return alunos.filter((a) =>
    (a.turmaIds ?? []).some((id) => turmaIdsDoAno.includes(id)),
  );
}

export function alunosParaGabarito(gabarito, alunos, turmas) {
  if (!gabarito) return [];
  if (gabarito.vinculoTipo === 'turma' && gabarito.turmaId) {
    return alunosDaTurma(alunos, gabarito.turmaId);
  }
  if (gabarito.vinculoTipo === 'ano' && gabarito.anoEscolar) {
    return alunosDoAno(alunos, turmas, gabarito.anoEscolar);
  }
  return [];
}
