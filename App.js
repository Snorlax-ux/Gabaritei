import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, SafeAreaView, StyleSheet } from 'react-native';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import CreateGabaritoScreen from './screens/CreateGabaritoScreen';
import RegisterStudentScreen from './screens/RegisterStudentScreen';

const MOCK_GABARITOS = [
  {
    id: '1',
    titulo: 'Prova de Matemática — 1º Bimestre',
    questoes: 20,
    data: '15/05/2026',
    alunosCorrigidos: 28,
  },
  {
    id: '2',
    titulo: 'Avaliação de Português',
    questoes: 15,
    data: '10/05/2026',
    alunosCorrigidos: 32,
  },
];

function formatarData() {
  const hoje = new Date();
  const dia = String(hoje.getDate()).padStart(2, '0');
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const ano = hoje.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

export default function App() {
  const [screen, setScreen] = useState('login');
  const [gabaritos, setGabaritos] = useState(MOCK_GABARITOS);
  const [alunos, setAlunos] = useState([]);

  const handleLogin = () => {
    setScreen('home');
  };

  const handleRegister = () => {
    setScreen('home');
  };

  const handleLogout = () => {
    setScreen('login');
  };

  const handleHomeAction = (actionId) => {
    if (actionId === 'criar') {
      setScreen('criar-gabarito');
      return;
    }
    if (actionId === 'aluno') {
      setScreen('cadastrar-aluno');
      return;
    }
    Alert.alert(
      'Escanear gabarito',
      'Esta funcionalidade será implementada em breve.',
    );
  };

  const handleSaveGabarito = (dados) => {
    const novoGabarito = {
      id: String(Date.now()),
      titulo: dados.titulo,
      questoes: dados.questoes,
      data: formatarData(),
      alunosCorrigidos: 0,
      materias: dados.materias,
      detalhes: dados.detalhes,
    };
    setGabaritos((prev) => [novoGabarito, ...prev]);
    setScreen('home');
    Alert.alert('Sucesso', 'Gabarito criado com sucesso!');
  };

  const handleSaveAluno = (aluno) => {
    setAlunos((prev) => [aluno, ...prev]);
  };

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
          totalAlunos={alunos.length}
          onAction={handleHomeAction}
          onLogout={handleLogout}
        />
      )}
      {screen === 'criar-gabarito' && (
        <CreateGabaritoScreen
          onBack={() => setScreen('home')}
          onSave={handleSaveGabarito}
        />
      )}
      {screen === 'cadastrar-aluno' && (
        <RegisterStudentScreen
          onBack={() => setScreen('home')}
          onSave={handleSaveAluno}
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
});
