import assert from "node:assert/strict";
import test from "node:test";
import {
  getMapelUsageDescription,
  getMapelUsageTotal,
  normalizeMapelName,
  MAX_MAPEL_NAME_LENGTH,
} from "../lib/mapel";

test("normalizeMapelName trims valid names and rejects invalid input", () => {
  assert.equal(normalizeMapelName("  Bahasa Indonesia  "), "Bahasa Indonesia");
  assert.equal(normalizeMapelName("  "), null);
  assert.equal(normalizeMapelName(null), null);
  assert.equal(normalizeMapelName("x".repeat(MAX_MAPEL_NAME_LENGTH + 1)), null);
});

test("Mapel usage includes teacher-class, assessment, and task relations", () => {
  const usage = { kelasGuruMapel: 2, asesmen: 3, tugas: 1 };
  assert.equal(getMapelUsageTotal(usage), 6);
  assert.equal(
    getMapelUsageDescription(usage),
    "2 penugasan guru-kelas, 3 asesmen, 1 tugas",
  );
  assert.equal(getMapelUsageTotal({ kelasGuruMapel: 0, asesmen: 0, tugas: 0 }), 0);
});
