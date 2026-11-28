import api from './api';

// A página de candidatos mostra os USUÁRIOS cadastrados (GET /api/v1/usuarios).
// Não existe rota de candidatos no back: cada usuário vira um "perfil" na tela,
// com os nomes de campo que a página usa:
// { id, fullName, age, photoInitials, email, phone, city, workArea, registrationDate }
// Só leitura: cadastro e edição de usuários ficam nas telas de usuários.

const NOME_DO_PERFIL = {
  USER: 'Funcionário',
  APROVADOR: 'Aprovador',
  SUPORTE: 'Suporte',
  GERENTE: 'Gestor',
  ADMIN: 'Administrador',
  SUPER_ADMIN: 'Administrador',
};

function iniciais(nome) {
  const partes = String(nome ?? '').trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primeira + ultima).toUpperCase();
}

function usuarioParaPerfil(u) {
  return {
    id: u.idUsuario,
    fullName: u.nome ?? u.email ?? '',
    photoInitials: iniciais(u.nome ?? u.email),
    email: u.email ?? '',
    workArea: NOME_DO_PERFIL[u.tipoPermissao] ?? u.tipoPermissao ?? '',
    age: null,
    phone: null,
    city: null,
    registrationDate: null,
  };
}

function somenteLeitura() {
  const erro = new Error('Os perfis vêm do cadastro de usuários e não podem ser alterados aqui.');
  erro.mensagemUsuario = erro.message;
  return Promise.reject(erro);
}

export const candidatoService = {
  // "filtro" e "pageRequest" ficam por compatibilidade: a lista de usuários vem inteira
  async listar() {
    const usuarios = await api.get('/api/v1/usuarios');
    return (Array.isArray(usuarios) ? usuarios : [])
      .map(usuarioParaPerfil)
      .sort((a, b) => a.fullName.localeCompare(b.fullName, 'pt-BR'));
  },

  async buscarPorId(id) {
    return usuarioParaPerfil(await api.get(`/api/v1/usuarios/${id}`));
  },

  criar: somenteLeitura,
  atualizar: somenteLeitura,
  deletar: somenteLeitura,
};
