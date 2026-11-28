import api from './api';

export const skillService = {
  async listar() {
    return await api.get('/api/v1/skills');
  },

  async criar(dadosSkill) {
    return await api.post('/api/v1/skills', dadosSkill);
  },

  async listarDoUsuario(idUsuario) {
    return await api.get(`/api/v1/skills/usuarios/${idUsuario}`);
  },

  async listarSuportesPorSkill(idSkill) {
    return await api.get(`/api/v1/skills/${idSkill}/suportes`);
  },

  async atribuirSkillAoUsuario(idSkill, idUsuario) {
    return await api.post(`/api/v1/skills/${idSkill}/usuarios/${idUsuario}`);
  },

  async removerSkillDoUsuario(idSkill, idUsuario) {
    return await api.delete(`/api/v1/skills/${idSkill}/usuarios/${idUsuario}`);
  },
};