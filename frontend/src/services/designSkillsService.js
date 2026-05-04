import api from './api';

export const searchDesignSkills = (query) =>
  api.post('/design-skills', { query }).then((res) => res.data);
