import { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import {
  calcularResultado,
  simularRespostasEscaneadas,
} from '../utils/correcao';
import { parseQrPayload } from '../utils/qr';

function rotuloVinculo(gabarito, turmas) {
  if (gabarito.vinculoTipo === 'turma' && gabarito.turmaId) {
    const turma = turmas.find((t) => t.id === gabarito.turmaId);
    return turma ? turma.nome : 'Turma vinculada';
  }
  if (gabarito.vinculoTipo === 'ano' && gabarito.anoEscolar) {
    return gabarito.anoEscolar;
  }
  return 'Sem vínculo';
}

export default function ScanGabaritoScreen({
  gabarito,
  alunos = [],
  turmas = [],
  resultados = [],
  onBack,
  onCorrecaoCompleta,
}) {
  const [escaneando, setEscaneando] = useState(false);
  const [ultimoResultado, setUltimoResultado] = useState(null);

  const folhas = gabarito?.folhas ?? [];
  const folhasCorrigidas = useMemo(
    () =>
      new Set(
        resultados
          .filter((r) => r.gabaritoId === gabarito?.id)
          .map((r) => r.folhaId),
      ),
    [resultados, gabarito?.id],
  );
  const folhasPendentes = folhas.filter((f) => !folhasCorrigidas.has(f.id));

  if (!gabarito) return null;

  const handleEscanear = async () => {
    if (escaneando) return;

    if (folhas.length === 0) {
      Alert.alert(
        'Folhas não geradas',
        'Gere os gabaritos com QR em "Gerar gabaritos" antes de escanear.',
      );
      return;
    }

    if (folhasPendentes.length === 0) {
      Alert.alert('Concluído', 'Todas as folhas deste gabarito já foram corrigidas.');
      return;
    }

    setEscaneando(true);
    setUltimoResultado(null);

    const folha =
      folhasPendentes[Math.floor(Math.random() * folhasPendentes.length)];
    const qrData = parseQrPayload(folha.qrPayload);
    const aluno =
      alunos.find((a) => a.id === folha.alunoId) ?? {
        id: folha.alunoId,
        nome: folha.alunoNome,
        matricula: folha.matricula,
      };

    await new Promise((r) => setTimeout(r, 1500));

    const respostasSimuladas = simularRespostasEscaneadas(gabarito);
    const resultado = calcularResultado(gabarito, respostasSimuladas);

    setEscaneando(false);
    setUltimoResultado({ aluno, folha, qrData, resultado });

    onCorrecaoCompleta?.({
      gabarito,
      aluno,
      folha,
      resultado,
      qrData,
    });
  };

  return (
    <View style={styles.flex}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle} numberOfLines={1}>
          Escaneando
        </Text>
        <View style={styles.topSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>{gabarito.titulo}</Text>
          <Text style={styles.infoMeta}>
            {gabarito.questoes} questões · {rotuloVinculo(gabarito, turmas)}
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{folhasCorrigidas.size}</Text>
              <Text style={styles.statLabel}>Corrigidos</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{folhasPendentes.length}</Text>
              <Text style={styles.statLabel}>Pendentes</Text>
            </View>
          </View>
        </View>

        <View style={styles.cameraArea}>
          <View style={styles.cameraFrame}>
            <Text style={styles.cameraIcon}>📷</Text>
            <Text style={styles.cameraHint}>
              Leitura do QR único + marcações do gabarito
            </Text>
            {escaneando ? (
              <ActivityIndicator
                size="large"
                color="#60a5fa"
                style={{ marginTop: 16 }}
              />
            ) : (
              <Text style={styles.cameraSubhint}>
                O aluno é identificado automaticamente pelo QR da folha
              </Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.scanButton, escaneando && styles.scanButtonDisabled]}
          onPress={handleEscanear}
          disabled={escaneando}
        >
          <Text style={styles.scanButtonText}>
            {escaneando ? 'Processando...' : 'Escanear prova'}
          </Text>
        </TouchableOpacity>

        {ultimoResultado && (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>Última correção</Text>
            <Text style={styles.resultAluno}>
              {ultimoResultado.aluno.nome}
            </Text>
            <Text style={styles.resultMeta}>
              Mat. {ultimoResultado.aluno.matricula}
            </Text>
            <View style={styles.notaRow}>
              <Text style={styles.notaValue}>
                {ultimoResultado.resultado.nota}%
              </Text>
              <Text style={styles.notaDetalhe}>
                {ultimoResultado.resultado.acertos} acertos ·{' '}
                {ultimoResultado.resultado.erros} erros
              </Text>
            </View>
            <Text style={styles.enviadoHint}>
              Nota enviada para a planilha (se Google Forms configurado)
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#0f172a' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1e293b',
  },
  backButton: { paddingVertical: 4, minWidth: 72 },
  backText: { fontSize: 16, color: '#93c5fd', fontWeight: '600' },
  topTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#f8fafc',
    flex: 1,
    textAlign: 'center',
  },
  topSpacer: { minWidth: 72 },
  content: { padding: 20, paddingBottom: 40 },
  infoCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  infoTitle: { fontSize: 16, fontWeight: '700', color: '#f8fafc' },
  infoMeta: { fontSize: 13, color: '#94a3b8', marginTop: 4 },
  statsRow: { flexDirection: 'row', marginTop: 12, gap: 24 },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '700', color: '#60a5fa' },
  statLabel: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  cameraArea: { marginBottom: 20 },
  cameraFrame: {
    aspectRatio: 0.85,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    borderWidth: 2,
    borderColor: '#334155',
    borderStyle: 'dashed',
  },
  cameraIcon: { fontSize: 48, marginBottom: 16 },
  cameraHint: {
    fontSize: 15,
    color: '#e2e8f0',
    textAlign: 'center',
    fontWeight: '600',
  },
  cameraSubhint: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 8,
  },
  scanButton: {
    backgroundColor: '#1e40af',
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: 'center',
  },
  scanButtonDisabled: { opacity: 0.6 },
  scanButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  resultCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#16a34a',
  },
  resultTitle: {
    fontSize: 12,
    color: '#86efac',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  resultAluno: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f8fafc',
    marginTop: 8,
  },
  resultMeta: { fontSize: 13, color: '#94a3b8', marginTop: 2 },
  notaRow: { marginTop: 12 },
  notaValue: { fontSize: 32, fontWeight: '700', color: '#4ade80' },
  notaDetalhe: { fontSize: 14, color: '#cbd5e1', marginTop: 4 },
  enviadoHint: { fontSize: 12, color: '#64748b', marginTop: 10 },
});
