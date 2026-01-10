import React from 'react';
import { Tenant } from '../../types';

export const TenantForm: React.FC<{ tenant?: Tenant; onSave?: (t: Tenant) => void }> = ({ tenant, onSave }) => {
  const [name, setName] = React.useState(tenant?.name || '');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave?.({ id: tenant?.id || 'new', name, features: [], policies: [] });
      }}
    >
      <div>
        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <button type="submit">Save</button>
    </form>
  );
};

export default TenantForm;
