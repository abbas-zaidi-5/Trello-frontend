import { ApiService } from './base';

class GuidanceApi extends ApiService {
  async createGuidanceRule(rule: {
    rule_type: string;
    rule_value: any;
    description?: string;
  }) {
    return this.request('/api/guidance/', {
      method: 'POST',
      body: JSON.stringify(rule),
    });
  }

  async getGuidanceRules() {
    return this.request('/api/guidance/');
  }

  async updateGuidanceRule(ruleId: number, rule: {
    rule_type: string;
    rule_value: any;
    description?: string;
  }) {
    return this.request(`/api/guidance/${ruleId}`, {
      method: 'PUT',
      body: JSON.stringify(rule),
    });
  }

  async deleteGuidanceRule(ruleId: number) {
    return this.request(`/api/guidance/${ruleId}`, {
      method: 'DELETE',
    });
  }
}

export const guidanceApi = new GuidanceApi();
