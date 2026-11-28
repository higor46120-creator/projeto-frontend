import api from './api';

export const userService = {
  async listarTodos() {
    return await api.get('/api/v1/usuarios');
  },

  async listarPaginado(page = 0, size = 10) {
    return await api.get('/api/v1/usuarios/paginado', {
      params: { page, size },
    });
  },
  // Dados de quem está logado (nome, e-mail, perfil), identificado pelo token
  async me() {
    return await api.get('/api/v1/usuarios/me');
  },

  async buscarPorId(idUsuario) {
    return await api.get(`/api/v1/usuarios/${idUsuario}`);
  },

  async criar(dadosUsuario) {
    return await api.post('/api/v1/usuarios', dadosUsuario);
  },

  async atualizar(idUsuario, dadosUsuario) {
    return await api.put(`/api/v1/usuarios/${idUsuario}`, dadosUsuario);
  },

  async deletar(idUsuario) {
    return await api.delete(`/api/v1/usuarios/${idUsuario}`);
  },
};