import { expect, test } from "vitest";
import { prepareToOpen, sealLetter } from "@/lib/crypto";
import { LIMITS, parseSealedLetter, type Letter } from "@/lib/letter";
import { suggestPasscode } from "@/lib/passcode";

const letter: Letter = {
  to: "Ada",
  from: "Tobi 🎄",
  avatar: "penguin",
  message: "Merry Christmas!\nẸ kú ọdún Kérésìmesì",
};

test("a letter opens with its passcode, whatever the capitals", async () => {
  const sealed = await sealLetter(letter, "holly-sleigh-42");
  const { proof, decrypt } = await prepareToOpen(" Holly-Sleigh-42 ", sealed.salt);
  expect(proof).toBe(sealed.proof);
  expect(await decrypt(sealed)).toEqual(letter);
});

test("a wrong passcode gives another proof and can't decrypt", async () => {
  const sealed = await sealLetter(letter, "holly-sleigh-42");
  const { proof, decrypt } = await prepareToOpen("holly-sleigh-43", sealed.salt);
  expect(proof).not.toBe(sealed.proof);
  await expect(decrypt(sealed)).rejects.toThrow();
});

test("nothing readable is sent, and the biggest letter fits", async () => {
  const sealed = await sealLetter(letter, "holly-sleigh-42");
  expect(JSON.stringify(sealed)).not.toMatch(/Ada|Tobi|Merry|holly/);
  expect(parseSealedLetter(sealed)).toEqual(sealed);

  const longest = await sealLetter(
    { to: "ọ".repeat(LIMITS.name), from: "ọ".repeat(LIMITS.name), avatar: "gingerbread", message: "\u4e00".repeat(LIMITS.message) },
    "holly-sleigh-42",
  );
  expect(parseSealedLetter(longest)).toEqual(longest);
});

test("malformed letters are rejected", async () => {
  const sealed = await sealLetter(letter, "holly-sleigh-42");
  expect(parseSealedLetter(null)).toBeNull();
  expect(parseSealedLetter({ ...sealed, salt: "short" })).toBeNull();
  expect(parseSealedLetter({ ...sealed, ciphertext: "a".repeat(LIMITS.ciphertext + 1) })).toBeNull();
  expect(parseSealedLetter({ ...sealed, proof: `${sealed.proof.slice(1)}.` })).toBeNull();
});

test("suggested passcodes are long enough", () => {
  for (let i = 0; i < 200; i++) {
    const passcode = suggestPasscode();
    expect(passcode).toMatch(/^[a-z]+-[a-z]+-[1-9]\d$/);
    expect(passcode.length).toBeGreaterThanOrEqual(LIMITS.passcodeMin);
  }
});
