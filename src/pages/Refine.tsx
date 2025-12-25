import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';

interface GuidanceRule {
  id: number;
  rule_type: string;
  rule_value: any;
  description?: string;
}

export const Refine: React.FC = () => {
  const [rules, setRules] = useState<GuidanceRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Form state - simplified to just description
  const [description, setDescription] = useState('');

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    try {
      const data = await apiService.getGuidanceRules() as GuidanceRule[];
      setRules(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load rules');
    } finally {
      setLoading(false);
    }
  };

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!description.trim()) {
      setError('Rule description is required');
      return;
    }

    try {
      await apiService.createGuidanceRule({
        rule_type: 'custom',
        rule_value: { description: description.trim() },
        description: description.trim(),
      });

      // Reset form
      setDescription('');
      setShowAddForm(false);

      // Reload rules
      await loadRules();
    } catch (err: any) {
      setError(err.message || 'Failed to add rule');
    }
  };

  const handleDeleteRule = async (ruleId: number) => {
    if (!window.confirm('Are you sure you want to delete this rule?')) {
      return;
    }

    try {
      await apiService.deleteGuidanceRule(ruleId);
      await loadRules();
    } catch (err: any) {
      setError(err.message || 'Failed to delete rule');
    }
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
          Scoring Rules
        </h1>
        <p className="text-sm text-gray-600">
          Add custom rules to refine how ICP scores are calculated
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Existing Rules */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Current Guidance Rules ({rules.length})
        </h2>
        {rules.length === 0 ? (
          <p className="text-sm text-gray-600">No rules added yet. Add your first rule below.</p>
        ) : (
          <div className="space-y-3">
            {rules.map((rule) => (
              <div key={rule.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="text-sm text-gray-900">{rule.description || JSON.stringify(rule.rule_value)}</div>
                  </div>
                  <button
                    onClick={() => handleDeleteRule(rule.id)}
                    className="ml-4 text-red-600 hover:text-red-700 text-sm font-medium px-3 py-1 rounded hover:bg-red-50 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Rule Form */}
      {!showAddForm ? (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full bg-blue-600 text-white py-2.5 px-6 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition"
          >
            + Add New Rule
          </button>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <form onSubmit={handleAddRule} className="space-y-5">
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Rule Description *
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={5}
                placeholder="Add rules like: Max Employee more than 10, or global offices, or not from this industries, or prefer clients from these industries"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white resize-none"
              />
              <p className="mt-2 text-xs text-gray-500">
                Examples: "Max Employee more than 10", "Global offices", "Not from these industries: Retail, Hospitality", "Prefer clients from these industries: Technology, Healthcare"
              </p>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-2.5 px-6 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition"
              >
                Add Rule
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setDescription('');
                  setError('');
                }}
                className="flex-1 border border-gray-300 text-gray-700 py-2.5 px-6 rounded-lg font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

