export default function ScoreDisplay({ matchState }) {
  if (!matchState) return null;

  const setBoxes = [];

  // Completed sets
  matchState.completedSets.forEach((s, i) => {
    if (s.superTie) {
      const localWon = s.superTie[0] > s.superTie[1];
      setBoxes.push({
        key: `cs-${i}`,
        label: 'S. Tie',
        left: s.superTie[0],
        right: s.superTie[1],
        leftCls: localWon ? 'text-primary/90' : 'text-error/85',
        rightCls: localWon ? 'text-error/85' : 'text-primary/90',
        isCurrent: false,
      });
    } else {
      const localWon = s.games[0] > s.games[1];
      setBoxes.push({
        key: `cs-${i}`,
        label: `Set ${i + 1}`,
        left: s.games[0],
        right: s.games[1],
        leftCls: localWon ? 'text-primary/90' : 'text-error/85',
        rightCls: localWon ? 'text-error/85' : 'text-primary/90',
        tiebreak: s.tiebreak
          ? {
              left: s.tiebreak[0],
              right: s.tiebreak[1],
              leftCls: s.tiebreak[0] > s.tiebreak[1] ? 'text-primary/80' : 'text-error/80',
              rightCls: s.tiebreak[0] > s.tiebreak[1] ? 'text-error/80' : 'text-primary/80',
            }
          : null,
        isCurrent: false,
      });
    }
  });

  // In progress — current set
  if (!matchState.isMatchOver) {
    const nextIndex = matchState.completedSets.length + 1;

    if (matchState.setsWon?.[0] === 1 && matchState.setsWon?.[1] === 1 && matchState.superTie) {
      setBoxes.push({
        key: 'cur',
        label: 'S. Tie',
        left: matchState.superTie.points[0],
        right: matchState.superTie.points[1],
        leftCls: 'text-team',
        rightCls: 'text-secondary',
        isCurrent: true,
      });
    } else if (matchState.current[0] === 6 && matchState.current[1] === 6 && matchState.tiebreak) {
      setBoxes.push({
        key: 'cur',
        label: `Set ${nextIndex}`,
        left: 6,
        right: 6,
        leftCls: 'text-team',
        rightCls: 'text-secondary',
        tiebreak: {
          left: matchState.tiebreak.points[0],
          right: matchState.tiebreak.points[1],
          leftCls: 'text-team/80',
          rightCls: 'text-secondary/80',
        },
        isCurrent: true,
      });
    } else {
      setBoxes.push({
        key: 'cur',
        label: `Set ${nextIndex}`,
        left: matchState.current[0],
        right: matchState.current[1],
        leftCls: 'text-team',
        rightCls: 'text-secondary',
        isCurrent: true,
      });
    }
  }

  return (
    <div className="w-full flex items-stretch gap-2">
      {setBoxes.map((box) => (
        <div
          key={box.key}
          className={`flex-1 flex flex-col items-center justify-center py-1.5 px-2 rounded-lg border ${
            box.isCurrent
              ? 'bg-team/5 border-team/25'
              : 'bg-white/[0.03] border-white/5'
          }`}
        >
          <span
            className={`lexend text-[10px] font-bold uppercase tracking-widest mb-0.5 ${
              box.isCurrent ? 'text-team' : 'text-on-surface-variant/70'
            }`}
          >
            {box.label}
          </span>
          <div className="lexend text-2xl sm:text-3xl font-black tracking-tight leading-none flex items-baseline justify-center">
            <span className={box.leftCls}>{box.left}</span>
            <span className="text-white/25 mx-1">-</span>
            <span className={box.rightCls}>{box.right}</span>
          </div>
          {box.tiebreak && (
            <span className="lexend text-[10px] font-bold mt-1 text-white/40 leading-none">
              TB <span className={box.tiebreak.leftCls}>{box.tiebreak.left}</span>-<span className={box.tiebreak.rightCls}>{box.tiebreak.right}</span>
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
