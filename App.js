import { useState, useEffect, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, SafeAreaView, StyleSheet, ActivityIndicator, View } from 'react-native';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import CreateGabaritoScreen from './screens/CreateGabaritoScreen';
import RegisterStudentScreen from './screens/RegisterStudentScreen';
import SelectGabaritoScanScreen from './screens/SelectGabaritoScanScreen';
import ScanGabaritoScreen from './screens/ScanGabaritoScreen';
import ManageTurmasScreen from './screens/ManageTurmasScreen';
import GenerateGabaritoScreen from './screens/GenerateGabaritoScreen';
import GabaritoPdfPreviewScreen from './screens/GabaritoPdfPreviewScreen';
import StudentsListScreen from './screens/StudentsListScreen';
import StudentDetailScreen from './screens/StudentDetailScreen';
import GoogleFormsConfigScreen from './screens/GoogleFormsConfigScreen';

import { gerarFolhasGabarito } from './utils/folhas';
import { alunosParaGabarito } from './utils/alunosTurma';
import {
  enviarParaGoogleForms,
  montarPayloadEnvio,
} from './utils/googleForms';
import {
  carregarDados,
  salvarAlunos,
  salvarTurmas,
  salvarGabaritos,
  salvarGoogleFormsUrl,
  salvarResultados,
} from './utils/storage';

const MOCK_GABARITOS = [
  {
    id: '1',
    titulo: 'Prova de Matemática — 1º Bimestre',
    questoes: 20,
    data: '15/05/2026',
    alunosCorrigidos: 0,
    vinculoTipo: 'turma',
    turmaId: 'turma-1',
    anoEscolar: null,
    folhas: [],
    detalhes: Array.from({ length: 20 }, (_, i) => ({
      numero: i + 1,
      materia: i < 10 ? 'Matemática' : 'Português',
      respostaCorreta: ['A', 'B', 'C', 'D', 'E'][i % 5],
    })),
  },
  {
    id: '2',
    titulo: 'Avaliação de Português',
    questoes: 15,
    data: '10/05/2026',
    alunosCorrigidos: 0,
    vinculoTipo: 'ano',
    turmaId: null,
    anoEscolar: '6º ano',
    folhas: [],
    detalhes: Array.from({ length: 15 }, (_, i) => ({
      numero: i + 1,
      materia: 'Português',
      respostaCorreta: 'A',
    })),
  },
];

const MOCK_TURMAS = [
  { id: 'turma-1', nome: '6º A — Manhã', anoEscolar: '6º ano' },
  { id: 'turma-2', nome: '6º B — Tarde', anoEscolar: '6º ano' },
];

const MOCK_ALUNOS = [
  {
    id: 'aluno-1',
    nome: 'Ana Silva',
    matricula: '2026001',
    cpf: '111.111.111-11',
    dataNascimento: '15/03/2014',
    turmaIds: ['turma-1'],
    qrCode: '',
    cadastradoEm: new Date().toISOString(),
  },
  {
    id: 'aluno-2',
    nome: 'Bruno Costa',
    matricula: '2026002',
    cpf: '222.222.222-22',
    dataNascimento: '20/07/2014',
    turmaIds: ['turma-1'],
    qrCode: '',
    cadastradoEm: new Date().toISOString(),
  },
  {
    id: 'aluno-3',
    nome: 'Carla Mendes',
    matricula: '2026003',
    cpf: '333.333.333-33',
    dataNascimento: '01/11/2014',
    turmaIds: ['turma-1', 'turma-2'],
    qrCode: '',
    cadastradoEm: new Date().toISOString(),
  },
].map((a) => ({
  ...a,
  qrCode: JSON.stringify({
    tipo: 'gabaritei-aluno',
    id: a.id,
    matricula: a.matricula,
    nome: a.nome,
  }),
}));

function formatarData() {
  const hoje = new Date();
  const dia = String(hoje.getDate()).padStart(2, '0');
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const ano = hoje.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

function rotuloVinculo(gabarito, turmas) {
  if (gabarito.vinculoTipo === 'turma' && gabarito.turmaId) {
    const turma = turmas.find((t) => t.id === gabarito.turmaId);
    return turma ? turma.nome : '';
  }
  if (gabarito.vinculoTipo === 'ano' && gabarito.anoEscolar) {
    return gabarito.anoEscolar;
  }
  return '';
}

export default function App() {
  const [carregando, setCarregando] = useState(true);
  const [screen, setScreen] = useState('login');
  const [gabaritos, setGabaritos] = useState(MOCK_GABARITOS);
  const [alunos, setAlunos] = useState(MOCK_ALUNOS);
  const [turmas, setTurmas] = useState(MOCK_TURMAS);
  const [resultados, setResultados] = useState([]);
  const [googleFormsUrl, setGoogleFormsUrl] = useState('');
  const [gabaritoEscaneando, setGabaritoEscaneando] = useState(null);
  const [previewCtx, setPreviewCtx] = useState(null);
  const [alunoSelecionado, setAlunoSelecionado] = useState(null);

  useEffect(() => {
    (async () => {
      const dados = await carregarDados();
      if (dados.gabaritos) setGabaritos(dados.gabaritos);
      if (dados.alunos) setAlunos(dados.alunos);
      if (dados.turmas) setTurmas(dados.turmas);
      if (dados.resultados?.length) setResultados(dados.resultados);
      setGoogleFormsUrl(dados.googleFormsUrl || '');
      setCarregando(false);
    })();
  }, []);

  useEffect(() => {
    if (!carregando) salvarGabaritos(gabaritos);
  }, [gabaritos, carregando]);

  useEffect(() => {
    if (!carregando) salvarAlunos(alunos);
  }, [alunos, carregando]);

  useEffect(() => {
    if (!carregando) salvarTurmas(turmas);
  }, [turmas, carregando]);

  useEffect(() => {
    if (!carregando) salvarResultados(resultados);
  }, [resultados, carregando]);

  const totalFolhasGeradas = gabaritos.reduce(
    (s, g) => s + (g.folhas?.length ?? 0),
    0,
  );

  const handleLogin = () => setScreen('home');
  const handleRegister = () => setScreen('home');

  const handleLogout = () => {
    setScreen('login');
    setGabaritoEscaneando(null);
    setPreviewCtx(null);
    setAlunoSelecionado(null);
  };

  const handleHomeAction = (actionId) => {
    const routes = {
      criar: 'criar-gabarito',
      gerar: 'gerar-gabarito',
      escanear: 'selecionar-gabarito-scan',
      aluno: 'lista-alunos',
      turmas: 'personalizar-turmas',
      forms: 'config-google-forms',
    };
    if (routes[actionId]) setScreen(routes[actionId]);
  };

  const handleSaveGabarito = (dados) => {
    const id = String(Date.now());
    const novoGabarito = {
      id,
      titulo: dados.titulo,
      questoes: dados.questoes,
      data: formatarData(),
      alunosCorrigidos: 0,
      materias: dados.materias,
      detalhes: dados.detalhes,
      vinculoTipo: dados.vinculoTipo,
      turmaId: dados.turmaId,
      anoEscolar: dados.anoEscolar,
      folhas: [],
    };

    const elegiveis = alunosParaGabarito(novoGabarito, alunos, turmas);
    if (elegiveis.length > 0) {
      novoGabarito.folhas = gerarFolhasGabarito(novoGabarito, elegiveis);
    }

    setGabaritos((prev) => [novoGabarito, ...prev]);
    setScreen('home');

    const msgFolhas =
      novoGabarito.folhas.length > 0
        ? ` ${novoGabarito.folhas.length} folha(s) com QR gerada(s) automaticamente.`
        : ' Associe alunos à turma e use "Gerar gabaritos" para criar as folhas.';

    Alert.alert('Sucesso', `Gabarito criado.${msgFolhas}`);
  };

  const handleSaveAluno = (aluno) => {
    setAlunos((prev) => [{ ...aluno, turmaIds: aluno.turmaIds ?? [] }, ...prev]);
  };

  const handleSaveTurma = ({ nome, anoEscolar }) => {
    setTurmas((prev) => [
      ...prev,
      { id: `turma-${Date.now()}`, nome, anoEscolar },
    ]);
  };

  const handleUpdateAlunoTurmas = (alunoId, turmaIds) => {
    setAlunos((prev) =>
      prev.map((a) => (a.id === alunoId ? { ...a, turmaIds } : a)),
    );
  };

  const handleGerarFolhas = (gabaritoId, novasFolhas) => {
    setGabaritos((prev) =>
      prev.map((g) =>
        g.id === gabaritoId ? { ...g, folhas: novasFolhas } : g,
      ),
    );
  };

  const handleSelectGabaritoScan = (gabarito) => {
    setGabaritoEscaneando(gabarito);
    setScreen('escanear-gabarito');
  };

  const handleCorrecaoCompleta = useCallback(
    async ({ gabarito, aluno, folha, resultado }) => {
      const registro = {
        id: `res-${Date.now()}`,
        gabaritoId: gabarito.id,
        folhaId: folha.id,
        alunoId: aluno.id,
        alunoNome: aluno.nome,
        matricula: aluno.matricula,
        acertos: resultado.acertos,
        erros: resultado.erros,
        nota: resultado.nota,
        corrigidoEm: new Date().toISOString(),
        enviadoForms: false,
      };

      setResultados((prev) => [registro, ...prev]);
      setGabaritos((prev) =>
        prev.map((g) =>
          g.id === gabarito.id
            ? {
                ...g,
                alunosCorrigidos: (g.alunosCorrigidos ?? 0) + 1,
              }
            : g,
        ),
      );
      setGabaritoEscaneando((prev) =>
        prev?.id === gabarito.id
          ? { ...prev, alunosCorrigidos: (prev.alunosCorrigidos ?? 0) + 1 }
          : prev,
      );

      const payload = montarPayloadEnvio({ gabarito, aluno, folha, resultado });
      const envio = await enviarParaGoogleForms(googleFormsUrl, payload);

      setResultados((prev) =>
        prev.map((r) =>
          r.id === registro.id ? { ...r, enviadoForms: envio.ok } : r,
        ),
      );

      if (envio.ok) {
        Alert.alert(
          'Correção concluída',
          `${aluno.nome}: ${resultado.nota}% (${resultado.acertos}/${resultado.total})\n\nNota enviada para a planilha.`,
        );
      } else if (googleFormsUrl) {
        Alert.alert(
          'Correção salva',
          `${aluno.nome}: ${resultado.nota}%\n\nFalha no envio: ${envio.erro}`,
        );
      } else {
        Alert.alert(
          'Correção concluída',
          `${aluno.nome}: ${resultado.nota}% (${resultado.acertos} acertos, ${resultado.erros} erros)\n\nConfigure Google Forms no painel para enviar à planilha.`,
        );
      }
    },
    [googleFormsUrl],
  );

  const gabaritoAtualScan =
    gabaritoEscaneando &&
    gabaritos.find((g) => g.id === gabaritoEscaneando.id);

  if (carregando) {
    return (
      <SafeAreaView style={[styles.container, styles.loading]}>
        <ActivityIndicator size="large" color="#1e40af" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      {screen === 'login' && (
        <LoginScreen
          onNavigateToRegister={() => setScreen('register')}
          onLogin={handleLogin}
        />
      )}
      {screen === 'register' && (
        <RegisterScreen
          onNavigateToLogin={() => setScreen('login')}
          onRegister={handleRegister}
        />
      )}
      {screen === 'home' && (
        <HomeScreen
          gabaritos={gabaritos}
          turmas={turmas}
          totalAlunos={alunos.length}
          totalTurmas={turmas.length}
          totalFolhasGeradas={totalFolhasGeradas}
          onAction={handleHomeAction}
          onLogout={handleLogout}
        />
      )}
      {screen === 'criar-gabarito' && (
        <CreateGabaritoScreen
          turmas={turmas}
          onBack={() => setScreen('home')}
          onSave={handleSaveGabarito}
        />
      )}
      {screen === 'gerar-gabarito' && (
        <GenerateGabaritoScreen
          gabaritos={gabaritos}
          alunos={alunos}
          turmas={turmas}
          onBack={() => setScreen('home')}
          onGerarFolhas={handleGerarFolhas}
          onPreviewFolha={(gabarito, folha, indice, total) => {
            setPreviewCtx({
              gabarito,
              folha,
              indice,
              total,
              turmaNome: rotuloVinculo(gabarito, turmas),
            });
            setScreen('preview-pdf');
          }}
        />
      )}
      {screen === 'preview-pdf' && previewCtx && (
        <GabaritoPdfPreviewScreen
          gabarito={previewCtx.gabarito}
          folha={previewCtx.folha}
          turmaNome={previewCtx.turmaNome}
          indice={previewCtx.indice}
          total={previewCtx.total}
          onBack={() => setScreen('gerar-gabarito')}
          onAnterior={() => {
            const g = gabaritos.find((x) => x.id === previewCtx.gabarito.id);
            const folhas = g?.folhas ?? [];
            const idx = Math.max(0, previewCtx.indice - 1);
            setPreviewCtx({
              gabarito: g,
              folha: folhas[idx],
              indice: idx,
              total: folhas.length,
              turmaNome: rotuloVinculo(g, turmas),
            });
          }}
          onProximo={() => {
            const g = gabaritos.find((x) => x.id === previewCtx.gabarito.id);
            const folhas = g?.folhas ?? [];
            const idx = Math.min(folhas.length - 1, previewCtx.indice + 1);
            setPreviewCtx({
              gabarito: g,
              folha: folhas[idx],
              indice: idx,
              total: folhas.length,
              turmaNome: rotuloVinculo(g, turmas),
            });
          }}
        />
      )}
      {screen === 'lista-alunos' && (
        <StudentsListScreen
          alunos={alunos}
          onBack={() => setScreen('home')}
          onCadastrar={() => setScreen('cadastrar-aluno')}
          onVerAluno={(aluno) => {
            setAlunoSelecionado(aluno);
            setScreen('detalhe-aluno');
          }}
        />
      )}
      {screen === 'detalhe-aluno' && (
        <StudentDetailScreen
          aluno={alunoSelecionado}
          turmas={turmas}
          onBack={() => setScreen('lista-alunos')}
        />
      )}
      {screen === 'cadastrar-aluno' && (
        <RegisterStudentScreen
          onBack={() => setScreen('lista-alunos')}
          onSave={handleSaveAluno}
        />
      )}
      {screen === 'selecionar-gabarito-scan' && (
        <SelectGabaritoScanScreen
          gabaritos={gabaritos}
          turmas={turmas}
          onBack={() => setScreen('home')}
          onSelect={handleSelectGabaritoScan}
        />
      )}
      {screen === 'escanear-gabarito' && (
        <ScanGabaritoScreen
          gabarito={gabaritoAtualScan ?? gabaritoEscaneando}
          alunos={alunos}
          turmas={turmas}
          resultados={resultados}
          onBack={() => {
            setGabaritoEscaneando(null);
            setScreen('selecionar-gabarito-scan');
          }}
          onCorrecaoCompleta={handleCorrecaoCompleta}
        />
      )}
      {screen === 'personalizar-turmas' && (
        <ManageTurmasScreen
          turmas={turmas}
          alunos={alunos}
          onBack={() => setScreen('home')}
          onSaveTurma={handleSaveTurma}
          onUpdateAlunoTurmas={handleUpdateAlunoTurmas}
        />
      )}
      {screen === 'config-google-forms' && (
        <GoogleFormsConfigScreen
          urlInicial={googleFormsUrl}
          onBack={() => setScreen('home')}
          onSave={async (url) => {
            setGoogleFormsUrl(url);
            await salvarGoogleFormsUrl(url);
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loading: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
