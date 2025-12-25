import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { AnimatedIcon } from '../components/AnimatedIcon';
import { Layout } from '../components/Layout';
import { PublicLayout } from '../components/PublicLayout';
import Papa from 'papaparse';

interface Company {
  company_name: string;
  company_website?: string;
}

export const BulkScore: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [userCompanyName, setUserCompanyName] = useState('');
  const [userCompanyWebsite, setUserCompanyWebsite] = useState('');
  const [productService, setProductService] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setResults([]);

      // Parse CSV
      Papa.parse(file, {
        header: true,
      complete: (parsed) => {
          try {
            // Extract company data from CSV
          const parsedCompanies = parsed.data
              .filter((row: any) => row.company_name || row['Company Name'])
              .map((row: any) => ({
              company_name: row.company_name || row['Company Name'] || row['company name'] || '',
                company_website: row.company_website || row['Company Website'] || row['company website'] || undefined,
              }));

          if (parsedCompanies.length === 0) {
              setError('No valid company data found in CSV');
              return;
            }

          setCompanies(parsedCompanies);
          } catch (err: any) {
          setError(`CSV parsing error: ${err.message}`);
          }
        },
        error: (error) => {
          setError(`CSV parsing error: ${error.message}`);
        },
      });
  };

  const handleAddCompany = () => {
    setCompanies([...companies, { company_name: '', company_website: '' }]);
  };

  const handleDeleteCompany = (index: number) => {
    setCompanies(companies.filter((_, i) => i !== index));
  };

  const handleUpdateCompany = (index: number, field: 'company_name' | 'company_website', value: string) => {
    const updated = [...companies];
    updated[index] = { ...updated[index], [field]: value };
    setCompanies(updated);
  };

  const handleSubmit = async () => {
    // Validate companies
    const validCompanies = companies.filter(c => c.company_name.trim() !== '');
    
    if (validCompanies.length === 0) {
      setError('Please add at least one company with a name');
      return;
    }

    if (!isAuthenticated && !userCompanyName.trim()) {
      setError('Please enter your company name');
      return;
    }

    setProcessing(true);
    setError('');
    setResults([]);

    try {
      let response: { results: any[] };
      
      if (isAuthenticated) {
        response = await apiService.bulkScoreCompanies(validCompanies) as { results: any[] };
      } else {
        response = await apiService.guestBulkScoreCompanies({
          companies: validCompanies,
          user_company_name: userCompanyName.trim(),
          user_company_website: userCompanyWebsite.trim() || undefined,
        }) as { results: any[] };
      }
      
      // Sort results by ICP score in descending order (highest first)
      const sortedResults = [...response.results].sort((a, b) => b.score - a.score);
      setResults(sortedResults);
      setCompanies([]);
      
      // For guest users, store results in sessionStorage
      // Note: Bulk results are shown on the same page, not redirected
      if (!isAuthenticated) {
        sessionStorage.setItem('guestBulkResults', JSON.stringify(sortedResults));
      }
    } catch (err: any) {
      setError(err.message || 'Failed to score companies');
    } finally {
      setProcessing(false);
    }
  };

  const content = (
      <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
            Bulk Company Scoring
          </h1>
        <p className="text-sm text-gray-600">
          Upload a CSV file to score multiple companies at once
        </p>
      </div>

          {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* User Company Info for Guest Users */}
      {!isAuthenticated && companies.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Company Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Company Name *
              </label>
              <input
                type="text"
                value={userCompanyName}
                onChange={(e) => setUserCompanyName(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                placeholder="Enter your company name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Company Website (Optional)
              </label>
              <input
                type="url"
                value={userCompanyWebsite}
                onChange={(e) => setUserCompanyWebsite(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                placeholder="https://www.yourcompany.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                What solutions/products are you selling? (Optional)
              </label>
              <textarea
                value={productService}
                onChange={(e) => setProductService(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 resize-none"
                placeholder="e.g. HR management software, portfolio management tools, SaaS recruitment platform"
              />
            </div>
          </div>
        </div>
      )}

          {/* Upload Section */}
      {companies.length === 0 && !processing && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm mb-6">
          <label className="block cursor-pointer">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
              disabled={processing}
                className="hidden"
              />
            <div className="text-center p-8 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 transition">
              <AnimatedIcon type="upload" size="md" />
              <div className="text-lg font-medium text-gray-700 mb-2">
                Upload CSV file
                </div>
              <div className="text-sm text-gray-500 mb-2">
                  CSV should have columns: company_name (or Company Name), company_website (optional)
                </div>
                <div className="text-xs text-gray-400">
                  Example: company_name,company_website
                </div>
              </div>
            </label>
          </div>
      )}

      {/* Processing State */}
      {processing && (
        <div className="bg-white border border-gray-200 rounded-lg p-12 shadow-sm mb-6 text-center">
          <div className="flex flex-col items-center justify-center gap-4">
            <LoadingSpinner size="lg" className="text-blue-600" />
            <div className="text-lg font-medium text-gray-700">Processing companies...</div>
            <div className="text-sm text-gray-500">This may take a few moments</div>
          </div>
        </div>
      )}

      {/* Company List for Review */}
      {companies.length > 0 && !processing && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Review Companies ({companies.length})
            </h2>
            <div className="flex gap-3">
              <button
                onClick={handleAddCompany}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
              >
                Add Company
              </button>
              <button
                onClick={handleSubmit}
                disabled={companies.filter(c => c.company_name.trim()).length === 0}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit for Scoring
              </button>
            </div>
          </div>
          <div className="space-y-3">
            {companies.map((company, index) => (
              <div key={index} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                <div className="flex-1 grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={company.company_name}
                    onChange={(e) => handleUpdateCompany(index, 'company_name', e.target.value)}
                    placeholder="Company Name *"
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                  <input
                    type="text"
                    value={company.company_website || ''}
                    onChange={(e) => handleUpdateCompany(index, 'company_website', e.target.value)}
                    placeholder="Company Website (optional)"
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>
                <button
                  onClick={() => handleDeleteCompany(index)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                  title="Delete"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

          {/* Results */}
          {results.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
                Scoring Results ({results.length} companies)
              </h2>
            <button
              onClick={() => {
                setResults([]);
                setCompanies([]);
                setError('');
              }}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
            >
              Upload New File
            </button>
          </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Company
                      </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Score
                      </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Confidence
                      </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {results.map((result, index) => (
                  <tr key={result.id || `guest-${index}`} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                          {result.target_company?.company_name || result.target_company_name}
                        </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          <span className="font-semibold">{result.score.toFixed(1)}</span> / 5.0
                        </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                          {(result.confidence * 100).toFixed(0)}%
                        </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm">
                          {result.id ? (
                            <button
                              onClick={() => navigate(`/results/${result.id}`)}
                              className="text-blue-600 hover:text-blue-700 font-medium"
                            >
                              View Details
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                // Store guest result in sessionStorage and navigate
                                sessionStorage.setItem('guestScoreResult', JSON.stringify(result));
                                sessionStorage.setItem('guestScoreRequest', JSON.stringify({
                                  target_company_name: result.target_company_name,
                                  target_company_website: result.target_company_website,
                                  user_company_name: userCompanyName.trim(),
                                  user_company_website: userCompanyWebsite.trim() || undefined,
                                  product_service: productService.trim() || undefined,
                                }));
                                navigate('/results/guest');
                              }}
                              className="text-blue-600 hover:text-blue-700 font-medium"
                            >
                              View Details
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
    </div>
  );

  // Wait for auth to be determined before rendering layout
  if (authLoading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="bg-white border border-gray-200 rounded-lg p-8 shadow-sm text-center">
          <div className="flex flex-col items-center justify-center gap-4">
            <LoadingSpinner size="lg" className="text-blue-600" />
            <div className="text-gray-600">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  // Use Layout for authenticated users, PublicLayout for guests
  if (isAuthenticated) {
    return <Layout>{content}</Layout>;
  }
  
  return <PublicLayout>{content}</PublicLayout>;
};

