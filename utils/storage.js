import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  ALUNOS: '@gabaritei/alunos',
  TURMAS: '@gabaritei/turmas',
  GABARITOS: '@gabaritei/gabaritos',
  GOOGLE_FORMS_URL: '@gabaritei/googleFormsUrl',
  RESULTADOS: '@gabaritei/resultados',
};

export async function carregarDados() {
  try {
    const [alunos, turmas, gabaritos, googleFormsUrl, resultados] =
      await Promise.all([
        AsyncStorage.getItem(KEYS.ALUNOS),
        AsyncStorage.getItem(KEYS.TURMAS),
        AsyncStorage.getItem(KEYS.GABARITOS),
        AsyncStorage.getItem(KEYS.GOOGLE_FORMS_URL),
        AsyncStorage.getItem(KEYS.RESULTADOS),
      ]);
    return {
      alunos: alunos ? JSON.parse(alunos) : null,
      turmas: turmas ? JSON.parse(turmas) : null,
      gabaritos: gabaritos ? JSON.parse(gabaritos) : null,
      googleFormsUrl: googleFormsUrl ?? '',
      resultados: resultados ? JSON.parse(resultados) : [],
    };
  } catch {
    return {
      alunos: null,
      turmas: null,
      gabaritos: null,
      googleFormsUrl: '',
      resultados: [],
    };
  }
}

export async function salvarAlunos(alunos) {
  await AsyncStorage.setItem(KEYS.ALUNOS, JSON.stringify(alunos));
}

export async function salvarTurmas(turmas) {
  await AsyncStorage.setItem(KEYS.TURMAS, JSON.stringify(turmas));
}

export async function salvarGabaritos(gabaritos) {
  await AsyncStorage.setItem(KEYS.GABARITOS, JSON.stringify(gabaritos));
}

export async function salvarGoogleFormsUrl(url) {
  await AsyncStorage.setItem(KEYS.GOOGLE_FORMS_URL, url);
}

export async function salvarResultados(resultados) {
  await AsyncStorage.setItem(KEYS.RESULTADOS, JSON.stringify(resultados));
}
