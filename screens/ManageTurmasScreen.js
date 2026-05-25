import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { ANOS_ESCOLARES } from '../constants/escola';

export default function ManageTurmasScreen({
  turmas = [],
  alunos = [],
  onBack,
  onSaveTurma,
  onUpdateAlunoTurmas,
}) {
  const [novaTurma, setNovaTurma] = useState('');
  const [anoNovaTurma, setAnoNovaTurma] = useState(ANOS_ESCOLARES[4]);
  const [alunoExpandido, setAlunoExpandido] = useState(null);

  const handleCriarTurma = () => {
    const nome = novaTurma.trim();
    if (!nome) {
      Alert.alert('Nome obrigatório', 'Informe um nome para a turma.');
      return;
    }
    if (turmas.some((t) => t.nome.toLowerCase() === nome.toLowerCase())) {
      Alert.alert('Turma existente', 'Já existe uma turma com este nome.');
      return;
    }
    onSaveTurma?.({ nome, anoEscolar: anoNovaTurma });
    setNovaTurma('');
    Alert.alert('Sucesso', `Turma "${nome}" criada.`);
  };

  const toggleTurmaAluno = (alunoId, turmaId) => {
    const aluno = alunos.find((a) => a.id === alunoId);
    if (!aluno) return;
    const ids = aluno.turmaIds ?? [];
    const jaTem = ids.includes(turmaId);
    const novosIds = jaTem
      ? ids.filter((id) => id !== turmaId)
      : [...ids, turmaId];
    onUpdateAlunoTurmas?.(alunoId, novosIds);
  };

  const nomesTurmasAluno = (aluno) => {
    const ids = aluno.turmaIds ?? [];
    if (ids.length === 0) return 'Nenhuma turma';
    return ids
      .map((id) => turmas.find((t) => t.id === id)?.nome)
      .filter(Boolean)
      .join(', ');
  };

  return (
    <View style={styles.flex}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Personalizar turmas</Text>
        <View style={styles.topSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionTitle}>Turmas</Text>
        <Text style={styles.hint}>
          Crie turmas e associe cada aluno a uma ou mais delas.
        </Text>

        <View style={styles.addTurmaRow}>
          <TextInput
            style={[styles.input, styles.inputFlex]}
            placeholder="Nome da turma (ex: 3º A)"
            placeholderTextColor="#94a3b8"
            value={novaTurma}
            onChangeText={setNovaTurma}
          />
          <TouchableOpacity style={styles.addButton} onPress={handleCriarTurma}>
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.subLabel}>Ano escolar da turma</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.anoScroll}
          contentContainerStyle={styles.anoScrollContent}
        >
          {ANOS_ESCOLARES.map((ano) => {
            const ativo = anoNovaTurma === ano;
            return (
              <TouchableOpacity
                key={ano}
                style={[styles.anoChip, ativo && styles.anoChipActive]}
                onPress={() => setAnoNovaTurma(ano)}
              >
                <Text
                  style={[styles.anoChipText, ativo && styles.anoChipTextActive]}
                >
                  {ano}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {turmas.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Nenhuma turma cadastrada. Crie a primeira turma acima.
            </Text>
          </View>
        ) : (
          <View style={styles.turmaList}>
            {turmas.map((turma) => {
              const total = alunos.filter((a) =>
                (a.turmaIds ?? []).includes(turma.id),
              ).length;
              return (
                <View key={turma.id} style={styles.turmaCard}>
                  <Text style={styles.turmaNome}>{turma.nome}</Text>
                  <Text style={styles.turmaMeta}>
                    {turma.anoEscolar} · {total}{' '}
                    {total === 1 ? 'aluno' : 'alunos'}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        <Text style={[styles.sectionTitle, styles.sectionMargin]}>
          Alunos e turmas
        </Text>

        {alunos.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Nenhum aluno cadastrado. Use "Cadastrar aluno" no painel.
            </Text>
          </View>
        ) : (
          <View style={styles.alunoList}>
            {alunos.map((aluno) => {
              const expandido = alunoExpandido === aluno.id;
              return (
                <View key={aluno.id} style={styles.alunoCard}>
                  <TouchableOpacity
                    style={styles.alunoHeader}
                    onPress={() =>
                      setAlunoExpandido(expandido ? null : aluno.id)
                    }
                    activeOpacity={0.7}
                  >
                    <View style={styles.alunoInfo}>
                      <Text style={styles.alunoNome}>{aluno.nome}</Text>
                      <Text style={styles.alunoMatricula}>
                        Matrícula: {aluno.matricula}
                      </Text>
                      <Text style={styles.alunoTurmasResumo}>
                        Turmas: {nomesTurmasAluno(aluno)}
                      </Text>
                    </View>
                    <Text style={styles.expandIcon}>
                      {expandido ? '▾' : '▸'}
                    </Text>
                  </TouchableOpacity>

                  {expandido && (
                    <View style={styles.turmaSelector}>
                      <Text style={styles.selectorLabel}>
                        Selecione as turmas deste aluno:
                      </Text>
                      {turmas.length === 0 ? (
                        <Text style={styles.selectorEmpty}>
                          Crie turmas antes de associar alunos.
                        </Text>
                      ) : (
                        turmas.map((turma) => {
                          const selecionada = (aluno.turmaIds ?? []).includes(
                            turma.id,
                          );
                          return (
                            <TouchableOpacity
                              key={`${aluno.id}-${turma.id}`}
                              style={[
                                styles.turmaOption,
                                selecionada && styles.turmaOptionActive,
                              ]}
                              onPress={() =>
                                toggleTurmaAluno(aluno.id, turma.id)
                              }
                            >
                              <Text
                                style={[
                                  styles.turmaOptionText,
                                  selecionada && styles.turmaOptionTextActive,
                                ]}
                              >
                                {selecionada ? '✓ ' : ''}
                                {turma.nome} ({turma.anoEscolar})
                              </Text>
                            </TouchableOpacity>
                          );
                        })
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    backgroundColor: '#fff',
  },
  backButton: {
    paddingVertical: 4,
    minWidth: 72,
  },
  backText: {
    fontSize: 16,
    color: '#1e40af',
    fontWeight: '600',
  },
  topTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
  },
  topSpacer: {
    minWidth: 72,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  sectionMargin: {
    marginTop: 28,
  },
  hint: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 16,
    lineHeight: 18,
  },
  subLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
  },
  addTurmaRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#0f172a',
  },
  inputFlex: {
    flex: 1,
  },
  addButton: {
    width: 48,
    backgroundColor: '#1e40af',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '600',
  },
  anoScroll: {
    marginBottom: 16,
    maxHeight: 44,
  },
  anoScrollContent: {
    gap: 8,
    paddingRight: 8,
  },
  anoChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#fff',
  },
  anoChipActive: {
    backgroundColor: '#1e40af',
    borderColor: '#1e40af',
  },
  anoChipText: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '500',
  },
  anoChipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  turmaList: {
    gap: 8,
    marginBottom: 8,
  },
  turmaCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  turmaNome: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },
  turmaMeta: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 4,
  },
  emptyBox: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
  },
  alunoList: {
    gap: 10,
  },
  alunoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  alunoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  alunoInfo: {
    flex: 1,
  },
  alunoNome: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },
  alunoMatricula: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
  },
  alunoTurmasResumo: {
    fontSize: 12,
    color: '#1e40af',
    fontWeight: '500',
    marginTop: 6,
  },
  expandIcon: {
    fontSize: 18,
    color: '#94a3b8',
    marginLeft: 8,
  },
  turmaSelector: {
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    padding: 14,
    backgroundColor: '#f8fafc',
    gap: 8,
  },
  selectorLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 4,
  },
  selectorEmpty: {
    fontSize: 13,
    color: '#94a3b8',
    fontStyle: 'italic',
  },
  turmaOption: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#fff',
  },
  turmaOptionActive: {
    backgroundColor: '#dbeafe',
    borderColor: '#1e40af',
  },
  turmaOptionText: {
    fontSize: 14,
    color: '#475569',
  },
  turmaOptionTextActive: {
    color: '#1e40af',
    fontWeight: '600',
  },
});
