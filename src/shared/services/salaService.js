import api from './api';

export const salaService = {
  async buscar(filtro = {}, pageRequest = {}) {
    return await api.get('/api/v1/salas', {
      params: { ...filtro, ...pageRequest },
    });
  },

  async criar(dadosSala) {
    return await api.post('/api/v1/salas', dadosSala);
  },

  async buscarPorId(idSala) {
    return await api.get(`/api/v1/salas/${idSala}`);
  },

  async atualizar(idSala, dadosSala) {
    return await api.put(`/api/v1/salas/${idSala}`, dadosSala);
  },

  async deletar(idSala) {
    return await api.delete(`/api/v1/salas/${idSala}`);
  },
};