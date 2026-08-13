import { describe, it, expect } from "vitest";
import {
  Permissions,
  hasPermission,
  combinePermissions,
  getActivePermissionKeys,
} from "@/lib/permissions";

describe("Permissions Bitmask Helper", () => {
  it("should correctly check individual permissions", () => {
    const userPerms = Permissions.SEND_MESSAGES | Permissions.CONNECT;
    expect(hasPermission(userPerms, Permissions.SEND_MESSAGES)).toBe(true);
    expect(hasPermission(userPerms, Permissions.CONNECT)).toBe(true);
    expect(hasPermission(userPerms, Permissions.ADMINISTRATOR)).toBe(false);
    expect(hasPermission(userPerms, Permissions.BAN_MEMBERS)).toBe(false);
  });

  it("should grant all permissions if ADMINISTRATOR is set", () => {
    const adminPerms = Permissions.ADMINISTRATOR;
    expect(hasPermission(adminPerms, Permissions.BAN_MEMBERS)).toBe(true);
    expect(hasPermission(adminPerms, Permissions.MOVE_MEMBERS)).toBe(true);
    expect(hasPermission(adminPerms, Permissions.STREAM)).toBe(true);
  });

  it("should handle null or undefined permissions safely", () => {
    expect(hasPermission(null, Permissions.CONNECT)).toBe(false);
    expect(hasPermission(undefined, Permissions.CONNECT)).toBe(false);
  });

  it("should combine multiple permissions properly", () => {
    const combined = combinePermissions([
      Permissions.SEND_MESSAGES,
      Permissions.ATTACH_FILES,
      Permissions.STREAM,
    ]);
    expect(hasPermission(combined, Permissions.SEND_MESSAGES)).toBe(true);
    expect(hasPermission(combined, Permissions.ATTACH_FILES)).toBe(true);
    expect(hasPermission(combined, Permissions.STREAM)).toBe(true);
    expect(hasPermission(combined, Permissions.KICK_MEMBERS)).toBe(false);
  });

  it("should list active permission keys correctly", () => {
    const perms = Permissions.KICK_MEMBERS | Permissions.BAN_MEMBERS;
    const keys = getActivePermissionKeys(perms);
    expect(keys).toContain("KICK_MEMBERS");
    expect(keys).toContain("BAN_MEMBERS");
    expect(keys).not.toContain("ADMINISTRATOR");
  });
});
