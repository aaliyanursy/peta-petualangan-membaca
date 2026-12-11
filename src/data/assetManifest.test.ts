import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AVAILABLE_ASSETS } from "./assetManifest";

describe("assetManifest", () => {
  it("setiap aset terdaftar benar-benar ada di folder public/", () => {
    const missing = [...AVAILABLE_ASSETS].filter((path) => !existsSync(join(process.cwd(), "public", path)));
    expect(missing).toEqual([]);
    expect(AVAILABLE_ASSETS.size).toBe(64);
  });
});
