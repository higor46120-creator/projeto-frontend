// Prefixo do endereço do site quando ele roda numa subpasta (ex.: na nuvem, em /helptec).
// Vem de VITE_APP_PUBLIC_URL no build; local fica vazio e tudo continua na raiz.
export const BASE_PATH = (import.meta.env.VITE_APP_PUBLIC_URL || '').replace(/\/+$/, '');

// comBase('/login') -> '/helptec/login' na nuvem, '/login' local
export function comBase(caminho = '/') {
  return `${BASE_PATH}${caminho.startsWith('/') ? caminho : `/${caminho}`}`;
}
