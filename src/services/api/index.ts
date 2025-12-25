// Import all API services
import { authApi } from './auth.api';
import { companiesApi } from './companies.api';
import { icpScoresApi } from './icpScores.api';
import { caseStudiesApi } from './caseStudies.api';
import { guidanceApi } from './guidance.api';

// Export all API services
export { authApi } from './auth.api';
export { companiesApi } from './companies.api';
export { icpScoresApi } from './icpScores.api';
export { caseStudiesApi } from './caseStudies.api';
export { guidanceApi } from './guidance.api';
export { ApiService } from './base';

// Legacy export for backward compatibility
class LegacyApiService {
  // Auth
  register = authApi.register.bind(authApi);
  login = authApi.login.bind(authApi);
  getCurrentUser = authApi.getCurrentUser.bind(authApi);

  // Companies
  createOrUpdateUserCompany = companiesApi.createOrUpdateUserCompany.bind(companiesApi);
  getUserCompany = companiesApi.getUserCompany.bind(companiesApi);

  // ICP Scores
  createICPScore = icpScoresApi.createICPScore.bind(icpScoresApi);
  getICPScores = icpScoresApi.getICPScores.bind(icpScoresApi);
  getICPScore = icpScoresApi.getICPScore.bind(icpScoresApi);
  regenerateICPScore = icpScoresApi.regenerateICPScore.bind(icpScoresApi);
  deleteICPScore = icpScoresApi.deleteICPScore.bind(icpScoresApi);
  bulkScoreCompanies = icpScoresApi.bulkScoreCompanies.bind(icpScoresApi);
  guestScoreCompany = icpScoresApi.guestScoreCompany.bind(icpScoresApi);
  guestBulkScoreCompanies = icpScoresApi.guestBulkScoreCompanies.bind(icpScoresApi);
  guestRegenerateScore = icpScoresApi.guestRegenerateScore.bind(icpScoresApi);

  // Case Studies
  uploadCaseStudy = caseStudiesApi.uploadCaseStudy.bind(caseStudiesApi);
  getCaseStudies = caseStudiesApi.getCaseStudies.bind(caseStudiesApi);
  deleteCaseStudy = caseStudiesApi.deleteCaseStudy.bind(caseStudiesApi);

  // Guidance
  createGuidanceRule = guidanceApi.createGuidanceRule.bind(guidanceApi);
  getGuidanceRules = guidanceApi.getGuidanceRules.bind(guidanceApi);
  updateGuidanceRule = guidanceApi.updateGuidanceRule.bind(guidanceApi);
  deleteGuidanceRule = guidanceApi.deleteGuidanceRule.bind(guidanceApi);

  // Logout
  logout = authApi.logout.bind(authApi);
}

export const apiService = new LegacyApiService();
