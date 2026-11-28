import { useParams } from 'react-router-dom';
import ScoreDisplay from '../components/ScoreDisplay';
import { useJornada } from '../hooks/useJornadas';
import { getJornadaWinner } from '../hooks/useLocalTeams';
import { useViewerPresence } from '../hooks/useViewerPresence';

export default function Live() {
  const { id } = useParams();
  const { jornada } = useJornada(id);
  const jornadaIsOpen = Boolean(jornada) && jornada.status !== 'finished' && !getJornadaWinner(jornada.courts || []);
  const { viewerCount } = useViewerPresence(id, jornadaIsOpen);

  if (jornada === undefined) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 font-sans text-on-surface">
        <span className="material-symbols-outlined text-5xl text-primary animate-pulse">sports_tennis</span>
        <p className="text-on-surface-variant text-sm">Cargando...</p>
      </div>
    );
  }

  if (!jornada) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 font-sans text-on-surface">
        <span className="material-symbols-outlined text-5xl text-on-surface-variant">sports_tennis</span>
        <p className="text-on-surface-variant text-sm">Jornada no encontrada</p>
      </div>
    );
  }

  const { myTeam, visitingTeam, date, courts } = jornada;
  const mySetsWon   = (c) => c.matchState?.setsWon?.[0] ?? 0;
  const theirSetsWon = (c) => c.matchState?.setsWon?.[1] ?? 0;
  const myWins     = courts.filter(c => c.winner === 'mine' || (!c.winner && c.matchState?.isMatchOver && mySetsWon(c) > theirSetsWon(c))).length;
  const theirWins  = courts.filter(c => c.winner === 'theirs' || (!c.winner && c.matchState?.isMatchOver && mySetsWon(c) < theirSetsWon(c))).length;
  const totalCourts = courts.length;
  const needed     = Math.ceil(totalCourts / 2);
  const jornadaWinner = getJornadaWinner(courts);
  const isLive     = !jornadaWinner;

  return (
    <div className="min-h-screen bg-background pb-12 font-sans text-on-surface">

      {/* Top bar */}
      <div className="px-5 pt-5 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>sports_tennis</span>
          <span className="lexend text-sm font-black text-white tracking-tight">Tennis Score JDM</span>
        </div>
        <div className="flex items-center gap-2">
          {isLive ? (
            <div className="flex items-center gap-1.5 bg-error/15 border border-error/30 rounded-full px-3 py-1">
              <span className="w-2 h-2 rounded-full bg-error animate-pulse" />
              <span className="lexend text-[10px] font-black uppercase tracking-widest text-error">En Vivo</span>
            </div>
          ) : (
            <span className="lexend text-[10px] font-bold uppercase tracking-widest text-on-surface-variant px-3 py-1 bg-white/5 rounded-full">
              Finalizado
            </span>
          )}
          {viewerCount > 0 && (
            <span className="flex items-center gap-1 lexend text-[10px] font-bold text-on-surface-variant bg-white/5 border border-white/10 rounded-full px-2.5 py-1">
              <span className="material-symbols-outlined text-xs leading-none">visibility</span>
              {viewerCount} viendo
            </span>
          )}
        </div>
      </div>

      <main className="px-5 flex flex-col gap-4">

        {/* Teams + date */}
        <div className="text-center">
          <h2 className="lexend text-base font-black text-white leading-tight">
            {myTeam.name} <span className="text-on-surface-variant font-normal opacity-50 text-sm">vs</span> {visitingTeam}
          </h2>
          {date && <p className="text-on-surface-variant text-xs mt-0.5 opacity-60">{date}</p>}
        </div>

        {/* Global score card */}
        <div className="bg-surface-container-high rounded-[2rem] p-5 border border-white/5 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          <p className="lexend text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-3 text-center">
            Marcador de Jornada
          </p>
          <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2">
            <div className="flex flex-col items-center gap-1 min-w-0">
              <span className="lexend text-5xl font-black text-team leading-none">{myWins}</span>
              <span className="lexend text-[11px] sm:text-xs font-bold text-on-surface break-words leading-tight text-center mt-1">{myTeam.name}</span>
            </div>
            <div className="flex flex-col items-center gap-1 pt-2 px-1">
              <span className="lexend text-2xl font-black text-on-surface-variant leading-none">—</span>
              <span className="text-[10px] text-on-surface-variant uppercase tracking-widest">de {needed}</span>
            </div>
            <div className="flex flex-col items-center gap-1 min-w-0">
              <span className="lexend text-5xl font-black text-secondary leading-none">{theirWins}</span>
              <span className="lexend text-[11px] sm:text-xs font-bold text-on-surface break-words leading-tight text-center mt-1">{visitingTeam}</span>
            </div>
          </div>
          {/* Progress bar */}
          <div className="mt-4 flex gap-1">
            {courts.map(c => (
              <div
                key={c.id}
                className={`flex-1 h-1.5 rounded-full transition-colors ${
                  c.winner === 'mine'
                    ? 'bg-team'
                    : c.winner === 'theirs'
                      ? 'bg-secondary'
                      : c.matchState
                        ? 'bg-secondary/30'
                        : 'bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Winner banner */}
        {jornadaWinner && (
          <div className={`rounded-2xl p-4 text-center ${jornadaWinner === 'mine' ? 'bg-primary/15 border border-primary/30' : 'bg-error/15 border border-error/30'}`}>
            <span
              className="material-symbols-outlined text-3xl mb-1"
              style={{ fontVariationSettings: "'FILL' 1", color: jornadaWinner === 'mine' ? '#3fff8b' : '#ff5449' }}
            >
              {jornadaWinner === 'mine' ? 'emoji_events' : 'sentiment_dissatisfied'}
            </span>
            <p className="lexend font-black text-lg text-white">
              {jornadaWinner === 'mine' ? `¡${myTeam.name} gana la jornada!` : `${visitingTeam} gana la jornada`}
            </p>
            <p className="text-on-surface-variant text-xs mt-1">{myWins} – {theirWins}</p>
          </div>
        )}

        {/* Court list — read-only */}
        <div className="flex flex-col gap-3">
          {courts.map(court => (
            <LiveCourtRow
              key={court.id}
              court={court}
              myTeamName={myTeam.name}
              visitingTeam={visitingTeam}
            />
          ))}
        </div>

        {/* Footer */}
        <p className="text-center text-on-surface-variant/30 text-[10px] mt-2">
          Actualización en tiempo real · Tennis Score JDM
        </p>
      </main>
    </div>
  );
}

function LiveCourtRow({ court, myTeamName, visitingTeam }) {
  const isDoubles = court.type === 'doubles';
  const matchIsOver = !!court.matchState?.isMatchOver;
  const mySetsWon   = court.matchState?.setsWon?.[0] ?? 0;
  const theirSetsWon = court.matchState?.setsWon?.[1] ?? 0;
  const won    = court.winner === 'mine' || (!court.winner && matchIsOver && mySetsWon > theirSetsWon);
  const lost   = court.winner === 'theirs' || (!court.winner && matchIsOver && mySetsWon < theirSetsWon);
  const inProgress = !won && !lost && !!court.matchState && !matchIsOver;
  const pending    = !court.winner && !court.matchState;

  const players = court.myPlayers.filter(Boolean);


  return (
    <div className={`w-full bg-surface-container-high rounded-2xl p-4 sm:p-5 border transition-colors flex flex-col gap-3 ${
      won  ? 'border-primary/30 bg-primary/5'
           : lost ? 'border-error/20 bg-error/5'
           : 'border-white/5'
    }`}>
      {/* Row 1: Title + D/S badge (left) + Status pill (right) */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="lexend font-bold text-sm text-on-surface truncate">{court.label}</span>
          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${
            isDoubles ? 'bg-team/10 text-team/70' : 'bg-secondary/10 text-secondary/70'
          }`}>
            {isDoubles ? 'D' : 'S'}
          </span>
        </div>

        <div className="shrink-0">
          {won && (
            <span className="text-[11px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full bg-primary/10 text-primary">
              GANADO
            </span>
          )}
          {lost && (
            <span className="text-[11px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full bg-error/10 text-error">
              PERDIDO
            </span>
          )}
          {inProgress && (
            <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full bg-secondary/15 text-secondary">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
              EN CURSO
            </span>
          )}
          {pending && (
            <span className="text-[11px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full bg-surface-container-low text-on-surface-variant/60">
              Pendiente
            </span>
          )}
        </div>
      </div>

      {/* Row 2: Player names vs visiting team */}
      <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 leading-snug">
        {players.length > 0 ? (
          <span className="player-name text-sm font-bold text-white">
            {players.join(' / ')}
          </span>
        ) : (
          <span className="player-name text-sm text-on-surface-variant/60">—</span>
        )}
        {visitingTeam && (
          <>
            <span className="text-[11px] font-medium text-on-surface-variant/60">vs</span>
            <span className="lexend text-xs font-semibold text-secondary/90">{visitingTeam}</span>
          </>
        )}
      </div>

      {/* Row 3: Score expanded — full width */}
      {court.matchState && (
        <div className="bg-primary/5 rounded-xl p-1.5 border border-primary/10 w-full">
          <ScoreDisplay matchState={court.matchState} status={won ? 'won' : lost ? 'lost' : 'inProgress'} />
        </div>
      )}
    </div>
  );
}
