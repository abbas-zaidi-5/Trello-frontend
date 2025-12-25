import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { RefineScoreModal } from '../components/RefineScoreModal';
import { GuestRefineScoreModal } from '../components/GuestRefineScoreModal';
import { Layout } from '../components/Layout';
import { PublicLayout } from '../components/PublicLayout';
import { LoadingSpinner } from '../components/LoadingSpinner';

interface ConfidenceBreakdown {
  industry_clarity?: { score: number; weight: number; contribution: number; max_contribution: number };
  size_data?: { score: number; weight: number; contribution: number; max_contribution: number };
  geography?: { score: number; weight: number; contribution: number; max_contribution: number };
  business_model?: { score: number; weight: number; contribution: number; max_contribution: number };
  hiring_data?: { score: number; weight: number; contribution: number; max_contribution: number };
  recent_news?: { score: number; weight: number; contribution: number; max_contribution: number };
  evidence_count?: { score: number; weight: number; contribution: number; max_contribution: number; evidence_count?: number };
  source_diversity?: { score: number; weight: number; contribution: number; max_contribution: number; source_types_count?: number };
  total?: number;
}

interface ICPScore {
  id?: number;
  score: number;
  confidence: number;
  confidence_breakdown?: ConfidenceBreakdown;
  positive_factors: string[];
  negative_factors: string[];
  reasoning: string;
  ai_error?: string;
  target_company_context?: string;
  target_company?: {
    company_name: string;
    company_website?: string;
  };
  target_company_name?: string;
  target_company_website?: string;
}

export const Results: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [score, setScore] = useState<ICPScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState('');
  const [showRefineModal, setShowRefineModal] = useState(false);
  const [userCompany, setUserCompany] = useState<any>(null);
  const [refining, setRefining] = useState(false);
  const [isGuestScore, setIsGuestScore] = useState(false);
  const [showGuestRefineModal, setShowGuestRefineModal] = useState(false);
  const [guestScoreData, setGuestScoreData] = useState<{
    target_company_name: string;
    target_company_website?: string;
    user_company_name?: string;
    user_company_website?: string;
    product_service?: string;
    target_company_context?: string;
  } | null>(null);

  const loadUserCompany = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const company: any = await apiService.getUserCompany();
      setUserCompany(company);
    } catch (err) {
      // User company doesn't exist yet
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (id) {
      if (id === 'guest') {
        loadGuestScore();
      } else {
        setIsGuestScore(false);
        loadScore(parseInt(id));
        if (isAuthenticated) {
          loadUserCompany();
        }
      }
    }
  }, [id, isAuthenticated, loadUserCompany]);

  const loadScore = async (scoreId: number) => {
    try {
      const data = await apiService.getICPScore(scoreId) as ICPScore;
      setScore(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load score');
    } finally {
      setLoading(false);
    }
  };

  const loadGuestScore = () => {
    try {
      const guestScoreDataStr = sessionStorage.getItem('guestScoreResult');
      if (guestScoreDataStr) {
        const guestScore = JSON.parse(guestScoreDataStr);
        // Store the original request data for regeneration
        const originalData = sessionStorage.getItem('guestScoreRequest');
        if (originalData) {
          setGuestScoreData(JSON.parse(originalData));
        } else {
          // Fallback: try to reconstruct from score data (won't have product_service or context)
          setGuestScoreData({
            target_company_name: guestScore.target_company_name,
            target_company_website: guestScore.target_company_website,
            target_company_context: guestScore.target_company_context,
          });
        }
        // Transform guest score to match ICPScore interface
        setScore({
          score: guestScore.score,
          confidence: guestScore.confidence,
          confidence_breakdown: guestScore.confidence_breakdown,
          positive_factors: guestScore.positive_factors || [],
          negative_factors: guestScore.negative_factors || [],
          reasoning: guestScore.reasoning,
          ai_error: guestScore.ai_error,
          target_company_name: guestScore.target_company_name,
          target_company_website: guestScore.target_company_website,
          target_company_context: guestScore.target_company_context,
        });
        setIsGuestScore(true);
        // Don't remove from sessionStorage so it can be regenerated
      } else {
        setError('Guest score not found. Please generate a new score.');
      }
    } catch (err: any) {
      setError('Failed to load guest score');
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async (productService?: string) => {
    if (!score) return;
    
    // For guest users, show modal instead of directly regenerating
    if (isGuestScore) {
      setShowGuestRefineModal(true);
      return;
    }
    
    // For authenticated users, use existing flow
    setRegenerating(true);
    setError('');
    setShowRefineModal(false);
    
    try {
      if (id) {
        // Regenerate authenticated score (with optional product_service)
        const regeneratedScore = await apiService.regenerateICPScore(
          parseInt(id),
          productService?.trim() || undefined
        ) as ICPScore;
        setScore(regeneratedScore);
        
        // Reload user company if product_service was provided
        if (productService?.trim()) {
          await loadUserCompany();
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to regenerate score');
    } finally {
      setRegenerating(false);
    }
  };

  const handleGuestRegenerate = async (productService?: string, targetCompanyContext?: string) => {
    if (!score || !guestScoreData) return;
    
    setRegenerating(true);
    setError('');
    setShowGuestRefineModal(false);
    
    try {
      // Update guest score data with new product/service and target company context
      const updatedGuestData = {
        ...guestScoreData,
        product_service: productService,
        target_company_context: targetCompanyContext,
      };
      
      // Update sessionStorage with new data
      sessionStorage.setItem('guestScoreRequest', JSON.stringify(updatedGuestData));
      
      // Regenerate guest score with updated data
      const regeneratedScore = await apiService.guestRegenerateScore(updatedGuestData) as any;
      setScore({
        score: regeneratedScore.score,
        confidence: regeneratedScore.confidence,
        confidence_breakdown: regeneratedScore.confidence_breakdown,
        positive_factors: regeneratedScore.positive_factors || [],
        negative_factors: regeneratedScore.negative_factors || [],
        reasoning: regeneratedScore.reasoning,
        ai_error: regeneratedScore.ai_error,
        target_company_name: regeneratedScore.target_company_name,
        target_company_website: regeneratedScore.target_company_website,
        target_company_context: regeneratedScore.target_company_context || targetCompanyContext,
      });
      
      // Update sessionStorage with the regenerated score result
      sessionStorage.setItem('guestScoreResult', JSON.stringify(regeneratedScore));
      
      // Update guestScoreData state
      setGuestScoreData(updatedGuestData);
    } catch (err: any) {
      setError(err.message || 'Failed to regenerate score');
    } finally {
      setRegenerating(false);
    }
  };
  
  const handleRefineAndRegenerate = async (productService?: string, targetCompanyContext?: string) => {
    if (!id || !score) return;
    
    setRefining(true);
    setError('');
    
    try {
      // Regenerate score with new context (backend will update user company and save target company context)
      const regeneratedScore = await apiService.regenerateICPScore(
        parseInt(id),
        productService?.trim() || undefined,
        targetCompanyContext?.trim() || undefined
      ) as ICPScore;
      setScore(regeneratedScore);
      setShowRefineModal(false);
      
      // Reload user company to get updated info
      await loadUserCompany();
    } catch (err: any) {
      setError(err.message || 'Failed to refine and regenerate score');
    } finally {
      setRefining(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 4) return 'text-green-600';
    if (score >= 3) return 'text-yellow-600';
    if (score >= 2) return 'text-orange-600';
    return 'text-red-600';
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.7) return 'bg-green-500';
    if (confidence >= 0.5) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  // Wait for auth to be determined before rendering layout (only if not loading score)
  if (authLoading && !loading) {
    const loadingContent = (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" className="text-blue-600" />
      </div>
    );
    
    // For authenticated users, show loading within Layout
    if (isAuthenticated) {
      return <Layout>{loadingContent}</Layout>;
    }
    return <PublicLayout>{loadingContent}</PublicLayout>;
  }

  // Show loading/error states within the appropriate layout
  // Determine layout early based on authentication and whether it's a guest score
  const isGuestRoute = id === 'guest';
  const shouldUseLayout = isAuthenticated && !isGuestRoute;
  
  if (loading) {
    const loadingContent = (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" className="text-blue-600" />
      </div>
    );
    
    // Wrap in appropriate layout to keep sidebar visible
    if (shouldUseLayout) {
      return <Layout>{loadingContent}</Layout>;
    }
    return <PublicLayout>{loadingContent}</PublicLayout>;
  }

  if (error || !score) {
    const errorContent = (
      <div className="max-w-5xl mx-auto">
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error || 'Score not found'}
          </div>
        </div>
      </div>
    );
    
    // Wrap in appropriate layout
    if (shouldUseLayout) {
      return <Layout>{errorContent}</Layout>;
    }
    return <PublicLayout>{errorContent}</PublicLayout>;
  }

  const content = (
    <div className={`max-w-5xl mx-auto ${!shouldUseLayout ? 'py-12' : ''}`}>
      {/* Target Company Name - Prominent Header */}
      <div className="mb-8 text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
          {score.target_company?.company_name || score.target_company_name}
        </h1>
        {(score.target_company?.company_website || score.target_company_website) && (
          <a
            href={score.target_company?.company_website || score.target_company_website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-base text-blue-600 hover:text-blue-700 hover:underline inline-flex items-center gap-1"
          >
            <span>{score.target_company?.company_website || score.target_company_website}</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        )}
      </div>

      {/* AI Error Warning */}
      {score.ai_error && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg text-sm">
          <div className="font-semibold mb-2">⚠️ AI Scoring Unavailable</div>
          <div>{score.ai_error}</div>
          <div className="text-sm mt-2">This is a mock score. Configure your OpenAI API key in the backend .env file for AI-powered scoring.</div>
        </div>
      )}

      {/* Score Display Card */}
      <div className="bg-white border border-gray-200 rounded-lg p-8 shadow-sm mb-6">
        <div className="text-center">
          <div className={`text-6xl font-bold ${getScoreColor(score.score)} mb-2`}>
            {score.score.toFixed(1)}
          </div>
          <div className="text-lg text-gray-600">out of 5.0</div>
        </div>
      </div>

      {/* Confidence Breakdown */}
      {score.confidence_breakdown && Object.keys(score.confidence_breakdown).length > 0 && (
        <div className="mb-6 bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">Confidence Score Breakdown</h3>
          
          {/* Confidence Indicator */}
          {score.confidence_breakdown.total !== undefined && (
            <div className="mb-6 max-w-md mx-auto">
              <div className="flex items-center justify-between mb-2">
                <div className="text-base font-semibold text-gray-900">Confidence:</div>
                <div className="text-lg font-bold text-blue-600">
                  {(score.confidence_breakdown.total * 100).toFixed(1)}%
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-blue-600 h-3 rounded-full transition-all"
                  style={{ width: `${score.confidence_breakdown.total * 100}%` }}
                ></div>
              </div>
            </div>
          )}
          
          {/* Breakdown Chart - Centered with reduced width */}
          <div className="flex justify-center">
            <div className="w-full max-w-2xl">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
                {score.confidence_breakdown.industry_clarity && (
                  <div className="flex flex-col items-center">
                    <div className="text-xs font-semibold text-gray-900 mb-2">
                      {(score.confidence_breakdown.industry_clarity.contribution * 100).toFixed(1)}%
                    </div>
                    <div className="w-full bg-gray-200 rounded-t-lg h-40 flex items-end">
                      <div
                        className="w-3/4 mx-auto bg-blue-500 rounded-t-lg transition-all"
                        style={{ height: `${(score.confidence_breakdown.industry_clarity.contribution / score.confidence_breakdown.industry_clarity.max_contribution) * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs font-medium text-gray-700 mt-2 text-center">Industry Clarity</div>
                    <div className="text-xs text-gray-500 mt-1 text-center">
                      W: {(score.confidence_breakdown.industry_clarity.weight * 100).toFixed(0)}%
                    </div>
                  </div>
                )}
                {score.confidence_breakdown.size_data && (
                  <div className="flex flex-col items-center">
                    <div className="text-xs font-semibold text-gray-900 mb-2">
                      {(score.confidence_breakdown.size_data.contribution * 100).toFixed(1)}%
                    </div>
                    <div className="w-full bg-gray-200 rounded-t-lg h-40 flex items-end">
                      <div
                        className="w-3/4 mx-auto bg-blue-500 rounded-t-lg transition-all"
                        style={{ height: `${(score.confidence_breakdown.size_data.contribution / score.confidence_breakdown.size_data.max_contribution) * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs font-medium text-gray-700 mt-2 text-center">Size Data</div>
                    <div className="text-xs text-gray-500 mt-1 text-center">
                      W: {(score.confidence_breakdown.size_data.weight * 100).toFixed(0)}%
                    </div>
                  </div>
                )}
                {score.confidence_breakdown.geography && (
                  <div className="flex flex-col items-center">
                    <div className="text-xs font-semibold text-gray-900 mb-2">
                      {(score.confidence_breakdown.geography.contribution * 100).toFixed(1)}%
                    </div>
                    <div className="w-full bg-gray-200 rounded-t-lg h-40 flex items-end">
                      <div
                        className="w-3/4 mx-auto bg-blue-500 rounded-t-lg transition-all"
                        style={{ height: `${(score.confidence_breakdown.geography.contribution / score.confidence_breakdown.geography.max_contribution) * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs font-medium text-gray-700 mt-2 text-center">Geography</div>
                    <div className="text-xs text-gray-500 mt-1 text-center">
                      W: {(score.confidence_breakdown.geography.weight * 100).toFixed(0)}%
                    </div>
                  </div>
                )}
                {score.confidence_breakdown.business_model && (
                  <div className="flex flex-col items-center">
                    <div className="text-xs font-semibold text-gray-900 mb-2">
                      {(score.confidence_breakdown.business_model.contribution * 100).toFixed(1)}%
                    </div>
                    <div className="w-full bg-gray-200 rounded-t-lg h-40 flex items-end">
                      <div
                        className="w-3/4 mx-auto bg-blue-500 rounded-t-lg transition-all"
                        style={{ height: `${(score.confidence_breakdown.business_model.contribution / score.confidence_breakdown.business_model.max_contribution) * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs font-medium text-gray-700 mt-2 text-center">Business Model</div>
                    <div className="text-xs text-gray-500 mt-1 text-center">
                      W: {(score.confidence_breakdown.business_model.weight * 100).toFixed(0)}%
                    </div>
                  </div>
                )}
                {score.confidence_breakdown.hiring_data && (
                  <div className="flex flex-col items-center">
                    <div className="text-xs font-semibold text-gray-900 mb-2">
                      {(score.confidence_breakdown.hiring_data.contribution * 100).toFixed(1)}%
                    </div>
                    <div className="w-full bg-gray-200 rounded-t-lg h-40 flex items-end">
                      <div
                        className="w-3/4 mx-auto bg-blue-500 rounded-t-lg transition-all"
                        style={{ height: `${(score.confidence_breakdown.hiring_data.contribution / score.confidence_breakdown.hiring_data.max_contribution) * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs font-medium text-gray-700 mt-2 text-center">Hiring Data</div>
                    <div className="text-xs text-gray-500 mt-1 text-center">
                      W: {(score.confidence_breakdown.hiring_data.weight * 100).toFixed(0)}%
                    </div>
                  </div>
                )}
                {score.confidence_breakdown.recent_news && (
                  <div className="flex flex-col items-center">
                    <div className="text-xs font-semibold text-gray-900 mb-2">
                      {(score.confidence_breakdown.recent_news.contribution * 100).toFixed(1)}%
                    </div>
                    <div className="w-full bg-gray-200 rounded-t-lg h-40 flex items-end">
                      <div
                        className="w-3/4 mx-auto bg-blue-500 rounded-t-lg transition-all"
                        style={{ height: `${(score.confidence_breakdown.recent_news.contribution / score.confidence_breakdown.recent_news.max_contribution) * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs font-medium text-gray-700 mt-2 text-center">Recent News</div>
                    <div className="text-xs text-gray-500 mt-1 text-center">
                      W: {(score.confidence_breakdown.recent_news.weight * 100).toFixed(0)}%
                    </div>
                  </div>
                )}
                {score.confidence_breakdown.evidence_count && (
                  <div className="flex flex-col items-center">
                    <div className="text-xs font-semibold text-gray-900 mb-2">
                      {(score.confidence_breakdown.evidence_count.contribution * 100).toFixed(1)}%
                    </div>
                    <div className="w-full bg-gray-200 rounded-t-lg h-40 flex items-end">
                      <div
                        className="w-3/4 mx-auto bg-blue-500 rounded-t-lg transition-all"
                        style={{ height: `${(score.confidence_breakdown.evidence_count.contribution / score.confidence_breakdown.evidence_count.max_contribution) * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs font-medium text-gray-700 mt-2 text-center">
                      Evidence Count
                      {score.confidence_breakdown.evidence_count.evidence_count !== undefined && (
                        <span className="block text-gray-500 font-normal">({score.confidence_breakdown.evidence_count.evidence_count})</span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 mt-1 text-center">
                      W: {(score.confidence_breakdown.evidence_count.weight * 100).toFixed(0)}%
                    </div>
                  </div>
                )}
                {score.confidence_breakdown.source_diversity && (
                  <div className="flex flex-col items-center">
                    <div className="text-xs font-semibold text-gray-900 mb-2">
                      {(score.confidence_breakdown.source_diversity.contribution * 100).toFixed(1)}%
                    </div>
                    <div className="w-full bg-gray-200 rounded-t-lg h-40 flex items-end">
                      <div
                        className="w-3/4 mx-auto bg-blue-500 rounded-t-lg transition-all"
                        style={{ height: `${(score.confidence_breakdown.source_diversity.contribution / score.confidence_breakdown.source_diversity.max_contribution) * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs font-medium text-gray-700 mt-2 text-center">
                      Source Diversity
                      {score.confidence_breakdown.source_diversity.source_types_count !== undefined && (
                        <span className="block text-gray-500 font-normal">({score.confidence_breakdown.source_diversity.source_types_count})</span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 mt-1 text-center">
                      W: {(score.confidence_breakdown.source_diversity.weight * 100).toFixed(0)}%
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Context Information - Show what was used for scoring */}
      {(userCompany?.product_service || guestScoreData?.product_service || score.target_company_context) && (
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 text-center">Scoring Context</h3>
          <div className="flex justify-center">
            <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Product/Service Context */}
              {(userCompany?.product_service || guestScoreData?.product_service) && (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    </div>
                    <h4 className="text-base font-semibold text-gray-900">Product/Service</h4>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {userCompany?.product_service || guestScoreData?.product_service}
                  </p>
                </div>
              )}
              
              {/* Target Company Context */}
              {score.target_company_context && (
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <h4 className="text-base font-semibold text-gray-900">Company Context</h4>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {score.target_company_context}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Factors Section */}
      {(score.positive_factors && score.positive_factors.length > 0) || (score.negative_factors && score.negative_factors.length > 0) ? (
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 text-center">Key Factors</h3>
          <div className="flex justify-center">
            <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Positive Factors */}
              {score.positive_factors && score.positive_factors.length > 0 && (
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-l-4 border-green-500 rounded-lg p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h4 className="text-lg font-semibold text-green-800">Positive Factors</h4>
                  </div>
                  <ul className="space-y-3">
                    {score.positive_factors.map((factor, index) => (
                      <li key={index} className="flex items-start gap-3 text-sm text-gray-700">
                        <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-green-600 text-xs font-bold">{index + 1}</span>
                        </div>
                        <span className="flex-1 leading-relaxed">{factor}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Negative Factors */}
              {score.negative_factors && score.negative_factors.length > 0 && (
                <div className="bg-gradient-to-br from-red-50 to-rose-50 border-l-4 border-red-500 rounded-lg p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </div>
                    <h4 className="text-lg font-semibold text-red-800">Negative Factors</h4>
                  </div>
                  <ul className="space-y-3">
                    {score.negative_factors.map((factor, index) => (
                      <li key={index} className="flex items-start gap-3 text-sm text-gray-700">
                        <div className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-red-600 text-xs font-bold">{index + 1}</span>
                        </div>
                        <span className="flex-1 leading-relaxed">{factor}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* Reasoning Card */}
      {score.reasoning && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Detailed Reasoning
          </h3>
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{score.reasoning}</p>
        </div>
      )}

      {/* Refine Score Modal - Only for authenticated users */}
      {isAuthenticated && !isGuestScore && (
        <RefineScoreModal
          isOpen={showRefineModal}
          onClose={() => setShowRefineModal(false)}
          onRegenerate={handleRegenerate}
          onRefineAndRegenerate={handleRefineAndRegenerate}
          currentProductService={userCompany?.product_service || ''}
          currentTargetCompanyContext={score?.target_company_context || ''}
          isRegenerating={regenerating}
          isRefining={refining}
        />
      )}

      {/* Guest Refine Score Modal - Only for unauthenticated users */}
      {isGuestScore && (
        <GuestRefineScoreModal
          isOpen={showGuestRefineModal}
          onClose={() => setShowGuestRefineModal(false)}
          onRegenerate={handleGuestRegenerate}
          currentProductService={guestScoreData?.product_service || ''}
          currentTargetCompanyContext={guestScoreData?.target_company_context || score?.target_company_context || ''}
          isRegenerating={regenerating}
        />
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        {isAuthenticated && !isGuestScore ? (
          <>
            <button
              onClick={() => setShowRefineModal(true)}
              disabled={regenerating || refining}
              className="flex-1 bg-blue-600 text-white py-2.5 px-6 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {(regenerating || refining) && <LoadingSpinner size="sm" className="text-white" />}
              {regenerating || refining ? 'Processing...' : '🔄 Regenerate Score'}
            </button>
            <button
              onClick={() => navigate('/refine')}
              className="flex-1 bg-blue-600 text-white py-2.5 px-6 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition"
            >
              Scoring Rules
            </button>
          </>
        ) : (
          <button
            onClick={() => handleRegenerate()}
            disabled={regenerating || refining}
            className="flex-1 bg-blue-600 text-white py-2.5 px-6 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {(regenerating || refining) && <LoadingSpinner size="sm" className="text-white" />}
            {regenerating || refining ? 'Processing...' : '🔄 Regenerate Score'}
          </button>
        )}
        <button
          onClick={() => navigate(isAuthenticated ? '/home' : '/')}
          className="flex-1 border border-gray-300 text-gray-700 py-2.5 px-6 rounded-lg font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition"
        >
          Score Another Company
        </button>
      </div>
    </div>
  );

  // Use Layout for authenticated users, PublicLayout for guests
  if (shouldUseLayout) {
    return <Layout>{content}</Layout>;
  }
  
  return <PublicLayout>{content}</PublicLayout>;
};

