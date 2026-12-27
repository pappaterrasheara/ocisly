const heart =
  'M12 20s-7-4.4-9-9.1C1.7 7.6 4 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 3.3 0 5.6 3.1 4.3 6.4C19 15.6 12 20 12 20Z';

export function LogoMark({ height = 20 }: { height?: number }) {
  return (
    <svg className="logo__mark" height={height} width={height * 2} viewBox="46 160 420 210" aria-hidden="true">
      <g transform="rotate(-18 256 256)">
        <ellipse cx="256" cy="272" rx="206" ry="62" fill="none" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="14" />
        <path d={heart} transform="translate(256 252) scale(7) translate(-12 -12.2)" fill="#F4A7B9" />
        <path d="M50 272 A206 62 0 0 0 462 272" fill="none" stroke="#F5F5F7" strokeWidth="18" strokeLinecap="round" />
      </g>
    </svg>
  );
}
