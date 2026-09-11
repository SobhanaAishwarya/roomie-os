// Centralizes role-gated UI decisions so components never inline role checks.
export const canManageHousehold = (role) => role === 'owner'
export const canManageOps = (role) => role === 'owner' || role === 'admin' // chores/bills/maintenance oversight
export const canContribute = () => true // add expenses/chores/groceries/report issues: everyone
