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
import { INSTRUCOES_GOOGLE_FORMS } from '../utils/googleForms';

export default function GoogleFormsConfigScreen({
  urlInicial = '',
  onBack,
  onSave,
}) {
  const [url, setUrl] = useState(urlInicial);

  const handleSalvar = () => {
    onSave?.(url.trim());
    Alert.alert(
      'Configuração salva',
      url.trim()
        ? 'As notas corrigidas serão enviadas para sua planilha.'
        : 'Envio desativado até configurar a URL.',
    );
    onBack?.();
  };

  return (
    <View style={styles.flex}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Google Forms</Text>
        <View style={styles.topSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.label}>URL do Web App (Apps Script)</Text>
        <TextInput
          style={styles.input}
          placeholder="https://script.google.com/macros/s/..."
          placeholderTextColor="#94a3b8"
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <View style={styles.instrucoesBox}>
          <Text style={styles.instrucoesTitle}>Como configurar</Text>
          <Text style={styles.instrucoesText}>{INSTRUCOES_GOOGLE_FORMS}</Text>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSalvar}>
          <Text style={styles.saveButtonText}>Salvar configuração</Text>
        </TouchableOpacity>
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
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    color: '#0f172a',
    marginBottom: 20,
  },
  instrucoesBox: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 24,
  },
  instrucoesTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  instrucoesText: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 20,
  },
  saveButton: {
    backgroundColor: '#1e40af',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
