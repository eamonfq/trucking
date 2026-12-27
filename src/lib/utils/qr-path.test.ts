// @vitest-environment node
import { expect, it } from "vitest";
import sharp from "sharp";
import { BinaryBitmap, HybridBinarizer, QRCodeReader, RGBLuminanceSource } from "@zxing/library";
import { qrPath } from "./qr-path";

it("dibuja un QR que se lee y devuelve la dirección completa", async () => {
  const url = "https://ejemplo.test/rastrear/BX-260123";
  const { size, path } = qrPath(url);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${(size + 8) * 8}" height="${(size + 8) * 8}" viewBox="-4 -4 ${size + 8} ${size + 8}"><rect x="-4" y="-4" width="100%" height="100%" fill="#fff"/><path d="${path}"/></svg>`;
  const { data, info } = await sharp(Buffer.from(svg)).greyscale().raw().toBuffer({ resolveWithObject: true });
  const bitmap = new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(new Uint8ClampedArray(data), info.width, info.height)));
  expect(new QRCodeReader().decode(bitmap).getText()).toBe(url);
});
