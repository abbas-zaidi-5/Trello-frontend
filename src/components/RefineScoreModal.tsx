import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';

interface RefineScoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegenerate: () => void;
  onRefineAndRegenerate: (productService: string) => void;
  currentProductService?: string;
  isRegenerating?: boolean;
  isRefining?: boolean;
}

export const RefineScoreModal: React.FC<RefineScoreModalProps> = ({
  isOpen,
  onClose,
  onRegenerate,
  onRefineAndRegenerate,
  currentProductService = '',
  isRegenerating = false,
  isRefining = false
}) => {
  const [productService, setProductService] = useState(currentProductService);

  useEffect(() => {
    if (isOpen) {
      setProductService(currentProductService);
      loadUserCompany();
    }
  }, [isOpen, currentProductService]);

  const loadUserCompany = async () => {
    try {
      const company: any = await apiService.getUserCompany();
      if (company?.product_service && !productService) {
        setProductService(company.product_service);
      }
    } catch (err) {
      // User company doesn't exist yet
    }
  };

  const handleRefineAndRegenerate = () => {
    onRefineAndRegenerate(productService);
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
            Regenerate Score
          </h3>
          <p className="text-sm text-gray-600 mb-6">
            Add product/service context to get a more accurate score, or regenerate without context.
          </p>

          {/* Product/Service Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              What solutions/products are you selling? (Optional)
            </label>
            <textarea
              value={productService}
              onChange={(e) => setProductService(e.target.value)}
              rows={4}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              placeholder="e.g. HR management software, portfolio management tools, SaaS recruitment platform, T&E solutions"
            />
            <p className="text-xs text-gray-500 mt-2">
              Adding product/service details will help generate a more accurate ICP score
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
              className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg text-sm font-medium hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isRegenerating ? 'Regenerating...' : 'Regenerate Without Context'}
            </button>
            <button
              onClick={handleRefineAndRegenerate}
              disabled={isRegenerating || isRefining}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isRefining ? 'Refining...' : 'Refine & Regenerate'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
