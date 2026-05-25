import { useState, useMemo, useEffect } from 'react';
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

const ALTERNATIVAS = ['A', 'B', 'C', 'D', 'E'];
const MIN_QUESTOES = 1;
const MAX_QUESTOES = 100;

function criarQuestoes(quantidade, materiaPadrao) {
  return Array.from({ length: quantidade }, (_, i) => ({
    numero: i + 1,
    materia: materiaPadrao,
    respostaCorreta: null,
  }));
}

function agruparPorMateria(questoes) {
  const grupos = {};
  questoes.forEach((q) => {
    if (!grupos[q.materia]) {
      grupos[q.materia] = [];
    }
    grupos[q.materia].push(q);
  });
  return Object.entries(grupos).map(([materia, lista]) => ({
    materia,
    questoes: lista.sort((a, b) => a.numero - b.numero),
  }));
}

export default function CreateGabaritoScreen({ turmas = [], onBack, onSave }) {
  const [titulo, setTitulo] = useState('');
  const [numQuestoes, setNumQuestoes] = useState(10);
  const [materias, setMaterias] = useState(['Matemática', 'Português']);
  const [novaMateria, setNovaMateria] = useState('');
  const [vinculoTipo, setVinculoTipo] = useState('turma');
  const [turmaId, setTurmaId] = useState(turmas[0]?.id ?? null);
  const [anoEscolar, setAnoEscolar] = useState(ANOS_ESCOLARES[4]);
  const [questoes, setQuestoes] = useState(() =>
    criarQuestoes(10, 'Matemática'),
  );

  useEffect(() => {
    if (vinculoTipo === 'turma' && turmas.length > 0 && !turmaId) {
      setTurmaId(turmas[0].id);
    }
  }, [turmas, vinculoTipo, turmaId]);

  const materiaPadrao = materias[0] ?? 'Geral';

  useEffect(() => {
    setQuestoes((prev) => {
      if (numQuestoes === prev.length) return prev;
      if (numQuestoes > prev.length) {
        const extras = criarQuestoes(
          numQuestoes - prev.length,
          materiaPadrao,
        ).map((q, i) => ({
          ...q,
          numero: prev.length + i + 1,
        }));
        return [...prev, ...extras];
      }
      return prev.slice(0, numQuestoes).map((q, i) => ({
        ...q,
        numero: i + 1,
      }));
    });
  }, [numQuestoes, materiaPadrao]);

  const grupos = useMemo(() => agruparPorMateria(questoes), [questoes]);

  const alterarNumQuestoes = (delta) => {
    setNumQuestoes((n) =>
      Math.min(MAX_QUESTOES, Math.max(MIN_QUESTOES, n + delta)),
    );
  };

  const adicionarMateria = () => {
    const nome = novaMateria.trim();
    if (!nome) return;
    if (materias.some((m) => m.toLowerCase() === nome.toLowerCase())) {
      Alert.alert('Matéria já existe', 'Escolha outro nome para a matéria.');
      return;
    }
    setMaterias((prev) => [...prev, nome]);
    setNovaMateria('');
  };

  const removerMateria = (nome) => {
    if (materias.length <= 1) {
      Alert.alert('Atenção', 'É necessário ter pelo menos uma matéria.');
      return;
    }
    const fallback = materias.find((m) => m !== nome) ?? 'Geral';
    setMaterias((prev) => prev.filter((m) => m !== nome));
    setQuestoes((prev) =>
      prev.map((q) =>
        q.materia === nome ? { ...q, materia: fallback } : q,
      ),
    );
  };

  const atualizarQuestao = (numero, campo, valor) => {
    setQuestoes((prev) =>
      prev.map((q) =>
        q.numero === numero ? { ...q, [campo]: valor } : q,
      ),
    );
  };

  const aplicarMateriaEmLote = (materia) => {
    setQuestoes((prev) => prev.map((q) => ({ ...q, materia })));
  };

  const handleSalvar = () => {
    if (!titulo.trim()) {
      Alert.alert('Título obrigatório', 'Informe um nome para o gabarito.');
      return;
    }
    const semResposta = questoes.filter((q) => !q.respostaCorreta);
    if (semResposta.length > 0) {
      Alert.alert(
        'Respostas incompletas',
        `Defina a alternativa correta para todas as ${questoes.length} questões.`,
      );
      return;
    }
    if (vinculoTipo === 'turma') {
      if (turmas.length === 0) {
        Alert.alert(
          'Turma obrigatória',
          'Crie uma turma em "Personalizar turmas" ou escolha vincular apenas pelo ano escolar.',
        );
        return;
      }
      if (!turmaId) {
        Alert.alert('Turma obrigatória', 'Selecione a turma deste gabarito.');
        return;
      }
    }
    onSave?.({
      titulo: titulo.trim(),
      questoes: questoes.length,
      materias,
      detalhes: questoes,
      vinculoTipo,
      turmaId: vinculoTipo === 'turma' ? turmaId : null,
      anoEscolar: vinculoTipo === 'ano' ? anoEscolar : null,
    });
  };

  return (
    <View style={styles.flex}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Criar gabarito</Text>
        <View style={styles.topSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>Título do gabarito</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Prova 1º Bimestre"
          placeholderTextColor="#94a3b8"
          value={titulo}
          onChangeText={setTitulo}
        />

        <Text style={styles.sectionTitle}>Vínculo do gabarito</Text>
        <Text style={styles.hint}>
          Escolha se o gabarito será usado por uma turma específica ou por um
          ano escolar inteiro.
        </Text>
        <View style={styles.vinculoToggle}>
          <TouchableOpacity
            style={[
              styles.vinculoOption,
              vinculoTipo === 'turma' && styles.vinculoOptionActive,
            ]}
            onPress={() => setVinculoTipo('turma')}
          >
            <Text
              style={[
                styles.vinculoOptionText,
                vinculoTipo === 'turma' && styles.vinculoOptionTextActive,
              ]}
            >
              Turma específica
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.vinculoOption,
              vinculoTipo === 'ano' && styles.vinculoOptionActive,
            ]}
            onPress={() => setVinculoTipo('ano')}
          >
            <Text
              style={[
                styles.vinculoOptionText,
                vinculoTipo === 'ano' && styles.vinculoOptionTextActive,
              ]}
            >
              Ano escolar
            </Text>
          </TouchableOpacity>
        </View>

        {vinculoTipo === 'turma' ? (
          <>
            {turmas.length === 0 ? (
              <Text style={styles.aviso}>
                Nenhuma turma cadastrada. Crie turmas em "Personalizar turmas"
                ou use a opção "Ano escolar".
              </Text>
            ) : (
              <View style={styles.turmaSelectList}>
                {turmas.map((turma) => {
                  const ativa = turmaId === turma.id;
                  return (
                    <TouchableOpacity
                      key={turma.id}
                      style={[
                        styles.turmaSelectCard,
                        ativa && styles.turmaSelectCardActive,
                      ]}
                      onPress={() => setTurmaId(turma.id)}
                    >
                      <Text
                        style={[
                          styles.turmaSelectNome,
                          ativa && styles.turmaSelectNomeActive,
                        ]}
                      >
                        {turma.nome}
                      </Text>
                      <Text
                        style={[
                          styles.turmaSelectAno,
                          ativa && styles.turmaSelectAnoActive,
                        ]}
                      >
                        {turma.anoEscolar}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.anoScroll}
            contentContainerStyle={styles.anoScrollContent}
          >
            {ANOS_ESCOLARES.map((ano) => {
              const ativo = anoEscolar === ano;
              return (
                <TouchableOpacity
                  key={ano}
                  style={[styles.anoChip, ativo && styles.anoChipActive]}
                  onPress={() => setAnoEscolar(ano)}
                >
                  <Text
                    style={[
                      styles.anoChipText,
                      ativo && styles.anoChipTextActive,
                    ]}
                  >
                    {ano}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        <Text style={styles.label}>Número de questões</Text>
        <View style={styles.counterRow}>
          <TouchableOpacity
            style={styles.counterButton}
            onPress={() => alterarNumQuestoes(-1)}
          >
            <Text style={styles.counterButtonText}>−</Text>
          </TouchableOpacity>
          <Text style={styles.counterValue}>{numQuestoes}</Text>
          <TouchableOpacity
            style={styles.counterButton}
            onPress={() => alterarNumQuestoes(1)}
          >
            <Text style={styles.counterButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Matérias</Text>
        <Text style={styles.hint}>
          Cadastre as matérias e atribua cada questão à matéria correspondente.
        </Text>
        <View style={styles.addMateriaRow}>
          <TextInput
            style={[styles.input, styles.inputFlex]}
            placeholder="Nova matéria"
            placeholderTextColor="#94a3b8"
            value={novaMateria}
            onChangeText={setNovaMateria}
            onSubmitEditing={adicionarMateria}
          />
          <TouchableOpacity style={styles.addButton} onPress={adicionarMateria}>
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.materiaChips}>
          {materias.map((materia) => (
            <View key={materia} style={styles.materiaChip}>
              <Text style={styles.materiaChipText}>{materia}</Text>
              {materias.length > 1 && (
                <TouchableOpacity
                  onPress={() => removerMateria(materia)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.materiaChipRemove}>×</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        <Text style={styles.subLabel}>Aplicar matéria em todas as questões</Text>
        <View style={styles.materiaQuickRow}>
          {materias.map((materia) => (
            <TouchableOpacity
              key={`lote-${materia}`}
              style={styles.materiaQuickChip}
              onPress={() => aplicarMateriaEmLote(materia)}
            >
              <Text style={styles.materiaQuickText}>{materia}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Questões por matéria</Text>
        {grupos.map((grupo) => (
          <View key={grupo.materia} style={styles.grupoMateria}>
            <View style={styles.grupoHeader}>
              <Text style={styles.grupoTitulo}>{grupo.materia}</Text>
              <Text style={styles.grupoCount}>
                {grupo.questoes.length}{' '}
                {grupo.questoes.length === 1 ? 'questão' : 'questões'}
              </Text>
            </View>

            {grupo.questoes.map((questao) => (
              <View key={questao.numero} style={styles.questaoCard}>
                <Text style={styles.questaoNumero}>
                  Questão {questao.numero}
                </Text>

                <Text style={styles.questaoLabel}>Matéria</Text>
                <View style={styles.materiaSelector}>
                  {materias.map((materia) => {
                    const ativa = questao.materia === materia;
                    return (
                      <TouchableOpacity
                        key={`${questao.numero}-${materia}`}
                        style={[
                          styles.materiaOption,
                          ativa && styles.materiaOptionActive,
                        ]}
                        onPress={() =>
                          atualizarQuestao(questao.numero, 'materia', materia)
                        }
                      >
                        <Text
                          style={[
                            styles.materiaOptionText,
                            ativa && styles.materiaOptionTextActive,
                          ]}
                        >
                          {materia}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.questaoLabel}>Alternativa correta</Text>
                <View style={styles.alternativasRow}>
                  {ALTERNATIVAS.map((alt) => {
                    const selecionada = questao.respostaCorreta === alt;
                    return (
                      <TouchableOpacity
                        key={`${questao.numero}-${alt}`}
                        style={[
                          styles.altButton,
                          selecionada && styles.altButtonActive,
                        ]}
                        onPress={() =>
                          atualizarQuestao(
                            questao.numero,
                            'respostaCorreta',
                            alt,
                          )
                        }
                      >
                        <Text
                          style={[
                            styles.altButtonText,
                            selecionada && styles.altButtonTextActive,
                          ]}
                        >
                          {alt}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        ))}

        <TouchableOpacity style={styles.saveButton} onPress={handleSalvar}>
          <Text style={styles.saveButtonText}>Salvar gabarito</Text>
        </TouchableOpacity>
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
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  subLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
    marginTop: 8,
    marginBottom: 8,
  },
  hint: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 12,
    lineHeight: 18,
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
    marginBottom: 16,
  },
  inputFlex: {
    flex: 1,
    marginBottom: 0,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 24,
  },
  counterButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1e40af',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 28,
  },
  counterValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0f172a',
    minWidth: 48,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
    marginTop: 8,
  },
  addMateriaRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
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
  materiaChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  materiaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dbeafe',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  materiaChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e40af',
  },
  materiaChipRemove: {
    fontSize: 18,
    color: '#1e40af',
    fontWeight: '700',
    lineHeight: 20,
  },
  materiaQuickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  materiaQuickChip: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  materiaQuickText: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '500',
  },
  grupoMateria: {
    marginBottom: 20,
  },
  grupoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1e40af',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  grupoTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  grupoCount: {
    fontSize: 13,
    color: '#bfdbfe',
    fontWeight: '500',
  },
  questaoCard: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderTopWidth: 0,
    padding: 14,
  },
  questaoNumero: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 10,
  },
  questaoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 6,
    marginTop: 4,
  },
  materiaSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  materiaOption: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
  },
  materiaOptionActive: {
    backgroundColor: '#1e40af',
    borderColor: '#1e40af',
  },
  materiaOptionText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
  },
  materiaOptionTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  alternativasRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  altButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  altButtonActive: {
    backgroundColor: '#16a34a',
    borderColor: '#16a34a',
  },
  altButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#64748b',
  },
  altButtonTextActive: {
    color: '#fff',
  },
  saveButton: {
    backgroundColor: '#1e40af',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  vinculoToggle: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  vinculoOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  vinculoOptionActive: {
    backgroundColor: '#1e40af',
    borderColor: '#1e40af',
  },
  vinculoOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  vinculoOptionTextActive: {
    color: '#fff',
  },
  turmaSelectList: {
    gap: 8,
    marginBottom: 20,
  },
  turmaSelectCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  turmaSelectCardActive: {
    borderColor: '#1e40af',
    backgroundColor: '#eff6ff',
  },
  turmaSelectNome: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },
  turmaSelectNomeActive: {
    color: '#1e40af',
  },
  turmaSelectAno: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
  },
  turmaSelectAnoActive: {
    color: '#3b82f6',
  },
  aviso: {
    fontSize: 13,
    color: '#b45309',
    backgroundColor: '#fffbeb',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    lineHeight: 18,
  },
  anoScroll: {
    marginBottom: 20,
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
});
