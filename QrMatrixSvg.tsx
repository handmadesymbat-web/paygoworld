import { useMemo } from 'react';

export function QrMatrixSvg({
  seed,
  sizeClass = 'w-48 h-48',
  accentColor = '#1D4ED8',
  label = 'PAYGO QR',
}: {
  seed: string;
  sizeClass?: string;
  accentColor?: string;
  label?: string;
}) {
  const size = 25;

  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || center;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      grid[6][i] = i % 2 === 0;
      grid[i][6] = i % 2 === 0;
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= size - 8;
        const inBottomLeft = r >= size - 8 && c < 8;
        const inCenterBadge = r >= 10 && r <= 14 && c >= 10 && c <= 14;
        if (inTopLeft || inTopRight || inBottomLeft || inCenterBadge) continue;
        if (r === 6 || c === 6) continue;
        const bitHash = (hash ^ (r * 73856093) ^ (c * 19349663) ^ (r * c * 83492791)) >>> 0;
        grid[r][c] = bitHash % 3 === 0 || (r + c + bitHash) % 5 === 0;
      }
    }

    return grid;
  }, [seed]);

  return (
    <div className="inline-block relative bg-white p-3.5 rounded-2xl border border-[#E5E7EB] shadow-sm">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className={sizeClass}
        role="img"
        aria-label={label}
      >
        {cells.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c}
                y={r}
                width={0.95}
                height={0.95}
                rx={0.18}
                fill="#0F172A"
              />
            ) : null
          )
        )}
        {/* Brand center emblem */}
        <rect
          x={10}
          y={10}
          width={5}
          height={5}
          rx={1.1}
          fill={accentColor}
        />
        <text
          x={12.5}
          y={13.5}
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="3.1"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          P
        </text>
      </svg>
    </div>
  );
}
