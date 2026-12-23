const FIRST =
  "holly frosty merry jolly cosy snowy golden silver velvet ginger maple cocoa cedar pine birch ivory amber ember candle winter starry gentle sugar spiced woolly twinkle berry crimson honey nutmeg silent bright".split(
    " ",
  );
const SECOND =
  "sleigh mitten bauble carol reindeer stocking chimney lantern snowman garland ribbon cookie robin wreath tinsel angel cracker pudding fireside toboggan icicle parcel scarf bell star candle elf penguin fudge hearth kettle snowflake".split(
    " ",
  );

function randomBelow(max: number) {
  const limit = Math.floor(2 ** 32 / max) * max;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer);
  while (buffer[0] >= limit);
  return buffer[0] % max;
}

/** For example: holly-sleigh-42 */
export const suggestPasscode = () =>
  `${FIRST[randomBelow(FIRST.length)]}-${SECOND[randomBelow(SECOND.length)]}-${10 + randomBelow(90)}`;
