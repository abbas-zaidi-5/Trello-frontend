import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout';

export const GuestResults: React.FC = () => {
  const navigate = useNavigate();
  const [scoreResult, setScoreResult] = useState<any>(null);
  const [bulkResults, setBulkResults] = useState<any[]>([]);

  useEffect(() => {
    // Check for guest score result
    const guestScore = sessionStorage.getItem('guestScoreResult');
    const guestBulk = sessionStorage.getItem('guestBulkResults');
    
    if (guestScore) {
      setScoreResult(JSON.parse(guestScore));
      sessionStorage.removeItem('guestScoreResult');
    } else if (guestBulk) {
      setBulkResults(JSON.parse(guestBulk));
      sessionStorage.removeItem('guestBulkResults');
    } else {
      // No results found, redirect to landing
      navigate('/');
    }
  }, [navigate]);

  const formatScore = (score: number) => {
    return Math.round(score * 100) / 100;
  };

  const formatConfidence = (confidence: number) => {
    return Math.round(confidence * 100);
  };

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ICP Score Results</h1>
          <p className="text-sm text-gray-600 mb-4">
            These results are not saved. <a href="/login" className="text-blue-600 hover:text-blue-700">Sign up</a> to save your scores.
          </p>
        </div>

        {scoreResult && (
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {scoreResult.target_company_name}
              </h2>
              {scoreResult.target_company_website && (
                <a
                  href={scoreResult.target_company_website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-700 text-sm"
                >
                  {scoreResult.target_company_website}
                </a>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">ICP Score</div>
                <div className="text-3xl font-bold text-blue-600">
                  {formatScore(scoreResult.score)}/10
                </div>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Confidence</div>
                <div className="text-3xl font-bold text-green-600">
                  {formatConfidence(scoreResult.confidence)}%
                </div>
              </div>
            </div>

            {scoreResult.reasoning && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Reasoning</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{scoreResult.reasoning}</p>
              </div>
            )}

            {scoreResult.positive_factors && scoreResult.positive_factors.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Positive Factors</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {scoreResult.positive_factors.map((factor: string, index: number) => (
                    <li key={index}>{factor}</li>
                  ))}
                </ul>
              </div>
            )}

            {scoreResult.negative_factors && scoreResult.negative_factors.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Negative Factors</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {scoreResult.negative_factors.map((factor: string, index: number) => (
                    <li key={index}>{factor}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-gray-200">
              <button
                onClick={() => navigate('/')}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
              >
                Score Another Company
              </button>
            </div>
          </div>
        )}

        {bulkResults.length > 0 && (
          <div className="space-y-4">
            {bulkResults.map((result, index) => (
              <div key={index} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {result.target_company_name}
                    </h3>
                    {result.target_company_website && (
                      <a
                        href={result.target_company_website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 text-sm"
                      >
                        {result.target_company_website}
                      </a>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">
                      {formatScore(result.score)}/10
                    </div>
                    <div className="text-sm text-gray-600">
                      {formatConfidence(result.confidence)}% confidence
                    </div>
                  </div>
                </div>

                {result.reasoning && (
                  <p className="text-sm text-gray-700 mb-2 line-clamp-2">{result.reasoning}</p>
                )}
              </div>
            ))}
            
            <div className="mt-6 pt-6 border-t border-gray-200 text-center">
              <button
                onClick={() => navigate('/')}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
              >
                Score More Companies
              </button>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
};
