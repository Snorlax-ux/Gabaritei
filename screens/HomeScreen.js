import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

const MENU_ITEMS = [
  {
    id: 'criar',
    title: 'Criar gabarito',
    description: 'Monte um novo gabarito de prova',
    icon: '📝',
  },
  {
    id: 'gerar',
    title: 'Gerar gabaritos',
    description: 'PDF com QR único por aluno',
    getDescription: (folhas) =>
      folhas > 0
        ? `${folhas} folha(s) com QR gerada(s)`
        : 'PDF com QR único por aluno',
    icon: '📄',
  },
  {
    id: 'escanear',
    title: 'Escanear gabarito',
    description: 'Leia e corrija provas dos alunos',
    icon: '📷',
  },
  {
    id: 'aluno',
    title: 'Cadastrar aluno',
    description: 'Adicione alunos à sua turma',
    getDescription: (total) =>
      total > 0
        ? `${total} aluno${total === 1 ? '' : 's'} cadastrado${total === 1 ? '' : 's'}`
        : 'Adicione alunos à sua turma',
    icon: '👤',
  },
  {
    id: 'turmas',
    title: 'Personalizar turmas',
    description: 'Organize alunos em turmas',
    getDescription: (total) =>
      total > 0
        ? `${total} turma${total === 1 ? '' : 's'} cadastrada${total === 1 ? '' : 's'}`
        : 'Organize alunos em turmas',
    icon: '🏫',
  },
  {
    id: 'forms',
    title: 'Google Forms',
    description: 'Enviar notas para planilha',
    icon: '📊',
  },
];

function rotuloVinculo(gabarito, turmas) {
  if (gabarito.vinculoTipo === 'turma' && gabarito.turmaId) {
    const turma = turmas.find((t) => t.id === gabarito.turmaId);
    return turma ? turma.nome : null;
  }
  if (gabarito.vinculoTipo === 'ano' && gabarito.anoEscolar) {
    return gabarito.anoEscolar;
  }
  return null;
}

export default function HomeScreen({
  gabaritos = [],
  totalAlunos = 0,
  totalTurmas = 0,
  totalFolhasGeradas = 0,
  turmas = [],
  onAction,
  onLogout,
}) {
  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.scroll}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>Gabaritei</Text>
          <Text style={styles.subtitle}>Painel do professor</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Ações</Text>
      <View style={styles.menu}>
        {MENU_ITEMS.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.menuCard}
            onPress={() => onAction?.(item.id)}
            activeOpacity={0.7}
          >
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuDescription}>
                {item.getDescription
                  ? item.getDescription(
                      item.id === 'turmas'
                        ? totalTurmas
                        : item.id === 'gerar'
                          ? totalFolhasGeradas
                          : totalAlunos,
                    )
                  : item.description}
              </Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Visão geral dos gabaritos</Text>
      {gabaritos.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>Nenhum gabarito criado</Text>
          <Text style={styles.emptyText}>
            Use "Criar gabarito" para começar a montar suas provas.
          </Text>
        </View>
      ) : (
        <View style={styles.gabaritoList}>
          {gabaritos.map((gabarito) => {
            const vinculo = rotuloVinculo(gabarito, turmas);
            return (
            <View key={gabarito.id} style={styles.gabaritoCard}>
              <View style={styles.gabaritoInfo}>
                <Text style={styles.gabaritoTitle}>{gabarito.titulo}</Text>
                <Text style={styles.gabaritoMeta}>
                  {gabarito.questoes} questões · {gabarito.data}
                  {vinculo ? ` · ${vinculo}` : ''}
                </Text>
              </View>
              <View style={styles.gabaritoBadge}>
                <Text style={styles.gabaritoBadgeText}>
                  {gabarito.alunosCorrigidos ?? 0} corrigidos
                </Text>
              </View>
            </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scroll: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 28,
  },
  logo: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1e40af',
  },
  subtitle: {
    fontSize: 15,
    color: '#64748b',
    marginTop: 4,
  },
  logoutButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#e2e8f0',
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 12,
  },
  menu: {
    gap: 12,
    marginBottom: 32,
  },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  menuIcon: {
    fontSize: 28,
    marginRight: 14,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  menuDescription: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
  },
  menuArrow: {
    fontSize: 24,
    color: '#94a3b8',
    fontWeight: '300',
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#334155',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  gabaritoList: {
    gap: 10,
  },
  gabaritoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  gabaritoInfo: {
    flex: 1,
    marginRight: 12,
  },
  gabaritoTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },
  gabaritoMeta: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 4,
  },
  gabaritoBadge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  gabaritoBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1e40af',
  },
});
