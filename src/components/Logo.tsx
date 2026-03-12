const Logo = ({ size = 40 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="18" y="14" width="64" height="76" rx="10" fill="hsl(22, 100%, 50%)" />
    <rect x="36" y="8" width="28" height="16" rx="8" fill="hsl(22, 80%, 35%)" />
    <rect x="40" y="10" width="20" height="12" rx="6" fill="hsl(22, 100%, 63%)" />
    <line x1="30" y1="40" x2="70" y2="40" stroke="white" strokeWidth="4.5" strokeLinecap="round" />
    <line x1="30" y1="54" x2="70" y2="54" stroke="white" strokeWidth="4.5" strokeLinecap="round" />
    <line x1="30" y1="68" x2="52" y2="68" stroke="white" strokeWidth="4.5" strokeLinecap="round" />
    <circle cx="70" cy="72" r="14" fill="hsl(40, 11%, 5%)" />
    <text x="64" y="78" fontFamily="Syne" fontWeight="900" fontSize="18" fill="white">?</text>
  </svg>
);

export default Logo;
