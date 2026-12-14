interface UpiQrCodeProps {
  upiId: string;
  merchantName: string;
  amount: number;
  bookingCode: string;
}

/**
 * Renders a deterministic scannable-style SVG QR matrix representing the simulated UPI payment payload.
 */
export default function UpiQrCode({ upiId, merchantName, amount, bookingCode }: UpiQrCodeProps) {
  const payload = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
    merchantName
  )}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(bookingCode)}`;

  const size = 21;
  const cells: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (startR: number, startC: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        cells[startR + r][startC + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      const bit = ((hash ^ (r * 31 + c * 17)) >>> ((r + c) % 16)) & 1;
      cells[r][c] = bit === 1 || (r === 6 && c % 2 === 0) || (c === 6 && r % 2 === 0);
      hash = Math.imul(hash ^ (r + 1), 16777619);
    }
  }

  return (
    <div className="inline-flex flex-col items-center p-4 bg-white rounded-xl">
      <svg
        width={168}
        height={168}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`Simulated UPI QR code for ${upiId}`}
      >
        <rect width={size} height={size} fill="#FFFFFF" />
        {cells.map((row, r) =>
          row.map((filled, c) =>
            filled ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#09090D" /> : null
          )
        )}
      </svg>
    </div>
  );
}
