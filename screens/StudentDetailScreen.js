import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { montarPayloadQrAluno } from '../utils/qr';

export default function StudentDetailScreen({ aluno, turmas = [], onBack }) {
  if (!aluno) return null;

  const qrCode = aluno.qrCode || montarPayloadQrAluno(aluno);

  const nomesTurmas = (aluno.turmaIds ?? [])
    .map((id) => turmas.find((t) => t.id === id)?.nome)
    .filter(Boolean);

  return (
    <View style={styles.flex}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Detalhes</Text>
        <View style={styles.topSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.nome}>{aluno.nome}</Text>
        <Text style={styles.meta}>Matrícula {aluno.matricula}</Text>

        <View style={styles.qrCard}>
          <Text style={styles.qrLabel}>QR Code do aluno</Text>
          <QRCode
            value={qrCode}
            size={180}
            backgroundColor="#fff"
            color="#0f172a"
          />
          <Text style={styles.qrHint}>
            Gerado automaticamente no cadastro do aluno.
          </Text>
        </View>

        <View style={styles.dadosCard}>
          <Text style={styles.row}>CPF: {aluno.cpf}</Text>
          <Text style={styles.row}>Nascimento: {aluno.dataNascimento}</Text>
          <Text style={styles.row}>
            Turmas:{' '}
            {nomesTurmas.length > 0 ? nomesTurmas.join(', ') : 'Nenhuma'}
          </Text>
        </View>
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
  content: { padding: 24, alignItems: 'center' },
  nome: { fontSize: 22, fontWeight: '700', color: '#0f172a' },
  meta: { fontSize: 15, color: '#64748b', marginTop: 4, marginBottom: 20 },
  qrCard: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 16,
    alignSelf: 'stretch',
  },
  qrLabel: { fontSize: 14, fontWeight: '600', marginBottom: 16, color: '#334155' },
  qrHint: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 18,
  },
  dadosCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignSelf: 'stretch',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 8,
  },
  row: { fontSize: 15, color: '#334155' },
});
