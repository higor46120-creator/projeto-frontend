import api from './api';

export const fileService = {
  async buscarImagem(idImagem, thumb = false) {
    return await api.get(`/api/v1/images/${idImagem}`, {
      params: { thumb },
    });
  },
};