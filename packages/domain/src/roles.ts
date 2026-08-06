export const roleKeys = ["RECEPTIONIST", "THERAPIST", "MANAGER", "ADMIN"] as const;

export type RoleKey = (typeof roleKeys)[number];

export const criticalRoleKeys = ["MANAGER", "ADMIN"] as const satisfies readonly RoleKey[];

export function requiresMfa(role: RoleKey): boolean {
  return criticalRoleKeys.includes(role as (typeof criticalRoleKeys)[number]);
}
