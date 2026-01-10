import React, { useState, useEffect } from 'react';
import { policyAPI } from '../../api/endpoints';

interface PolicyEditorProps {
  tenantId: string;
}

const PolicyEditor: React.FC<PolicyEditorProps> = ({ tenantId }) => {
  const [decisionType, setDecisionType] = useState('invoice_approval');
  const [policy, setPolicy] = useState<string>('');
  const [version] = useState<string>('v1');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPolicy();
  }, [tenantId, decisionType]);

  const fetchPolicy = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await policyAPI.getPolicy(tenantId, decisionType);
      // if API returns { config, version } shape, prefer config; otherwise use response.data
      const data = response?.data ?? {};
      const cfg = data.config ?? data;
      setPolicy(JSON.stringify(cfg, null, 2));
    } catch (err: any) {
      if (err.response?.status === 404) {
        setPolicy('{}');
      } else {
        setError('Failed to load policy');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const parsedPolicy = JSON.parse(policy);
      // Pass the policy JSON under `config` and include selected `version` (v1, v2, ...)
      const payload = { config: parsedPolicy, version };
      await policyAPI.updatePolicy(tenantId, decisionType, payload);
      alert('Policy updated successfully');
    } catch (err: any) {
      setError('Invalid JSON or save failed');
    } finally {
      setSaving(false);
    }
  };

  const decisionTypes = [
    'invoice_approval',
    'payment_verification',
    'credit_limit',
    'fraud_detection'
  ];

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Decision Type</label>
        <select
          value={decisionType}
          onChange={(e) => setDecisionType(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          {decisionTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Policy JSON</label>
        {loading ? (
          <div className="mt-1 p-4 border border-gray-300 rounded-md bg-gray-50">
            Loading policy...
          </div>
        ) : (
          <textarea
            value={policy}
            onChange={(e) => setPolicy(e.target.value)}
            rows={12}
            className="mt-1 block w-full font-mono text-sm px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        )}
      </div>

      {error && (
        <div className="text-red-600 text-sm">{error}</div>
      )}

      <button
        onClick={handleSave}
        disabled={saving || loading}
        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save Policy'}
      </button>
    </div>
  );
};

export default PolicyEditor;