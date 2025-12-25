import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const CompanyDetails: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loadingCompanyDetails, setLoadingCompanyDetails] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Company fields
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [productService, setProductService] = useState('');

  useEffect(() => {
    loadCompanyDetails();
  }, []);

  const loadCompanyDetails = async () => {
    setLoadingCompanyDetails(true);
    try {
      const company: any = await apiService.getUserCompany();
      setCompanyName(company.company_name || '');
      setCompanyWebsite(company.company_website || '');
      setProductService(company.product_service || '');
    } catch (err: any) {
      if (err.message && !err.message.includes('not found')) {
        setError(err.message || 'Failed to load company details');
      }
      // If company doesn't exist, fields will remain empty
    } finally {
      setLoadingCompanyDetails(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await apiService.createOrUpdateUserCompany({
        company_name: companyName,
        company_website: companyWebsite || undefined,
        product_service: productService || undefined,
      });
      setSuccess('Company details updated successfully!');
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to update company details');
    } finally {
      setLoading(false);
    }
  };

  if (loadingCompanyDetails) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" className="text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          Edit Company Details
        </h1>
        <p className="text-sm text-gray-600">
          Update your company information to improve ICP scoring accuracy
        </p>
      </div>


      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-2">
              Company Name *
              <span className="ml-2 text-xs text-gray-500 font-normal">(Required - Affects ICP rubric building)</span>
            </label>
            <input
              id="companyName"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
              placeholder="Enter your company name"
            />
          </div>

          <div>
            <label htmlFor="companyWebsite" className="block text-sm font-medium text-gray-700 mb-2">
              Company Website
            </label>
            <input
              id="companyWebsite"
              type="url"
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
            />
          </div>

          <div>
            <label htmlFor="productService" className="block text-sm font-medium text-gray-700 mb-2">
              Product or Service Being Sold *
            </label>
            <textarea
              id="productService"
              value={productService}
              onChange={(e) => setProductService(e.target.value)}
              required
              rows={4}
              placeholder="E.g., AWS cloud infrastructure services, CRM software for SMBs..."
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
            />
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-2.5 px-6 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
            >
              {loading && <LoadingSpinner size="sm" className="text-white" />}
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 border border-gray-300 text-gray-700 py-2.5 px-6 rounded-lg font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
