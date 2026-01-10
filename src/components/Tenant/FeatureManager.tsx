import React, { useState, useEffect } from 'react';
import { featureAPI } from '../../api/endpoints';

interface Feature {
  enabled: boolean;
  isTrial: boolean;
  trialEndsAt: string | null;
  expiresAt: string | null;
}

interface FeatureManagerProps {
  tenantId: string;
}

const FeatureManager: React.FC<FeatureManagerProps> = ({ tenantId }) => {
  const [features, setFeatures] = useState<Feature>({
    enabled: false,
    isTrial: false,
    trialEndsAt: null,
    expiresAt: null
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchFeatures();
  }, [tenantId]);

  const fetchFeatures = async () => {
    try {
      const response = await featureAPI.getFeatures(tenantId);
      setFeatures(response.data);
    } catch (error) {
      console.error('Failed to fetch features:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof Feature, value: any) => {
    setFeatures(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await featureAPI.updateFeatures(tenantId, features);
      alert('Features updated successfully');
    } catch (error) {
      console.error('Failed to update features:', error);
      alert('Failed to update features');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div>Loading features...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center">
        <input
          type="checkbox"
          id="enabled"
          checked={features.enabled}
          onChange={(e) => handleChange('enabled', e.target.checked)}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="enabled" className="ml-2 block text-sm text-gray-900">
          Enabled
        </label>
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="isTrial"
          checked={features.isTrial}
          onChange={(e) => handleChange('isTrial', e.target.checked)}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="isTrial" className="ml-2 block text-sm text-gray-900">
          Trial Mode
        </label>
      </div>

      {features.isTrial && (
        <div>
          <label className="block text-sm font-medium text-gray-700">Trial Ends At</label>
          <input
            type="datetime-local"
            value={features.trialEndsAt || ''}
            onChange={(e) => handleChange('trialEndsAt', e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700">Expires At</label>
        <input
          type="datetime-local"
          value={features.expiresAt || ''}
          onChange={(e) => handleChange('expiresAt', e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save Features'}
      </button>
    </div>
  );
};

export default FeatureManager;