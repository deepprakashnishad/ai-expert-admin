export type Policy = { id: string; rules: string };

export type Tenant = { id: string; name: string; features: string[]; policies: Policy[] };
