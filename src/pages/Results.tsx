import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { RefineScoreModal } from '../components/RefineScoreModal';
import { GuestRefineScoreModal } from '../components/GuestRefineScoreModal';
import { Layout } from '../components/Layout';
import { PublicLayout } from '../components/PublicLayout';
import { LoadingSpinner } from '../components/LoadingSpinner';

interface ICPScore {
  id?: number;
  score: number;
  confidence: number;
  positive_factors: string[];
  negative_factors: string[];
  reasoning: string;
  ai_error?: string;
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
          // Fallback: try to reconstruct from score data (won't have product_service)
          setGuestScoreData({
            target_company_name: guestScore.target_company_name,
            target_company_website: guestScore.target_company_website,
          });
        }
        // Transform guest score to match ICPScore interface
        setScore({
          score: guestScore.score,
          confidence: guestScore.confidence,
          positive_factors: guestScore.positive_factors || [],
          negative_factors: guestScore.negative_factors || [],
          reasoning: guestScore.reasoning,
          ai_error: guestScore.ai_error,
          target_company_name: guestScore.target_company_name,
          target_company_website: guestScore.target_company_website,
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

  const handleGuestRegenerate = async (productService?: string) => {
    if (!score || !guestScoreData) return;
    
    setRegenerating(true);
    setError('');
    setShowGuestRefineModal(false);
    
    try {
      // Update guest score data with new product/service
      const updatedGuestData = {
        ...guestScoreData,
        product_service: productService,
      };
      
      // Update sessionStorage with new data
      sessionStorage.setItem('guestScoreRequest', JSON.stringify(updatedGuestData));
      
      // Regenerate guest score with updated data
      const regeneratedScore = await apiService.guestRegenerateScore(updatedGuestData) as any;
      setScore({
        score: regeneratedScore.score,
        confidence: regeneratedScore.confidence,
        positive_factors: regeneratedScore.positive_factors || [],
        negative_factors: regeneratedScore.negative_factors || [],
        reasoning: regeneratedScore.reasoning,
        ai_error: regeneratedScore.ai_error,
        target_company_name: regeneratedScore.target_company_name,
        target_company_website: regeneratedScore.target_company_website,
      });
      
      // Update guestScoreData state
      setGuestScoreData(updatedGuestData);
    } catch (err: any) {
      setError(err.message || 'Failed to regenerate score');
    } finally {
      setRegenerating(false);
    }
  };
  
  const handleRefineAndRegenerate = async (productService: string) => {
    if (!id || !score) return;
    
    setRefining(true);
    setError('');
    
    try {
      // Regenerate score with new context (backend will update user company)
      const regeneratedScore = await apiService.regenerateICPScore(
        parseInt(id),
        productService.trim() || undefined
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
      <div className="max-w-5xl mx-auto">
        <div className="bg-white border border-gray-200 rounded-lg p-8 shadow-sm text-center">
          <div className="flex flex-col items-center justify-center gap-4">
            <LoadingSpinner size="lg" className="text-blue-600" />
            <div className="text-gray-600">Loading...</div>
          </div>
        </div>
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
      <div className="max-w-5xl mx-auto">
        <div className="bg-white border border-gray-200 rounded-lg p-8 shadow-sm text-center">
          <div className="flex flex-col items-center justify-center gap-4">
            <LoadingSpinner size="lg" className="text-blue-600" />
            <div className="text-gray-600">Loading results...</div>
          </div>
        </div>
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
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          ICP Score Results
        </h1>
      </div>

      {/* Company Info */}
      <div className="mb-6 bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              {score.target_company?.company_name || score.target_company_name}
            </h2>
            {(score.target_company?.company_website || score.target_company_website) && (
              <a
                href={score.target_company?.company_website || score.target_company_website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                {score.target_company?.company_website || score.target_company_website}
              </a>
            )}
          </div>
        </div>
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
          <div className="text-lg text-gray-600 mb-6">out of 5.0</div>
          
          {/* Confidence Indicator */}
          <div className="mt-6">
            <div className="flex items-center justify-center mb-2">
              <span className="text-sm font-medium text-gray-700 mr-2">Confidence:</span>
              <span className="text-sm font-semibold text-gray-900">
                {(score.confidence * 100).toFixed(0)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 max-w-md mx-auto">
              <div
                className={`h-2 rounded-full ${getConfidenceColor(score.confidence)}`}
                style={{ width: `${score.confidence * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Factors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Positive Factors */}
        {score.positive_factors && score.positive_factors.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-green-700 mb-4">
              ✓ Positive Factors
            </h3>
            <ul className="space-y-2">
              {score.positive_factors.map((factor, index) => (
                <li key={index} className="flex items-start text-sm text-gray-700">
                  <span className="text-green-500 mr-2 mt-1">•</span>
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Negative Factors */}
        {score.negative_factors && score.negative_factors.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-red-700 mb-4">
              ✗ Negative Factors
            </h3>
            <ul className="space-y-2">
              {score.negative_factors.map((factor, index) => (
                <li key={index} className="flex items-start text-sm text-gray-700">
                  <span className="text-red-500 mr-2 mt-1">•</span>
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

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

