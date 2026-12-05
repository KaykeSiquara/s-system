// Prints S-System's colours (Light and Dark, as sRGB hex) and its number scales
// as JSON, for figma-library/build.py.
import { parseColor, rgbToHex } from "@kaykesiquara/contrast-gate";
import { themes, tokens } from "../src/tokens/tokens";

const hex = (value: string) => rgbToHex(parseColor(value));
const px = (value: string) => (value.endsWith("rem") ? parseFloat(value) * 16 : parseFloat(value));
const colors = Object.keys(themes.light).map((name) => [
  name,
  hex(themes.light[name as keyof typeof themes.light]),
  hex(themes.dark[name as keyof typeof themes.dark]),
]);
const numbers = [
  ...Object.entries(tokens.space).map(([k, v]) => [`space/${k}`, px(v)]),
  ...Object.entries(tokens.radius).map(([k, v]) => [`radius/${k}`, px(v)]),
  ...Object.entries(tokens.control).map(([k, v]) => [`control/${k}`, px(v)]),
];
console.log(JSON.stringify({ colors, numbers }));
