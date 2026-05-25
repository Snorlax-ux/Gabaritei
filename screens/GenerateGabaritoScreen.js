import { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { alunosParaGabarito } from '../utils/alunosTurma';
import { gerarFolhasGabarito } from '../utils/folhas';
import { htmlGabaritoCompleto } from '../utils/pdfHtml';

function rotuloVinculo(gabarito, turmas) {
  if (gabarito.vinculoTipo === 'turma' && gabarito.turmaId) {
    const turma = turmas.find((t) => t.id === gabarito.turmaId);
    return turma ? turma.nome : 'Turma';
  }
  if (gabarito.vinculoTipo === 'ano' && gabarito.anoEscolar) {
    return gabarito.anoEscolar;
  }
  return 'Sem vínculo';
}

export default function GenerateGabaritoScreen({
  gabaritos = [],
  alunos = [],
  turmas = [],
  onBack,
  onGerarFolhas,
  onPreviewFolha,
}) {
  const [gabaritoId, setGabaritoId] = useState(gabaritos[0]?.id ?? null);
  const [exportando, setExportando] = useState(false);

  const gabarito = gabaritos.find((g) => g.id === gabaritoId);
  const alunosGabarito = useMemo(
    () => (gabarito ? alunosParaGabarito(gabarito, alunos, turmas) : []),
    [gabarito, alunos, turmas],
  );
  const folhas = gabarito?.folhas ?? [];
  const turmaNome = gabarito ? rotuloVinculo(gabarito, turmas) : '';

  const handleGerarFolhas = () => {
    if (!gabarito) return;
    if (alunosGabarito.length === 0) {
      Alert.alert(
        'Sem alunos',
        'Cadastre alunos na turma/ano deste gabarito em "Personalizar turmas" antes de gerar.',
      );
      return;
    }
    const novasFolhas = gerarFolhasGabarito(gabarito, alunosGabarito);
    onGerarFolhas?.(gabarito.id, novasFolhas);
    Alert.alert(
      'Folhas geradas',
      `${novasFolhas.length} gabarito(s) com QR Code único foram criados.`,
    );
  };

  const handleExportarTodosPdf = async () => {
    if (!gabarito || folhas.length === 0) {
      Alert.alert('Gere as folhas', 'Clique em "Gerar folhas com QR" primeiro.');
      return;
    }
    setExportando(true);
    try {
      const html = htmlGabaritoCompleto(gabarito, folhas, turmaNome);
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAsyncAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: `Gabaritos - ${gabarito.titulo}`,
        });
      } else {
        Alert.alert('PDF gerado', uri);
      }
    } catch (e) {
      Alert.alert('Erro', e.message || 'Não foi possível gerar o PDF.');
    } finally {
      setExportando(false);
    }
  };

  return (
    <View style={styles.flex}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Gerar gabaritos</Text>
        <View style={styles.topSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.intro}>
          Cada aluno da turma recebe um gabarito com QR Code exclusivo para
          identificação automática na correção.
        </Text>

        {gabaritos.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Crie um gabarito antes de gerar as folhas para os alunos.
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.label}>Selecione o gabarito</Text>
            <View style={styles.gabaritoList}>
              {gabaritos.map((g) => {
                const ativo = g.id === gabaritoId;
                return (
                  <TouchableOpacity
                    key={g.id}
                    style={[
                      styles.gabaritoCard,
                      ativo && styles.gabaritoCardActive,
                    ]}
                    onPress={() => setGabaritoId(g.id)}
                  >
                    <Text
                      style={[
                        styles.gabaritoTitle,
                        ativo && styles.gabaritoTitleActive,
                      ]}
                    >
                      {g.titulo}
                    </Text>
                    <Text style={styles.gabaritoMeta}>
                      {g.questoes} questões · {rotuloVinculo(g, turmas)}
                    </Text>
                    <Text style={styles.folhasCount}>
                      {(g.folhas ?? []).length} folha(s) gerada(s)
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {gabarito && (
              <View style={styles.statsCard}>
                <Text style={styles.statsTitle}>Alunos elegíveis</Text>
                <Text style={styles.statsValue}>{alunosGabarito.length}</Text>
                <Text style={styles.statsHint}>
                  Alunos na turma/ano vinculado a este gabarito
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handleGerarFolhas}
            >
              <Text style={styles.primaryBtnText}>
                Gerar folhas com QR único
              </Text>
            </TouchableOpacity>

            {folhas.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>
                  Folhas geradas ({folhas.length})
                </Text>
                {folhas.map((folha, idx) => (
                  <TouchableOpacity
                    key={folha.id}
                    style={styles.folhaRow}
                    onPress={() =>
                      onPreviewFolha?.(gabarito, folha, idx, folhas.length)
                    }
                  >
                    <View>
                      <Text style={styles.folhaNome}>{folha.alunoNome}</Text>
                      <Text style={styles.folhaMeta}>
                        Mat. {folha.matricula}
                      </Text>
                    </View>
                    <Text style={styles.folhaAction}>Ver PDF ›</Text>
                  </TouchableOpacity>
                ))}

                <TouchableOpacity
                  style={[
                    styles.exportAllBtn,
                    exportando && styles.exportAllBtnDisabled,
                  ]}
                  onPress={handleExportarTodosPdf}
                  disabled={exportando}
                >
                  {exportando ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.exportAllText}>
                      Exportar PDF de todos os alunos
                    </Text>
                  )}
                </TouchableOpacity>
              </>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#f8fafc' },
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
  backButton: { paddingVertical: 4, minWidth: 72 },
  backText: { fontSize: 16, color: '#1e40af', fontWeight: '600' },
  topTitle: { fontSize: 17, fontWeight: '700', color: '#0f172a' },
  topSpacer: { minWidth: 72 },
  scroll: { flex: 1 },
  scrollContent: { padding: 24, paddingBottom: 40 },
  intro: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  gabaritoList: { gap: 8, marginBottom: 16 },
  gabaritoCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  gabaritoCardActive: {
    borderColor: '#1e40af',
    backgroundColor: '#eff6ff',
  },
  gabaritoTitle: { fontSize: 15, fontWeight: '600', color: '#0f172a' },
  gabaritoTitleActive: { color: '#1e40af' },
  gabaritoMeta: { fontSize: 13, color: '#64748b', marginTop: 4 },
  folhasCount: { fontSize: 12, color: '#1e40af', marginTop: 6, fontWeight: '500' },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  statsTitle: { fontSize: 13, color: '#64748b' },
  statsValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#1e40af',
    marginVertical: 4,
  },
  statsHint: { fontSize: 12, color: '#94a3b8', textAlign: 'center' },
  primaryBtn: {
    backgroundColor: '#16a34a',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 10,
  },
  folhaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  folhaNome: { fontSize: 15, fontWeight: '600', color: '#0f172a' },
  folhaMeta: { fontSize: 12, color: '#64748b', marginTop: 2 },
  folhaAction: { fontSize: 14, color: '#1e40af', fontWeight: '600' },
  exportAllBtn: {
    backgroundColor: '#1e40af',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  exportAllBtnDisabled: { opacity: 0.7 },
  exportAllText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  emptyBox: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 10,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  emptyText: { fontSize: 14, color: '#64748b', textAlign: 'center' },
});
