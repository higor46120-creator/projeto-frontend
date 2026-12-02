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

  // Importação de usuários em lote (só SUPER_ADMIN no back).
  // Devolve { totalLinhas, criados: [...], erros: [{ linha, email, motivo }] }
  async importarCsv(arquivo) {
    const formData = new FormData();
    formData.append('file', arquivo);
    return await api.post('/api/v1/usuarios/csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60000,
    });
  },
};