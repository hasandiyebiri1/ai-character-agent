import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  // Characters
  getCharacters: async (archived = false) => {
    const response = await axios.get(`${API}/characters?archived=${archived}`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  getCharacter: async (id) => {
    const response = await axios.get(`${API}/characters/${id}`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  createCharacter: async (data) => {
    const response = await axios.post(`${API}/characters`, data, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  updateCharacter: async (id, data) => {
    const response = await axios.patch(`${API}/characters/${id}`, data, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  deleteCharacter: async (id) => {
    const response = await axios.delete(`${API}/characters/${id}`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  // Generations
  generateImage: async (data) => {
    const response = await axios.post(`${API}/generate/image`, data, {
      headers: getAuthHeader(),
      timeout: 120000
    });
    return response.data;
  },

  generateVideo: async (data) => {
    const response = await axios.post(`${API}/generate/video`, data, {
      headers: getAuthHeader(),
      timeout: 600000
    });
    return response.data;
  },

  generateText: async (data) => {
    const response = await axios.post(`${API}/generate/text`, data, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  // Library
  getLibrary: async (type = null, limit = 50) => {
    let url = `${API}/library?limit=${limit}`;
    if (type) url += `&type=${type}`;
    const response = await axios.get(url, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  getGeneration: async (id) => {
    const response = await axios.get(`${API}/library/${id}`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  deleteGeneration: async (id) => {
    const response = await axios.delete(`${API}/library/${id}`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  // Settings
  getSettings: async () => {
    const response = await axios.get(`${API}/settings`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  updateSettings: async (data) => {
    const response = await axios.patch(`${API}/settings`, data, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  updateApiKeys: async (data) => {
    const response = await axios.post(`${API}/settings/api-keys`, data, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  // Files
  uploadFile: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axios.post(`${API}/upload`, formData, {
      headers: {
        ...getAuthHeader(),
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  getFileUrl: (path) => {
    const token = localStorage.getItem('token');
    return `${API}/files/${path}?auth=${token}`;
  },

  // Stats
  getStats: async () => {
    const response = await axios.get(`${API}/stats`, {
      headers: getAuthHeader()
    });
    return response.data;
  }
};
