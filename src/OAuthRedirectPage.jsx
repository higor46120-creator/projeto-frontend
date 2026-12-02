import { useEffect, useState } from 'react';
import { comBase } from './utils/basePath';
import { iniciarLoginGoogle, marcarAbaComLogin } from './utils/loginGoogle';

// Volta do login com Google feito pelo back: /oauth2/redirect?token=... (ou ?error=...)
// Salva o token e recarrega na raiz: o AuthContext lê o token novo na abertura
// e leva para a área da conta. (Antes ia para /home sem o AuthContext saber do token,
// o que mandava para /login -> Google -> /oauth2/redirect de novo, em loop.)
export default function OAuth2Page() {
  const [params] = useState(() => new URLSearchParams(window.location.search));
  const token = params.get('token');
  const erro = params.get('error') || (!token ? 'o back não devolveu o token.' : '');

  useEffect(() => {
    if (erro) return;
    localStorage.setItem('token', token);
    marcarAbaComLogin(); // F5 nesta aba não volta para o Google
    window.location.replace(comBase('/'));
  }, [token, erro]);

  if (erro) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 min-h-screen bg-[#050505] text-gray-200 px-4 text-center">
        <p className="text-sm">Não foi possível entrar com o Google: {erro}</p>
        <button
          onClick={iniciarLoginGoogle}
          className="px-5 py-2.5 rounded-lg bg-linear-to-r from-fuchsia-600 to-purple-700 text-white text-sm font-semibold"
        >
          Entrar com o Google
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#241F1A]">
      <p className="font-body text-sm text-white/50">Entrando...</p>
    </div>
  );
}
