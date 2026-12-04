/** Two smiling children facing us, ready to share the chapati. */
export function JoiningFriends() {
  return (
    <div className="flex justify-center gap-6" role="img" aria-label="Two smiling friends joining us to share the chapati">
      {["coral", "leaf"].map((colour, index) => (
        <svg key={colour} viewBox="0 0 100 120" className="h-24 w-20 animate-pop-in sm:h-28" aria-hidden="true">
          <path d="M14 116V94Q16 67 50 67Q84 67 86 94V116" fill={`var(--${colour})`} stroke="var(--ink)" strokeWidth="2" />
          <path d="M40 62V76Q50 82 60 76V62" fill={`var(--skin-${index === 0 ? 4 : 5})`} />
          <circle cx="50" cy="42" r="29" fill={`var(--skin-${index === 0 ? 4 : 5})`} stroke="var(--ink)" strokeWidth="1.5" />
          <path d="M21 40Q14 8 49 8Q86 7 79 41Q68 24 50 24Q32 24 21 40" fill="var(--hair-black)" />
          {index === 0 ? (
            <g fill="var(--hair-black)"><circle cx="19" cy="22" r="15" /><circle cx="81" cy="22" r="15" /></g>
          ) : (
            <g fill="var(--hair-black)"><circle cx="24" cy="17" r="9" /><circle cx="39" cy="10" r="9" /><circle cx="56" cy="9" r="9" /><circle cx="73" cy="17" r="9" /></g>
          )}
          <g fill="var(--ink)"><ellipse cx="39" cy="43" rx="2.5" ry="3.5" /><ellipse cx="61" cy="43" rx="2.5" ry="3.5" /></g>
          <g fill="var(--cheek)" opacity="0.55"><circle cx="32" cy="52" r="4" /><circle cx="68" cy="52" r="4" /></g>
          <path d="M40 54Q50 64 60 54" fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M28 95V117M72 95V117" stroke="var(--ink)" strokeWidth="2" opacity="0.3" />
        </svg>
      ))}
    </div>
  );
}
