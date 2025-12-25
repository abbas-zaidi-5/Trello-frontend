import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { DeleteWarningModal } from '../components/DeleteWarningModal';
import { RefineScoreModal } from '../components/RefineScoreModal';

interface ICPScore {
  id: number;
  score: number;
  confidence: number;
  confidence_breakdown?: any;
  positive_factors: string[];
  negative_factors: string[];
  reasoning: string;
  ai_error?: string;
  target_company_context?: string;
  created_at: string;
  updated_at?: string;
  target_company: {
    id: number;
    company_name: string;
    company_website?: string;
  };
}

export const ScoredCompanies: React.FC = () => {
  const navigate = useNavigate();
  const [scores, setScores] = useState<ICPScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [regeneratingIds, setRegeneratingIds] = useState<Set<number>>(new Set());
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; scoreId: number | null; companyName: string }>({
    isOpen: false,
    scoreId: null,
    companyName: ''
  });
  const [userCompany, setUserCompany] = useState<any>(null);
  const [refiningIds, setRefiningIds] = useState<Set<number>>(new Set());
  const [showRefineModal, setShowRefineModal] = useState<{ [key: number]: boolean }>({});

  useEffect(() => {
    loadScores();
    loadUserCompany();
  }, []);
  
  const loadUserCompany = async () => {
    try {
      const company: any = await apiService.getUserCompany();
      setUserCompany(company);
    } catch (err) {
      // User company doesn't exist yet
    }
  };

  const loadScores = async () => {
    try {
      const data = await apiService.getICPScores() as ICPScore[];
      // Sort by date: latest first (use updated_at if available, otherwise created_at)
      const sortedData = [...data].sort((a, b) => {
        const dateA = new Date(a.updated_at || a.created_at).getTime();
        const dateB = new Date(b.updated_at || b.created_at).getTime();
        return dateB - dateA; // Descending order (newest first)
      });
      setScores(sortedData);
    } catch (err: any) {
      setError(err.message || 'Failed to load scored companies');
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async (scoreId: number) => {
    setRegeneratingIds(prev => new Set(prev).add(scoreId));
    setError('');

    try {
      const regeneratedScore = await apiService.regenerateICPScore(scoreId) as ICPScore;
      // Update the score in the list and re-sort by date
      setScores(prev => {
        const updated = prev.map(score => 
          score.id === scoreId ? regeneratedScore : score
        );
        // Re-sort by date: latest first
        return updated.sort((a, b) => {
          const dateA = new Date(a.updated_at || a.created_at).getTime();
          const dateB = new Date(b.updated_at || b.created_at).getTime();
          return dateB - dateA; // Descending order (newest first)
        });
      });
      // Close refine modal if open
      setShowRefineModal(prev => ({ ...prev, [scoreId]: false }));
    } catch (err: any) {
      setError(err.message || 'Failed to regenerate score');
    } finally {
      setRegeneratingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(scoreId);
        return newSet;
      });
    }
  };

  const handleRefineAndRegenerate = async (scoreId: number, productService?: string, targetCompanyContext?: string) => {
    setRefiningIds(prev => new Set(prev).add(scoreId));
    setError('');

    try {
      // Regenerate score with new context (backend will update user company and save target company context)
      const regeneratedScore = await apiService.regenerateICPScore(
        scoreId,
        productService?.trim() || undefined,
        targetCompanyContext?.trim() || undefined
      ) as ICPScore;
      
      // Reload user company to get updated info
      await loadUserCompany();
      
      // Update the score in the list and re-sort by date
      setScores(prev => {
        const updated = prev.map(score => 
          score.id === scoreId ? regeneratedScore : score
        );
        // Re-sort by date: latest first
        return updated.sort((a, b) => {
          const dateA = new Date(a.updated_at || a.created_at).getTime();
          const dateB = new Date(b.updated_at || b.created_at).getTime();
          return dateB - dateA; // Descending order (newest first)
        });
      });
      
      // Close refine modal
      setShowRefineModal(prev => ({ ...prev, [scoreId]: false }));
    } catch (err: any) {
      setError(err.message || 'Failed to refine and regenerate score');
    } finally {
      setRefiningIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(scoreId);
        return newSet;
      });
    }
  };

  const handleDeleteClick = (scoreId: number, companyName: string) => {
    setDeleteModal({
      isOpen: true,
      scoreId,
      companyName
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.scoreId) return;

    setError('');

    try {
      await apiService.deleteICPScore(deleteModal.scoreId);
      // Remove the score from the list
      setScores(prev => prev.filter(score => score.id !== deleteModal.scoreId));
      setDeleteModal({ isOpen: false, scoreId: null, companyName: '' });
    } catch (err: any) {
      setError(err.message || 'Failed to delete score');
      setDeleteModal({ isOpen: false, scoreId: null, companyName: '' });
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, scoreId: null, companyName: '' });
  };

  const getScoreColor = (score: number) => {
    if (score >= 4) return 'text-green-600 bg-green-50';
    if (score >= 3) return 'text-yellow-600 bg-yellow-50';
    if (score >= 2) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.7) return 'bg-green-500';
    if (confidence >= 0.5) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" className="text-blue-600" />
      </div>
    );
  }

  return (
    <>
      <DeleteWarningModal
        isOpen={deleteModal.isOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        companyName={deleteModal.companyName}
      />
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">
            Scored Companies
          </h1>
          <p className="text-sm text-gray-600">
            View and manage all your scored companies. Regenerate scores after updating rules or company details.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

      {scores.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 shadow-sm text-center">
          <p className="text-gray-600 text-lg mb-2">No companies scored yet.</p>
          <p className="text-gray-500 text-sm mb-6">
            Start by scoring a company from the home page.
          </p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Score a Company
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {scores.map((score) => (
            <div
              key={score.id}
              className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {score.target_company.company_name}
                    </h3>
                    <div className={`px-3 py-1 rounded-full text-sm font-bold ${getScoreColor(score.score)}`}>
                      {score.score.toFixed(1)} / 5.0
                    </div>
                  </div>
                  
                  {score.target_company.company_website && (
                    <a
                      href={score.target_company.company_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:text-blue-700 mb-3 inline-block"
                    >
                      {score.target_company.company_website}
                    </a>
                  )}

                  {/* Product/Service Context */}
                  {userCompany?.product_service && (
                    <div className="mt-3 mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="text-xs font-medium text-blue-700 mb-1">Your Product/Service:</div>
                      <div className="text-sm text-blue-900">{userCompany.product_service}</div>
                    </div>
                  )}

                  {/* Reasoning */}
                  {score.reasoning && (
                    <div className="mt-3 mb-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <div className="text-xs font-medium text-gray-700 mb-1">Score Reasoning:</div>
                      <div className="text-sm text-gray-700 leading-relaxed">{score.reasoning}</div>
                    </div>
                  )}

                  <div className="flex items-center gap-6 mt-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">Confidence:</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${getConfidenceColor(score.confidence)}`}
                            style={{ width: `${score.confidence * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-700">
                          {(score.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">
                      Scored: {formatDate(score.created_at)}
                    </div>
                    {score.updated_at && score.updated_at !== score.created_at && (
                      <div className="text-xs text-gray-500">
                        Updated: {formatDate(score.updated_at)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 ml-4">
                  {/* Refine Score Modal */}
                  {showRefineModal[score.id] && (
                    <RefineScoreModal
                      isOpen={true}
                      onClose={() => setShowRefineModal(prev => ({ ...prev, [score.id]: false }))}
                      onRegenerate={() => handleRegenerate(score.id)}
                      onRefineAndRegenerate={(productService, targetCompanyContext) => handleRefineAndRegenerate(score.id, productService, targetCompanyContext)}
                      currentProductService={userCompany?.product_service || ''}
                      currentTargetCompanyContext={score.target_company_context || ''}
                      isRegenerating={regeneratingIds.has(score.id)}
                      isRefining={refiningIds.has(score.id)}
                    />
                  )}
                  
                  <button
                    onClick={() => setShowRefineModal(prev => ({ ...prev, [score.id]: true }))}
                    disabled={regeneratingIds.has(score.id) || refiningIds.has(score.id)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {regeneratingIds.has(score.id) || refiningIds.has(score.id) ? (
                      <>
                        <LoadingSpinner size="sm" className="text-white" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Regenerate
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      navigate(`/results/${score.id}`);
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => handleDeleteClick(score.id, score.target_company.company_name)}
                    className="p-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition"
                    title="Delete"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </>
  );
};
