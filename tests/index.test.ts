import { expect, test } from "vite-plus/test";
import pinyin from "../pinyin.js";

test("contains common characters with tone-numbered pinyin", () => {
  expect(pinyin["一"]).toEqual(["yi1", "yi2", "yi4"]);
  expect(pinyin["好"]).toContain("hao3");
  expect(pinyin["略"]).toEqual(["lve4"]);
});

test("neutral tone is marked as 5", () => {
  expect(pinyin["的"]).toContain("de5");
});
