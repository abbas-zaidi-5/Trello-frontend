import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';

interface CaseStudy {
  id: number;
  filename: string;
  file_type?: string;
  file_size?: number;
  created_at: string;
}

export const CaseStudies: React.FC = () => {
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCaseStudies();
  }, []);

  const loadCaseStudies = async () => {
    try {
      const data = await apiService.getCaseStudies() as CaseStudy[];
      setCaseStudies(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load case studies');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    if (!['pdf', 'docx', 'doc'].includes(fileExt || '')) {
      setError('Only PDF and DOCX files are supported');
      return;
    }

    setUploading(true);
    setError('');

    try {
      await apiService.uploadCaseStudy(file);
      await loadCaseStudies();
      e.target.value = ''; // Reset input
    } catch (err: any) {
      setError(err.message || 'Failed to upload case study');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (caseStudyId: number) => {
    if (!window.confirm('Are you sure you want to delete this case study?')) {
      return;
    }

    try {
      await apiService.deleteCaseStudy(caseStudyId);
      await loadCaseStudies();
    } catch (err: any) {
      setError(err.message || 'Failed to delete case study');
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="bg-white border border-gray-200 rounded-lg p-8 shadow-sm text-center">
          <div className="flex flex-col items-center justify-center gap-4">
            <LoadingSpinner size="lg" className="text-blue-600" />
            <div className="text-gray-600">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
            Case Studies
          </h1>
        <p className="text-sm text-gray-600">
          Upload case studies to improve ICP scoring accuracy
        </p>
      </div>

          {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Upload Section */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm mb-6">
        <label className="block cursor-pointer">
              <input
                type="file"
                accept=".pdf,.docx,.doc"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
          <div className="text-center p-8 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 transition">
                {uploading ? (
                  <div className="flex flex-col items-center justify-center gap-4">
                    <LoadingSpinner size="lg" className="text-blue-600" />
                    <div className="text-lg font-medium text-gray-700">Uploading...</div>
                  </div>
                ) : (
                  <>
                    <div className="text-4xl mb-4">📄</div>
                    <div className="text-lg font-medium text-gray-700 mb-2">
                      Click to upload case study
                    </div>
                  </>
                )}
                <div className="text-sm text-gray-500">
                  PDF or DOCX files only
                </div>
              </div>
            </label>
          </div>

          {/* Case Studies List */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Uploaded Case Studies ({caseStudies.length})
            </h2>
            {caseStudies.length === 0 ? (
          <p className="text-gray-600 text-sm">No case studies uploaded yet.</p>
            ) : (
          <div className="space-y-3">
                {caseStudies.map((caseStudy) => (
                  <div
                    key={caseStudy.id}
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition flex justify-between items-center"
                  >
                    <div className="flex-1">
                  <div className="font-medium text-gray-900">{caseStudy.filename}</div>
                      <div className="text-sm text-gray-500 mt-1">
                        {caseStudy.file_type?.toUpperCase()} • {formatFileSize(caseStudy.file_size)} •{' '}
                        {new Date(caseStudy.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(caseStudy.id)}
                  className="ml-4 text-red-600 hover:text-red-700 px-3 py-2 rounded hover:bg-red-50 transition text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
      </div>
    </div>
  );
};

