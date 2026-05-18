export const ROLE_DISPLAY: Record<string, string> = {
  super_admin: 'Super Admin',
  tenant_admin: 'Admin',
  manager: 'Approver',
  employee: 'Requestor',
  clinician: 'Requestor',
  viewer: 'Watcher',
  user: 'User',
  customer: 'Customer',
  vendor: 'Vendor',
  staff: 'Staff',
};

export function toDisplayRole(wireRole: string): string {
  return ROLE_DISPLAY[wireRole] ?? wireRole;
}
