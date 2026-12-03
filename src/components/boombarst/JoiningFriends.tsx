/** Two children seen from behind, facing the chapati they are about to share. */
export function JoiningFriends() {
  return (
    <div className="flex justify-center gap-6" role="img" aria-label="Two friends joining us to share the chapati">
      {["coral", "leaf"].map((colour, index) => (
        <svg key={colour} viewBox="0 0 100 120" className="h-24 w-20 animate-pop-in sm:h-28" aria-hidden="true">
          <path d="M14 116V94Q16 67 50 67Q84 67 86 94V116" fill={`var(--${colour})`} stroke="var(--ink)" strokeWidth="2" />
          <path d="M40 64V78Q50 84 60 78V64" fill={`var(--skin-${index === 0 ? 4 : 5})`} />
          <circle cx="50" cy="42" r="29" fill={`var(--skin-${index === 0 ? 4 : 5})`} />
          <path d="M21 45Q11 9 49 8Q88 7 79 48Q72 64 50 66Q28 62 21 45" fill="var(--hair-black)" />
          {index === 0 && <g fill="var(--hair-black)"><circle cx="19" cy="24" r="15" /><circle cx="81" cy="24" r="15" /></g>}
          <path d="M28 95V117M72 95V117" stroke="var(--ink)" strokeWidth="2" opacity="0.3" />
        </svg>
      ))}
    </div>
  );
}