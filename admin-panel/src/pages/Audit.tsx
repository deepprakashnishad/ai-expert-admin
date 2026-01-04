import React, { useState, useEffect } from 'react';
import { auditAPI } from '../api/endpoints';

interface AuditLog {
  id: string;
  timestamp: string;
  tenantId: string;
  decisionType: string;
  finalDecision: string;
  confidence: number;
  metadata: any;
}

const AuditPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    tenantId: '',
    decisionType: ''
  });
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await auditAPI.getAuditLogs(filters);
      // Normalize backend audit entries to the UI shape
      const items = response.data ?? [];
      const mapped = items.map((it: any) => {
        // timestamp: prefer createdAt, fall back to updatedAt or now
        const ts = it.createdAt ?? it.updatedAt ?? Date.now();
        // finalDecision: prefer guardrailResult.finalDecision, then aiDecision.decision, then executionResult.action
        const finalDecision = it.guardrailResult?.finalDecision ?? it.aiDecision?.decision ?? it.executionResult?.action ?? null;
        // confidence: if aiDecision.confidence is a fraction (0-1), convert to percent; if already percent, use as-is
        let confidence: number | null = null;
        if (typeof it.aiDecision?.confidence === 'number') {
          const c = it.aiDecision.confidence;
          confidence = c > 0 && c <= 1 ? Math.round(c * 100) : Math.round(c);
        }

        return {
          id: it.id,
          timestamp: ts,
          tenantId: it.tenantId,
          decisionType: it.decisionType,
          finalDecision,
          confidence,
          // keep full payload for details view
          metadata: it,
        } as AuditLog;
      });

      setLogs(mapped);
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field: keyof typeof filters, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleApplyFilters = () => {
    fetchLogs();
  };

  const toggleExpand = (id: string) => {
    setExpandedRow(expandedRow === id ? null : id);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Audit Logs</h1>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Tenant ID</label>
            <input
              type="text"
              value={filters.tenantId}
              onChange={(e) => handleFilterChange('tenantId', e.target.value)}
              placeholder="Filter by tenant"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Decision Type</label>
            <input
              type="text"
              value={filters.decisionType}
              onChange={(e) => handleFilterChange('decisionType', e.target.value)}
              placeholder="Filter by decision type"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleApplyFilters}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>

      {/* Audit Logs Table */}
      {loading ? (
        <div className="text-center py-8">Loading audit logs...</div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tenant ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Decision Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Final Decision
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Confidence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {logs.map((log) => (
                <React.Fragment key={log.id}>
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {log.tenantId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {log.decisionType}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        log.finalDecision === 'approved' 
                          ? 'bg-green-100 text-green-800'
                          : log.finalDecision === 'rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {log.finalDecision}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {log.confidence}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => toggleExpand(log.id)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        {expandedRow === log.id ? 'Hide' : 'Show'} JSON
                      </button>
                    </td>
                  </tr>
                  {expandedRow === log.id && (
                    <tr>
                      <td colSpan={6} className="px-6 py-4 bg-gray-50">
                        <pre className="text-xs font-mono bg-gray-100 p-4 rounded overflow-auto">
                          {JSON.stringify(log.metadata, null, 2)}
                        </pre>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AuditPage;