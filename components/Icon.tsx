type Shape = { d: string; box: string; solid?: boolean };

const SHAPES = {
  arrowRight: { d: 'M3 8h10M9 4l4 4-4 4', box: '0 0 16 16' },
  arrowUpRight: { d: 'M4 12 12 4M5.5 4H12v6.5', box: '0 0 16 16' },
  check: { d: 'm3 8.5 3.2 3L13 4.5', box: '0 0 16 16' },
  chevronDown: { d: 'm2 3.5 3 3 3-3', box: '0 0 10 10' },
  chevronLeft: { d: 'M10 3 5 8l5 5', box: '0 0 16 16' },
  chevronRight: { d: 'm6 3 5 5-5 5', box: '0 0 16 16' },
  close: { d: 'M3 3l14 14M17 3 3 17', box: '0 0 20 20' },
  linkedin: { d: 'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.55h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-4.95c0-1.18-.02-2.7-1.65-2.7-1.65 0-1.9 1.29-1.9 2.62V21h-4V9.75Z', box: '0 0 24 24', solid: true },
  mail: { d: 'M3 5h18v14H3V5Zm2 2v.3l7 4.7 7-4.7V7H5Zm14 2.7-7 4.7-7-4.7V17h14V9.7Z', box: '0 0 24 24', solid: true },
  menu: { d: 'M0 3h28M8 11h20', box: '0 0 28 14' },
  youtube: { d: 'M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.75 15.02V8.98L15.5 12l-5.75 3.02Z', box: '0 0 24 24', solid: true },
} satisfies Record<string, Shape>;

export type IconName = keyof typeof SHAPES;

export default function Icon({ name, size, stroke = 1.6 }: { name: IconName; size?: number; stroke?: number }) {
  const shape: Shape = SHAPES[name];
  const [, , w, h] = shape.box.split(' ').map(Number);
  return (
    <svg
      viewBox={shape.box}
      width={size}
      height={size && (size * h) / w}
      fill={shape.solid ? 'currentColor' : 'none'}
      stroke={shape.solid ? undefined : 'currentColor'}
      strokeWidth={shape.solid ? undefined : stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={shape.d} />
    </svg>
  );
}
