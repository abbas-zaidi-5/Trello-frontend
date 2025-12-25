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

  async regenerateICPScore(scoreId: number, productService?: string) {
    const body = productService !== undefined ? { product_service: productService } : null;
    return this.request(`/api/icp-scores/${scoreId}/regenerate`, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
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

  async guestScoreCompany(data: {
    target_company_name: string;
    target_company_website?: string;
    user_company_name?: string;
    user_company_website?: string;
    product_service?: string;
  }) {
    return this.request('/api/icp-scores/guest', {
      method: 'POST',
      body: JSON.stringify(data),
    }, false); // false = no auth required
  }

  async guestBulkScoreCompanies(data: {
    companies: Array<{ company_name: string; company_website?: string }>;
    user_company_name?: string;
    user_company_website?: string;
    product_service?: string;
  }) {
    return this.request('/api/icp-scores/guest/bulk', {
      method: 'POST',
      body: JSON.stringify(data),
    }, false); // false = no auth required
  }

  async guestRegenerateScore(data: {
    target_company_name: string;
    target_company_website?: string;
    user_company_name?: string;
    user_company_website?: string;
    product_service?: string;
  }) {
    return this.request('/api/icp-scores/guest/regenerate', {
      method: 'POST',
      body: JSON.stringify(data),
    }, false); // false = no auth required
  }
}

export const icpScoresApi = new ICPScoresApi();
