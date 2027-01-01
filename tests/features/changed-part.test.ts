import { expect, it } from "vitest";
import { changedPart } from "@/features/lesson/changed-part";

it.each([
  ["kategori = 'Makanan'", "kategori = 'makanan'", "'Makanan'", "'makanan'"],
  ["harga BETWEEN 20000 AND 15000", "harga BETWEEN 15000 AND 20000", "20000 AND 15000", "15000 AND 20000"],
  ["SELECT nama harga", "SELECT nama, harga", "nama", "nama,"],
  ["nama = '%Kopi%'", "nama LIKE '%Kopi%'", "=", "LIKE"],
  ["kota = NULL", "kota IS NULL", "=", "IS"],
])("yang beda antara %s dan %s", (wrong, right, inWrong, inRight) => {
  expect(wrong.slice(...changedPart(wrong, right))).toBe(inWrong);
  expect(right.slice(...changedPart(right, wrong))).toBe(inRight);
});
