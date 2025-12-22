import { ApiService } from './base';

class CompaniesApi extends ApiService {
  async createOrUpdateUserCompany(company: {
    company_name: string;
    company_website?: string;
    product_service?: string;
  }) {
    return this.request('/api/companies/user-company', {
      method: 'POST',
      body: JSON.stringify(company),
    });
  }

  async getUserCompany() {
    return this.request('/api/companies/user-company');
  }
}

export const companiesApi = new CompaniesApi();
