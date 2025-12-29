import api from './api';

class NominaService {
  async getNominas(filters = {}) {
    try {
      const response = await api.get('/nomina', { params: filters });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  async uploadPDF(file) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  async getAuditLogs() {
    try {
      const response = await api.get('/audit');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  async getHealth() {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
}

export default new NominaService();