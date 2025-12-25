import React, { useState, useEffect } from 'react';
import { LoadingSpinner } from './LoadingSpinner';

interface RefineScoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegenerate: () => void;
  onRefineAndRegenerate: (productService?: string, targetCompanyContext?: string) => void;
  currentProductService?: string;
  currentTargetCompanyContext?: string;
  isRegenerating?: boolean;
  isRefining?: boolean;
}

export const RefineScoreModal: React.FC<RefineScoreModalProps> = ({
  isOpen,
  onClose,
  onRegenerate,
  onRefineAndRegenerate,
  currentProductService = '',
  currentTargetCompanyContext = '',
  isRegenerating = false,
  isRefining = false
}) => {
  const [productService, setProductService] = useState('');
  const [targetCompanyContext, setTargetCompanyContext] = useState('');

  useEffect(() => {
    if (isOpen) {
      // Load previous values if available
      setProductService(currentProductService || '');
      setTargetCompanyContext(currentTargetCompanyContext || '');
    }
  }, [isOpen, currentProductService, currentTargetCompanyContext]);

  const handleRefineAndRegenerate = () => {
    onRefineAndRegenerate(productService.trim() || undefined, targetCompanyContext.trim() || undefined);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-lg w-full mx-4 z-10">
        <div className="p-6">
          {/* Title */}
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Regenerate ICP Score
          </h3>
          <p className="text-sm text-gray-600 mb-6">
            Add context about your product/service and the target company to improve score accuracy and confidence.
          </p>

          {/* Product/Service Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product/Service Context (Optional)
            </label>
            <textarea
              value={productService}
              onChange={(e) => setProductService(e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 resize-none"
              placeholder="Add more context about your product or service to improve scoring accuracy."
            />
            <p className="text-xs text-gray-500 mt-2">
              Provide details about your product, service, target market, or any specific requirements.
            </p>
          </div>

          {/* Target Company Context Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target Company Context (Optional)
            </label>
            <textarea
              value={targetCompanyContext}
              onChange={(e) => setTargetCompanyContext(e.target.value)}
              rows={4}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 resize-none"
              placeholder="Add context about the target company - their needs, situation, pain points, or any specific information that should influence the scoring."
            />
            <p className="text-xs text-gray-500 mt-2">
              Provide specific information about this target company that will help generate a more accurate score.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition"
            >
              Cancel
            </button>
            <button
              onClick={onRegenerate}
              disabled={isRegenerating || isRefining}
              className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg text-sm font-medium hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isRegenerating && <LoadingSpinner size="sm" className="text-white" />}
              {isRegenerating ? 'Regenerating...' : 'Regenerate'}
            </button>
            <button
              onClick={handleRefineAndRegenerate}
              disabled={isRegenerating || isRefining}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isRefining && <LoadingSpinner size="sm" className="text-white" />}
              {isRefining ? 'Refining...' : 'Refine & Regenerate'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
