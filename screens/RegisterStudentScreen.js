import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';

function gerarIdUnico() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function apenasDigitos(valor) {
  return valor.replace(/\D/g, '');
}

function formatarCpf(valor) {
  const d = apenasDigitos(valor).slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

function formatarDataNascimento(valor) {
  const d = apenasDigitos(valor).slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

function dataNascimentoValida(dataStr) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dataStr);
  if (!match) return false;
  const dia = Number(match[1]);
  const mes = Number(match[2]);
  const ano = Number(match[3]);
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return false;
  const data = new Date(ano, mes - 1, dia);
  return (
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia
  );
}

function montarPayloadQr(aluno) {
  return JSON.stringify({
    tipo: 'gabaritei-aluno',
    id: aluno.id,
    matricula: aluno.matricula,
    nome: aluno.nome,
  });
}

export default function RegisterStudentScreen({ onBack, onSave }) {
  const [nome, setNome] = useState('');
  const [matricula, setMatricula] = useState('');
  const [cpf, setCpf] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [alunoCadastrado, setAlunoCadastrado] = useState(null);

  const resetarFormulario = () => {
    setNome('');
    setMatricula('');
    setCpf('');
    setDataNascimento('');
    setAlunoCadastrado(null);
  };

  const handleCadastrar = () => {
    const nomeTrim = nome.trim();
    const matriculaTrim = matricula.trim();
    const cpfDigitos = apenasDigitos(cpf);

    if (!nomeTrim) {
      Alert.alert('Campo obrigatório', 'Informe o nome do aluno.');
      return;
    }
    if (!matriculaTrim) {
      Alert.alert('Campo obrigatório', 'Informe a matrícula do aluno.');
      return;
    }
    if (cpfDigitos.length !== 11) {
      Alert.alert('CPF inválido', 'Informe um CPF com 11 dígitos.');
      return;
    }
    if (!dataNascimentoValida(dataNascimento)) {
      Alert.alert(
        'Data inválida',
        'Informe a data de nascimento no formato DD/MM/AAAA.',
      );
      return;
    }

    const aluno = {
      id: gerarIdUnico(),
      nome: nomeTrim,
      matricula: matriculaTrim,
      cpf: formatarCpf(cpfDigitos),
      dataNascimento,
      qrCode: null,
      cadastradoEm: new Date().toISOString(),
    };
    aluno.qrCode = montarPayloadQr(aluno);

    onSave?.(aluno);
    setAlunoCadastrado(aluno);
  };

  if (alunoCadastrado) {
    return (
      <View style={styles.flex}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backText}>‹ Voltar</Text>
          </TouchableOpacity>
          <Text style={styles.topTitle}>Aluno cadastrado</Text>
          <View style={styles.topSpacer} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.successContent}
        >
          <Text style={styles.successTitle}>{alunoCadastrado.nome}</Text>
          <Text style={styles.successMeta}>
            Matrícula {alunoCadastrado.matricula}
          </Text>

          <View style={styles.qrCard}>
            <Text style={styles.qrLabel}>QR Code único do aluno</Text>
            <View style={styles.qrWrapper}>
              <QRCode
                value={alunoCadastrado.qrCode}
                size={200}
                backgroundColor="#fff"
                color="#0f172a"
              />
            </View>
            <Text style={styles.qrHint}>
              Use este código para identificar o aluno nas correções.
            </Text>
          </View>

          <View style={styles.dadosCard}>
            <Text style={styles.dadosRow}>
              <Text style={styles.dadosLabel}>CPF: </Text>
              {alunoCadastrado.cpf}
            </Text>
            <Text style={styles.dadosRow}>
              <Text style={styles.dadosLabel}>Nascimento: </Text>
              {alunoCadastrado.dataNascimento}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={resetarFormulario}
          >
            <Text style={styles.secondaryButtonText}>Cadastrar outro aluno</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.saveButton} onPress={onBack}>
            <Text style={styles.saveButtonText}>Voltar ao painel</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Cadastrar aluno</Text>
        <View style={styles.topSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.hint}>
          Preencha os dados do aluno. Ao salvar, será gerado um QR Code único
          para identificação.
        </Text>

        <Text style={styles.label}>Nome do aluno</Text>
        <TextInput
          style={styles.input}
          placeholder="Nome completo"
          placeholderTextColor="#94a3b8"
          value={nome}
          onChangeText={setNome}
          autoCapitalize="words"
        />

        <Text style={styles.label}>Matrícula</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: 2026001234"
          placeholderTextColor="#94a3b8"
          value={matricula}
          onChangeText={setMatricula}
          autoCapitalize="characters"
        />

        <Text style={styles.label}>CPF</Text>
        <TextInput
          style={styles.input}
          placeholder="000.000.000-00"
          placeholderTextColor="#94a3b8"
          value={cpf}
          onChangeText={(text) => setCpf(formatarCpf(text))}
          keyboardType="numeric"
          maxLength={14}
        />

        <Text style={styles.label}>Data de nascimento</Text>
        <TextInput
          style={styles.input}
          placeholder="DD/MM/AAAA"
          placeholderTextColor="#94a3b8"
          value={dataNascimento}
          onChangeText={(text) => setDataNascimento(formatarDataNascimento(text))}
          keyboardType="numeric"
          maxLength={10}
        />

        <TouchableOpacity style={styles.saveButton} onPress={handleCadastrar}>
          <Text style={styles.saveButtonText}>Cadastrar aluno</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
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
  successContent: {
    padding: 24,
    paddingBottom: 40,
    alignItems: 'center',
  },
  hint: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 20,
    lineHeight: 18,
  },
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
    fontSize: 16,
    color: '#0f172a',
    marginBottom: 16,
  },
  saveButton: {
    backgroundColor: '#1e40af',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    alignSelf: 'stretch',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#1e40af',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    alignSelf: 'stretch',
    marginBottom: 12,
  },
  secondaryButtonText: {
    color: '#1e40af',
    fontSize: 16,
    fontWeight: '600',
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
  },
  successMeta: {
    fontSize: 15,
    color: '#64748b',
    marginTop: 6,
    marginBottom: 24,
  },
  qrCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignSelf: 'stretch',
    marginBottom: 16,
  },
  qrLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 16,
  },
  qrWrapper: {
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  qrHint: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 18,
  },
  dadosCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignSelf: 'stretch',
    marginBottom: 24,
    gap: 8,
  },
  dadosRow: {
    fontSize: 15,
    color: '#334155',
  },
  dadosLabel: {
    fontWeight: '600',
    color: '#0f172a',
  },
});
