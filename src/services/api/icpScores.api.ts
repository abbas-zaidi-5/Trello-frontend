import { ApiService } from './base';

class ICPScoresApi extends ApiService {
  async createICPScore(targetCompany: {
    target_company_name: string;
    target_company_website?: string;
  }) {
    return this.request('/api/icp-scores/', {
      method: 'POST',
      body: JSON.stringify(targetCompany),
    });
  }

  async getICPScores() {
    return this.request('/api/icp-scores/');
  }

  async getICPScore(scoreId: number): Promise<any> {
    return this.request<any>(`/api/icp-scores/${scoreId}`);
  }

  async regenerateICPScore(scoreId: number) {
    return this.request(`/api/icp-scores/${scoreId}/regenerate`, {
      method: 'PUT',
    });
  }

  async deleteICPScore(scoreId: number) {
    return this.request(`/api/icp-scores/${scoreId}`, {
      method: 'DELETE',
    });
  }

  async bulkScoreCompanies(companies: Array<{ company_name: string; company_website?: string }>) {
    return this.request('/api/icp-scores/bulk', {
      method: 'POST',
      body: JSON.stringify({ companies }),
    });
  }
}

export const icpScoresApi = new ICPScoresApi();
