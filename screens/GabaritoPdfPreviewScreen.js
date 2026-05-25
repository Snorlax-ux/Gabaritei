import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { htmlFolhaUnica } from '../utils/pdfHtml';

const ALTERNATIVAS = ['A', 'B', 'C', 'D', 'E'];

export default function GabaritoPdfPreviewScreen({
  gabarito,
  folha,
  turmaNome = '',
  indice = 0,
  total = 1,
  onBack,
  onAnterior,
  onProximo,
}) {
  const [exportando, setExportando] = useState(false);

  const questoes = gabarito?.detalhes?.length
    ? gabarito.detalhes
    : Array.from({ length: gabarito?.questoes ?? 10 }, (_, i) => ({
        numero: i + 1,
        materia: 'Geral',
      }));

  const exportarPdf = async () => {
    if (!folha || !gabarito) return;
    setExportando(true);
    try {
      const html = htmlFolhaUnica(folha, gabarito, turmaNome);
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAsyncAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: `Gabarito - ${folha.alunoNome}`,
        });
      } else {
        Alert.alert('PDF gerado', `Arquivo salvo em: ${uri}`);
      }
    } catch (e) {
      Alert.alert('Erro', e.message || 'Não foi possível gerar o PDF.');
    } finally {
      setExportando(false);
    }
  };

  if (!gabarito || !folha) return null;

  return (
    <View style={styles.flex}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Prévia PDF</Text>
        <View style={styles.topSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.paginaLabel}>
          Folha {indice + 1} de {total}
        </Text>

        <View style={styles.pdfPage}>
          <View style={styles.pdfHeader}>
            <View style={styles.pdfHeaderLeft}>
              <Text style={styles.pdfTitulo}>{gabarito.titulo}</Text>
              <Text style={styles.pdfMeta}>{turmaNome}</Text>
              <Text style={styles.pdfAluno}>Aluno: {folha.alunoNome}</Text>
              <Text style={styles.pdfAluno}>
                Matrícula: {folha.matricula}
              </Text>
            </View>
            <View style={styles.qrBox}>
              <QRCode
                value={folha.qrPayload}
                size={100}
                backgroundColor="#fff"
                color="#0f172a"
              />
              <Text style={styles.qrLabel}>QR único</Text>
            </View>
          </View>

          <View style={styles.tableHeader}>
            <Text style={styles.thQ}>Q.</Text>
            {ALTERNATIVAS.map((a) => (
              <Text key={a} style={styles.thAlt}>
                {a}
              </Text>
            ))}
          </View>

          {questoes.map((q) => (
            <View key={q.numero} style={styles.tableRow}>
              <Text style={styles.tdQ}>{q.numero}</Text>
              {ALTERNATIVAS.map((alt) => (
                <View key={alt} style={styles.bubble}>
                  <Text style={styles.bubbleText}>{alt}</Text>
                </View>
              ))}
            </View>
          ))}

          <Text style={styles.pdfFooter}>
            Gabaritei · Identificação {folha.id.slice(-10)}
          </Text>
        </View>

        <View style={styles.navRow}>
          <TouchableOpacity
            style={[styles.navBtn, indice === 0 && styles.navBtnDisabled]}
            onPress={onAnterior}
            disabled={indice === 0}
          >
            <Text style={styles.navBtnText}>‹ Anterior</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.navBtn,
              indice >= total - 1 && styles.navBtnDisabled,
            ]}
            onPress={onProximo}
            disabled={indice >= total - 1}
          >
            <Text style={styles.navBtnText}>Próximo ›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.exportBtn, exportando && styles.exportBtnDisabled]}
          onPress={exportarPdf}
          disabled={exportando}
        >
          {exportando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.exportBtnText}>
              Exportar PDF desta folha
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#f1f5f9' },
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
  scrollContent: { padding: 20, paddingBottom: 40 },
  paginaLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 12,
    textAlign: 'center',
  },
  pdfPage: {
    backgroundColor: '#fff',
    borderRadius: 4,
    padding: 20,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  pdfHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 2,
    borderBottomColor: '#1e40af',
    paddingBottom: 14,
    marginBottom: 16,
  },
  pdfHeaderLeft: { flex: 1, marginRight: 12 },
  pdfTitulo: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1e40af',
  },
  pdfMeta: { fontSize: 12, color: '#64748b', marginTop: 4 },
  pdfAluno: { fontSize: 13, color: '#334155', marginTop: 4 },
  qrBox: { alignItems: 'center' },
  qrLabel: { fontSize: 10, color: '#64748b', marginTop: 4 },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#1e40af',
    borderRadius: 4,
    paddingVertical: 8,
    marginBottom: 4,
  },
  thQ: {
    width: 32,
    textAlign: 'center',
    fontWeight: '700',
    color: '#fff',
    fontSize: 12,
  },
  thAlt: {
    flex: 1,
    textAlign: 'center',
    fontWeight: '700',
    color: '#fff',
    fontSize: 12,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingVertical: 6,
  },
  tdQ: {
    width: 32,
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 12,
    color: '#334155',
  },
  bubble: {
    flex: 1,
    alignItems: 'center',
  },
  bubbleText: {
    width: 24,
    height: 24,
    lineHeight: 22,
    textAlign: 'center',
    borderWidth: 1.5,
    borderColor: '#334155',
    borderRadius: 12,
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
    overflow: 'hidden',
  },
  pdfFooter: {
    fontSize: 10,
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 16,
  },
  navRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    marginBottom: 12,
  },
  navBtn: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#1e40af',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  navBtnDisabled: { opacity: 0.4 },
  navBtnText: { color: '#1e40af', fontWeight: '600' },
  exportBtn: {
    backgroundColor: '#1e40af',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
  },
  exportBtnDisabled: { opacity: 0.7 },
  exportBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
