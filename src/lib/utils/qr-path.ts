import { QRCodeDecoderErrorCorrectionLevel, QRCodeEncoder } from "@zxing/library";

/** Código QR como trazo SVG, con un módulo por unidad y sin el margen blanco que lo rodea. */
export function qrPath(text: string) {
  const matrix = QRCodeEncoder.encode(text, QRCodeDecoderErrorCorrectionLevel.M).getMatrix();
  const size = matrix.getWidth();
  let path = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (matrix.get(x, y) !== 1) continue;
      // Une los módulos seguidos de una fila: evita líneas blancas al imprimir.
      const start = x;
      while (x + 1 < size && matrix.get(x + 1, y) === 1) x++;
      path += `M${start} ${y}H${x + 1}V${y + 1}H${start}Z`;
    }
  }
  return { size, path };
}
