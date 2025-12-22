import { ApiService } from './base';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

class CaseStudiesApi extends ApiService {
  async uploadCaseStudy(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('access_token');
    const response = await fetch(`${API_BASE_URL}/api/case-studies/`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Upload failed' }));
      throw new Error(error.detail || 'Upload failed');
    }

    return response.json();
  }

  async getCaseStudies() {
    return this.request('/api/case-studies/');
  }

  async deleteCaseStudy(caseStudyId: number) {
    return this.request(`/api/case-studies/${caseStudyId}`, {
      method: 'DELETE',
    });
  }
}

export const caseStudiesApi = new CaseStudiesApi();
