// Perfis do back (UserRole) e a área de cada um no front.
// O perfil vem de GET /usuarios/me (campo "role").

export const PERFIL = {
  FUNCIONARIO: 'USER',
  APROVADOR: 'APROVADOR',
  SUPORTE: 'SUPORTE',
  GESTOR: 'GERENTE',
  ADMIN: 'ADMIN',
  // Acima do ADMIN (único que importa usuários por CSV); no front vale como ADMIN
  SUPER_ADMIN: 'SUPER_ADMIN',
};

// Página inicial de cada perfil. ADMIN usa a área do gestor.
const AREA_POR_PERFIL = {
  [PERFIL.FUNCIONARIO]: '/meus-chamados',
  [PERFIL.APROVADOR]: '/aprovador',
  [PERFIL.SUPORTE]: '/suporte',
  [PERFIL.GESTOR]: '/gestor',
  [PERFIL.ADMIN]: '/gestor',
  [PERFIL.SUPER_ADMIN]: '/gestor',
};

export function rotaDoPerfil(perfil) {
  return AREA_POR_PERFIL[perfil] ?? '/meus-chamados';
}

export function ehGestor(perfil) {
  return perfil === PERFIL.GESTOR || ehAdmin(perfil);
}

export function ehAdmin(perfil) {
  return perfil === PERFIL.ADMIN || perfil === PERFIL.SUPER_ADMIN;
}

// Todas as áreas do sistema: o ADMIN pode abrir qualquer uma (menu "Admin" no topo)
export const AREAS_ADMIN = [
  { nome: 'Gestor', rota: '/gestor' },
  { nome: 'Aprovador', rota: '/aprovador' },
  { nome: 'Suporte', rota: '/suporte' },
  { nome: 'Funcionário (Meus Chamados)', rota: '/meus-chamados' },
  { nome: 'Candidatos', rota: '/candidato' },
];