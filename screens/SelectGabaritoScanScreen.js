import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

function rotuloVinculo(gabarito, turmas) {
  if (gabarito.vinculoTipo === 'turma' && gabarito.turmaId) {
    const turma = turmas.find((t) => t.id === gabarito.turmaId);
    return turma ? `Turma: ${turma.nome}` : 'Turma vinculada';
  }
  if (gabarito.vinculoTipo === 'ano' && gabarito.anoEscolar) {
    return `Ano: ${gabarito.anoEscolar}`;
  }
  return null;
}

export default function SelectGabaritoScanScreen({
  gabaritos = [],
  turmas = [],
  onBack,
  onSelect,
}) {
  return (
    <View style={styles.flex}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Escanear gabarito</Text>
        <View style={styles.topSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.intro}>
          Escolha o gabarito que será usado para corrigir as provas escaneadas.
        </Text>

        {gabaritos.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>Nenhum gabarito disponível</Text>
            <Text style={styles.emptyText}>
              Crie um gabarito em "Criar gabarito" antes de iniciar o
              escaneamento.
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {gabaritos.map((gabarito) => {
              const vinculo = rotuloVinculo(gabarito, turmas);
              return (
                <TouchableOpacity
                  key={gabarito.id}
                  style={styles.card}
                  onPress={() => onSelect?.(gabarito)}
                  activeOpacity={0.7}
                >
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardTitle}>{gabarito.titulo}</Text>
                    <Text style={styles.cardMeta}>
                      {gabarito.questoes} questões · {gabarito.data}
                    </Text>
                    {vinculo ? (
                      <Text style={styles.cardVinculo}>{vinculo}</Text>
                    ) : null}
                  </View>
                  <Text style={styles.cardArrow}>›</Text>
                </TouchableOpacity>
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
  intro: {
    fontSize: 15,
    color: '#64748b',
    lineHeight: 22,
    marginBottom: 20,
  },
  list: {
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardInfo: {
    flex: 1,
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  cardMeta: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 4,
  },
  cardVinculo: {
    fontSize: 12,
    color: '#1e40af',
    fontWeight: '600',
    marginTop: 6,
  },
  cardArrow: {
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
});
