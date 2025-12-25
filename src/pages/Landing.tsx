import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const Landing: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // User company fields (required initially)
  const [userCompanyName, setUserCompanyName] = useState('');
  const [userCompanyWebsite, setUserCompanyWebsite] = useState('');
  const [productService, setProductService] = useState('');
  
  // Target company fields (required for scoring)
  const [targetCompanyName, setTargetCompanyName] = useState('');
  const [targetCompanyWebsite, setTargetCompanyWebsite] = useState('');

  // Track which fields are set (assigned) vs editing
  const [setFields, setSetFields] = useState<{
    userCompanyName: boolean;
    userCompanyWebsite: boolean;
    productService: boolean;
    targetCompanyName: boolean;
    targetCompanyWebsite: boolean;
  }>({
    userCompanyName: false,
    userCompanyWebsite: false,
    productService: false,
    targetCompanyName: false,
    targetCompanyWebsite: false,
  });

  useEffect(() => {
    // Redirect authenticated users to home page
    if (isAuthenticated) {
      navigate('/home');
    }
  }, [isAuthenticated, navigate]);

  const handleSetField = async (fieldName: keyof typeof setFields) => {
    // Save user company fields only if authenticated
    if (isAuthenticated && (fieldName === 'userCompanyName' || fieldName === 'userCompanyWebsite' || fieldName === 'productService')) {
      try {
        await apiService.createOrUpdateUserCompany({
          company_name: userCompanyName.trim(),
          company_website: userCompanyWebsite.trim() || undefined,
          product_service: fieldName === 'productService' ? productService.trim() || undefined : undefined,
        });
      } catch (err) {
        console.error('Failed to save company info:', err);
      }
    }
    
    // Mark field as set
    setSetFields(prev => ({ ...prev, [fieldName]: true }));
  };

  const handleEditField = (fieldName: keyof typeof setFields) => {
    setSetFields(prev => ({ ...prev, [fieldName]: false }));
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validate user company info
    if (!userCompanyName.trim()) {
      setError('Please enter your company name');
      return;
    }
    
    // Validate target company
    if (!targetCompanyName.trim()) {
      setError('Please enter the target company name');
      return;
    }
    
    setLoading(true);

    try {
      let score: any;
      
      if (isAuthenticated) {
        // Save or update user company info
        await apiService.createOrUpdateUserCompany({
          company_name: userCompanyName.trim(),
          company_website: userCompanyWebsite.trim() || undefined,
          product_service: productService.trim() || undefined,
        });

        // Generate ICP score (saved to DB)
        score = await apiService.createICPScore({
          target_company_name: targetCompanyName.trim(),
          target_company_website: targetCompanyWebsite.trim() || undefined,
        });

        // Navigate to results page
        navigate(`/results/${score.id}`);
      } else {
        // Generate guest score (not saved to DB)
        const guestRequest: {
          target_company_name: string;
          target_company_website?: string;
          user_company_name?: string;
          user_company_website?: string;
          product_service?: string;
        } = {
          target_company_name: targetCompanyName.trim(),
          target_company_website: targetCompanyWebsite.trim() || undefined,
          user_company_name: userCompanyName.trim(),
          user_company_website: userCompanyWebsite.trim() || undefined,
          product_service: productService.trim() || undefined,
        };
        
        score = await apiService.guestScoreCompany(guestRequest);

        // For guest scores, store both result and request data in sessionStorage
        sessionStorage.setItem('guestScoreResult', JSON.stringify(score));
        sessionStorage.setItem('guestScoreRequest', JSON.stringify(guestRequest));
        navigate('/results/guest');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate ICP score');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Smarter Research. Faster Outreach. More Selling.
          </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          ICP Scoring will research your prospects for you and help you perfect your messaging.
          </p>
      </div>

          {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
        {/* I am a sales rep at */}
        <div className="bg-gray-50 rounded-lg p-6">
          <label className="text-sm font-medium text-gray-700 mb-4 block">
            I am a sales rep at *
          </label>
          {setFields.userCompanyName ? (
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-gray-900">{userCompanyName}</span>
              <button
                type="button"
                onClick={() => handleEditField('userCompanyName')}
                className="text-gray-900 hover:text-gray-700"
                title="Edit"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={userCompanyName}
                      onChange={(e) => setUserCompanyName(e.target.value)}
                      required
                className="flex-1 px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                placeholder="Enter your company name"
              />
              <button
                type="button"
                onClick={() => userCompanyName.trim() && handleSetField('userCompanyName')}
                disabled={!userCompanyName.trim()}
                className="w-10 h-10 bg-blue-600 text-white rounded-lg flex items-center justify-center hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                title="Set"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Your company URL (Optional) */}
        <div className="bg-gray-50 rounded-lg p-6">
          <label className="text-sm font-medium text-gray-700 mb-4 block">
            Your company URL (Optional)
          </label>
          {setFields.userCompanyWebsite ? (
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-gray-900">{userCompanyWebsite}</span>
              <button
                type="button"
                onClick={() => handleEditField('userCompanyWebsite')}
                className="text-gray-900 hover:text-gray-700"
                title="Edit"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={userCompanyWebsite}
                      onChange={(e) => setUserCompanyWebsite(e.target.value)}
                className="flex-1 px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                placeholder="https://www.yourcompany.com"
              />
              <button
                type="button"
                onClick={() => handleSetField('userCompanyWebsite')}
                className="w-10 h-10 bg-blue-600 text-white rounded-lg flex items-center justify-center hover:bg-blue-700 transition"
                title="Set"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Product/Service (Optional) */}
        <div className="bg-gray-50 rounded-lg p-6">
          <label className="text-sm font-medium text-gray-700 mb-4 block">
            What solutions/products are you selling? (Optional)
          </label>
          {setFields.productService ? (
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-gray-900">{productService}</span>
              <button
                type="button"
                onClick={() => handleEditField('productService')}
                className="text-gray-900 hover:text-gray-700"
                title="Edit"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <textarea
                value={productService}
                onChange={(e) => setProductService(e.target.value)}
                rows={3}
                className="flex-1 px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 resize-none"
                placeholder="e.g. HR management software, portfolio management tools, SaaS recruitment platform"
              />
              <button
                type="button"
                onClick={() => handleSetField('productService')}
                className="w-10 h-10 bg-blue-600 text-white rounded-lg flex items-center justify-center hover:bg-blue-700 transition"
                title="Set"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* The company I would like to research is... */}
        <div className="bg-gray-50 rounded-lg p-6">
          <label className="text-sm font-medium text-gray-700 mb-4 block">
            The company I would like to research is... *
          </label>
          {setFields.targetCompanyName ? (
            <div className="flex items-center justify-between mb-2">
              <span className="text-lg font-bold text-gray-900">{targetCompanyName}</span>
              <button
                type="button"
                onClick={() => handleEditField('targetCompanyName')}
                className="text-gray-900 hover:text-gray-700"
                title="Edit"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
                  </div>
          ) : (
            <div className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={targetCompanyName}
                    onChange={(e) => setTargetCompanyName(e.target.value)}
                    required
                className="flex-1 px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                placeholder="Give all details of the company, name, description and other details"
              />
              <button
                type="button"
                onClick={() => targetCompanyName.trim() && handleSetField('targetCompanyName')}
                disabled={!targetCompanyName.trim()}
                className="w-10 h-10 bg-blue-600 text-white rounded-lg flex items-center justify-center hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                title="Set"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              </button>
            </div>
          )}
            <p className="text-xs text-gray-500 mt-2">e.g. Amazon, Meta, Greenwich Solicitors</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Target Company Website (Optional)
              <span className="ml-2 text-xs text-gray-500 font-normal">(Significantly improves confidence - enables deep research)</span>
            </label>
            <p className="text-xs text-gray-500 mb-2">
              💡 <strong>Tip:</strong> Providing a website allows the system to gather more data (industry, size, business model, news), which increases confidence from ~40% to 70%+
            </p>
            {setFields.targetCompanyWebsite ? (
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-gray-900">{targetCompanyWebsite}</span>
                <button
                  type="button"
                  onClick={() => handleEditField('targetCompanyWebsite')}
                  className="text-gray-900 hover:text-gray-700"
                  title="Edit"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={targetCompanyWebsite}
                  onChange={(e) => setTargetCompanyWebsite(e.target.value)}
                  className="flex-1 px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  placeholder="Target company website (optional)"
                />
                <button
                  type="button"
                  onClick={() => handleSetField('targetCompanyWebsite')}
                  className="w-10 h-10 bg-blue-600 text-white rounded-lg flex items-center justify-center hover:bg-blue-700 transition"
                  title="Set"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                </button>
              </div>
            )}
        </div>

        {/* Action Section */}
        <div className="mt-8">
          <p className="text-sm text-gray-600 mb-4 text-center">
            Ask ICP Scoring to research your whole territory for you
          </p>
          <div className="flex gap-4 justify-center">
            <button
              type="button"
              onClick={() => navigate('/bulk-score')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition flex items-center gap-2"
            >
              Upload CSV →
            </button>
              </div>
            </div>

        {/* Submit Button */}
        <div className="mt-6">
            <button
              type="submit"
              disabled={loading}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
            >
              {loading && <LoadingSpinner size="sm" className="text-white" />}
              {loading ? 'Generating ICP Score...' : 'Generate ICP Score'}
            </button>
        </div>
          </form>
    </div>
  );
};

