const Role = require('../models/Role');
const { DEFAULT_ROLE_PERMISSIONS, ACCESS_LEVEL } = require('../config/features');

let roleCache = null;
let cacheTime = 0;
const CACHE_TTL = 60_000;

async function loadRoles() {
  if (roleCache && Date.now() - cacheTime < CACHE_TTL) return roleCache;
  roleCache = await Role.find({ isActive: true });
  cacheTime = Date.now();
  return roleCache;
}

function clearRoleCache() {
  roleCache = null;
}

function getUserRoleKeys(user) {
  if (!user) return [];
  if (user.roles?.length) return [...new Set(user.roles)];
  return user.role ? [user.role] : [];
}

function userHasRole(user, ...roleKeys) {
  const keys = getUserRoleKeys(user);
  return roleKeys.some(r => keys.includes(r));
}

async function getPermissionsForRole(roleKey) {
  const roles = await loadRoles();
  const dbRole = roles.find(r => r.roleKey === roleKey);
  if (dbRole?.permissions?.length) return dbRole.permissions;
  return DEFAULT_ROLE_PERMISSIONS[roleKey] || [];
}

function mergePermissions(permissionLists) {
  const merged = new Map();
  for (const perms of permissionLists) {
    for (const p of perms) {
      const existing = merged.get(p.key);
      if (!existing || ACCESS_LEVEL[p.access] > ACCESS_LEVEL[existing.access]) {
        merged.set(p.key, { key: p.key, access: p.access });
      }
    }
  }
  return Array.from(merged.values());
}

async function getUserPermissions(user) {
  if (!user) return [];
  const roleKeys = getUserRoleKeys(user);
  const lists = await Promise.all(roleKeys.map(getPermissionsForRole));
  return mergePermissions(lists);
}

async function hasPermission(user, featureKey, minAccess = 'read') {
  if (!user) return false;
  const perms = await getUserPermissions(user);
  const perm = perms.find(p => p.key === featureKey);
  if (!perm) return false;
  return ACCESS_LEVEL[perm.access] >= ACCESS_LEVEL[minAccess];
}

module.exports = {
  getUserPermissions,
  hasPermission,
  getUserRoleKeys,
  userHasRole,
  clearRoleCache,
  loadRoles,
  mergePermissions,
};
