-- M0 foundation: permission catalog and system role templates (reference data).
-- Must stay in sync with src/server/authz/permissions.ts and src/server/authz/roles.ts.
-- To change the catalog later, add a NEW migration; never edit this one after it ships.

insert into public.permissions (key, module, description) values
  ('tenant.settings.read',       'tenancy',      'View café business settings'),
  ('tenant.settings.manage',     'tenancy',      'Change café business settings and branding'),
  ('branch.read',                'tenancy',      'View branches'),
  ('branch.manage',              'tenancy',      'Create and edit branches'),
  ('staff.read',                 'staff',        'View staff members and their roles'),
  ('staff.manage',               'staff',        'Invite, suspend and change roles of staff'),
  ('audit.read',                 'audit',        'View the audit log'),
  ('station.read',               'stations',     'View stations and the live floor'),
  ('station.manage',             'stations',     'Create, edit and retire stations'),
  ('rate.manage',                'stations',     'Manage rate plans and pricing rules'),
  ('session.operate',            'sessions',     'Start, pause, resume, extend and end gaming sessions'),
  ('session.void',               'sessions',     'Void a gaming session'),
  ('billing.read',               'billing',      'View bills and payments'),
  ('billing.collect',            'billing',      'Record payments against bills'),
  ('billing.discount',           'billing',      'Apply discounts up to the staff limit'),
  ('billing.discount_override',  'billing',      'Apply discounts above the staff limit'),
  ('billing.void',               'billing',      'Void or refund a bill'),
  ('booking.read',               'bookings',     'View bookings'),
  ('booking.manage',             'bookings',     'Create, change and cancel bookings'),
  ('customer.read',              'crm',          'View customers'),
  ('customer.manage',            'crm',          'Create and edit customers'),
  ('report.read',                'reports',      'View operational reports'),
  ('report.financial',           'reports',      'View revenue and financial reports'),
  ('pos.sell',                   'pos',          'Sell products at the counter'),
  ('inventory.manage',           'inventory',    'Manage products and stock'),
  ('expense.manage',             'expenses',     'Record and edit expenses'),
  ('membership.manage',          'loyalty',      'Manage membership plans and loyalty rules'),
  ('wallet.adjust',              'wallet',       'Credit or debit customer wallets manually'),
  ('tournament.manage',          'tournaments',  'Create and run tournaments'),
  ('automation.manage',          'automation',   'Configure WhatsApp messages and workflows'),
  ('subscription.manage',        'subscription', 'Manage the café''s M&Co subscription and invoices');

insert into public.roles (tenant_id, key, name, description, is_system) values
  (null, 'owner',   'Owner',   'Full control of the café business', true),
  (null, 'manager', 'Manager', 'Runs daily operations and can approve exceptions', true),
  (null, 'staff',   'Staff',   'Counter staff: sessions, payments, bookings', true);

-- Owner: everything.
insert into public.role_permissions (role_id, permission_key)
select r.id, p.key from public.roles r cross join public.permissions p
where r.tenant_id is null and r.key = 'owner';

-- Manager: everything except business settings, staff/role administration and the subscription.
insert into public.role_permissions (role_id, permission_key)
select r.id, p.key from public.roles r cross join public.permissions p
where r.tenant_id is null and r.key = 'manager'
  and p.key not in ('tenant.settings.manage', 'staff.manage', 'subscription.manage', 'branch.manage');

-- Staff: counter operations only.
insert into public.role_permissions (role_id, permission_key)
select r.id, p.key from public.roles r cross join public.permissions p
where r.tenant_id is null and r.key = 'staff'
  and p.key in (
    'branch.read', 'station.read', 'session.operate', 'billing.read', 'billing.collect',
    'billing.discount', 'booking.read', 'booking.manage', 'customer.read', 'customer.manage', 'pos.sell'
  );
