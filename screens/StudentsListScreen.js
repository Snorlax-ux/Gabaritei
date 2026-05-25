import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

export default function StudentsListScreen({
  alunos = [],
  onBack,
  onCadastrar,
  onVerAluno,
}) {
  return (
    <View style={styles.flex}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Alunos</Text>
        <TouchableOpacity onPress={onCadastrar} style={styles.addHeaderBtn}>
          <Text style={styles.addHeaderText}>+ Novo</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        {alunos.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>👤</Text>
            <Text style={styles.emptyTitle}>Nenhum aluno cadastrado</Text>
            <Text style={styles.emptyText}>
              Cadastre alunos para gerar gabaritos com QR Code único e
              identificá-los na correção.
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={onCadastrar}>
              <Text style={styles.primaryBtnText}>Cadastrar primeiro aluno</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.list}>
            {alunos.map((aluno) => (
              <TouchableOpacity
                key={aluno.id}
                style={styles.card}
                onPress={() => onVerAluno?.(aluno)}
                activeOpacity={0.7}
              >
                <View style={styles.cardInfo}>
                  <Text style={styles.nome}>{aluno.nome}</Text>
                  <Text style={styles.meta}>Matrícula {aluno.matricula}</Text>
                  <Text style={styles.meta}>CPF {aluno.cpf}</Text>
                </View>
                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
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
  addHeaderBtn: { minWidth: 72, alignItems: 'flex-end' },
  addHeaderText: { fontSize: 15, color: '#1e40af', fontWeight: '600' },
  scroll: { flex: 1 },
  scrollContent: { padding: 24, paddingBottom: 40 },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
  },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#334155' },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
    marginBottom: 20,
  },
  primaryBtn: {
    backgroundColor: '#1e40af',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  list: { gap: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardInfo: { flex: 1 },
  nome: { fontSize: 16, fontWeight: '600', color: '#0f172a' },
  meta: { fontSize: 13, color: '#64748b', marginTop: 2 },
  arrow: { fontSize: 24, color: '#94a3b8' },
});
