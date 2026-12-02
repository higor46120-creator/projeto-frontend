import axios from 'axios';
import { comBase } from './basePath';

const api = axios.create({
  // Endereço do back-end. Defina VITE_API_URL no .env (ex.: http://localhost:8080)
  baseURL: import.meta.env.VITE_API_URL || 'https://o3l1ibqnmb.execute-api.us-east-1.amazonaws.com/helptec',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

if (import.meta.env.DEV) {
  console.log(`[API] baseURL ativo: ${api.defaults.baseURL} (modo: ${import.meta.env.MODE})`);
}

// ==========================================
// 2. Interceptador de Requisição (Request)
// ==========================================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    // Verifica se é uma rota pública de autenticação
    const isPublicAuthRoute = config.url?.includes('/api/v1/auth/');

    // Só adiciona o token se ele existir E não for rota de login/registro
    if (token && token !== 'undefined' && token !== 'null' && !isPublicAuthRoute) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (import.meta.env.DEV) {
      console.log(`[API Request] ${config.method?.toUpperCase()} -> ${config.url}`);
    }

    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// Guarda quando o 401 mandou para o login. Dois 401 em menos de 1 minuto = loop.
const CHAVE_ULTIMO_401 = '@HelpTec:ultimo-401';
function redirecionouHaPouco() {
  try {
    const agora = Date.now();
    const ultimo = Number(sessionStorage.getItem(CHAVE_ULTIMO_401) || 0);
    sessionStorage.setItem(CHAVE_ULTIMO_401, String(agora));
    return agora - ultimo < 60000;
  } catch {
    return false;
  }
}

// ==========================================
// 3. Interceptador de Resposta (Response)
// ==========================================
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const { response } = error;

    if (response) {
      switch (response.status) {
        case 401:
          // 401 no próprio login (/api/v1/auth/...): o login foi recusado.
          // Não redireciona, para a tela mostrar o motivo do erro.
          if (error.config?.url?.includes('/api/v1/auth/')) {
            console.error('[API] Login recusado pelo back (401).', response.data);
            break;
          }
          localStorage.removeItem('token');
          // Se o back recusou de novo logo depois de um login, entrar outra vez não resolve
          // (ex.: conta desativada). Não redireciona, para não ficar em loop com o Google.
          if (redirecionouHaPouco()) {
            console.error('[API] O back recusou o login de novo (401). Redirecionamento parado para evitar loop.');
            break;
          }
          console.warn('[API] Sessão expirada. Redirecionando...');
          if (window.location.pathname !== comBase('/login')) {
            window.location.href = comBase('/login');
          }
          break;
        case 403:
          console.error('[API] Acesso negado.');
          break;
        case 404:
          console.error('[API] Recurso não encontrado.');
          break;
        case 500:
          console.error('[API] Erro interno no servidor.');
          break;
        default:
          console.error(`[API Error] Status: ${response.status}`, response.data);
          break;
      }
    } else {
      console.error('[API Network Error] Não foi possível conectar ao servidor ou bloqueio de CORS.');
    }

    return Promise.reject(error);
  }
);

export default api;
