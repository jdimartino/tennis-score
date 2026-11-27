import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Header, BottomNav } from '../components/Layout';
import ScoreDisplay from '../components/ScoreDisplay';
import { getJornadaWinner } from '../hooks/useLocalTeams';
import { useJornada } from '../hooks/useJornadas';

export default function Jornada() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { jornada, updateCourt, finishJornada } = useJornada(id);
  const [copied, setCopied] = useState(false);
  const [editingCourt, setEditingCourt] = useState(null);
  const [editPlayers, setEditPlayers] = useState([]);
  const [savingPlayers, setSavingPlayers] = useState(false);

  // Loading state while Firestore responds
  if (jornada === undefined) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 font-sans text-on-surface">
        <span className="material-symbols-outlined text-5xl text-primary animate-pulse">sports_tennis</span>
        <p className="text-on-surface-variant text-sm">Cargando jornada...</p>
      </div>
    );
  }

  if (!jornada) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 font-sans text-on-surface">
        <span className="material-symbols-outlined text-5xl text-on-surface-variant">sports_tennis</span>
        <p className="text-on-surface-variant text-sm">No hay jornada activa</p>
        <button
          onClick={() => navigate('/')}
          className="bg-primary text-on-primary-container lexend font-bold py-3 px-6 rounded-xl"
        >
          Nueva Jornada
        </button>
      </div>
    );
  }

  const { myTeam, visitingTeam, date, courts } = jornada;
  const mySetsWon   = (c) => c.matchState?.setsWon?.[0] ?? 0;
  const theirSetsWon = (c) => c.matchState?.setsWon?.[1] ?? 0;
  const myWins    = courts.filter(c => c.winner === 'mine' || (!c.winner && c.matchState?.isMatchOver && mySetsWon(c) > theirSetsWon(c))).length;
  const theirWins = courts.filter(c => c.winner === 'theirs' || (!c.winner && c.matchState?.isMatchOver && mySetsWon(c) < theirSetsWon(c))).length;
  const jornadaWinner = getJornadaWinner(courts);
  const totalCourts = courts.length;
  const needed = Math.ceil(totalCourts / 2);

  const handleShare = async () => {
    const text = buildShareText(jornada);
    if (navigator.share) {
      try { await navigator.share({ text }); } catch (_) { /* usuario canceló */ }
    } else {
      await navigator.clipboard.writeText(text);
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShareLive = async () => {
    const liveUrl = `${window.location.origin}/live/${jornada.id}`;
    const title = `${myTeam.name} vs ${visitingTeam}`;
    const text = '🎾 Sigue el marcador en vivo:';
    if (navigator.share) {
      try { await navigator.share({ title, text, url: liveUrl }); } catch (_) { /* usuario canceló */ }
    } else {
      await navigator.clipboard.writeText(liveUrl);
      window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + liveUrl)}`, '_blank');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCourtTap = (court) => {
    // Always allow entering a court to view or edit the result
    navigate('/marcador', {
      state: { court, jornada, returnTo: `/jornada/${id}` }
    });
  };

  const handleOpenEditPlayers = (court) => {
    const slots = court.type === 'doubles' ? 2 : 1;
    const current = Array.from({ length: slots }, (_, i) => court.myPlayers?.[i] || '');
    setEditPlayers(current);
    setEditingCourt(court);
  };

  const handleSavePlayers = async (e) => {
    e.preventDefault();
    if (!editingCourt || savingPlayers) return;
    setSavingPlayers(true);
    try {
      await updateCourt(
        editingCourt.id,
        { myPlayers: editPlayers.map(n => n.trim()) }
      );
      setEditingCourt(null);
    } finally {
      setSavingPlayers(false);
    }
  };

  const handleNewJornada = async () => {
    await finishJornada();
    navigate('/nueva-jornada');
  };

  return (
    <div className="min-h-screen bg-background pb-32 font-sans text-on-surface">
      <Header />

      <main className="px-6 flex flex-col gap-4 -mt-2">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="lexend text-[10px] font-bold uppercase tracking-widest text-primary mb-0.5">
              Reporte de la Jornada
            </p>
            <h2 className="lexend text-base font-black text-white leading-tight">Jornada</h2>
            <p className="text-on-surface-variant text-[11px] mt-0.5">
              {myTeam.name} <span className="opacity-50">vs</span> {visitingTeam}
              {date && <span className="ml-2 opacity-50">· {date}</span>}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleShareLive}
              className="relative text-on-surface-variant hover:text-primary p-2 rounded-full bg-surface-container-high transition-colors"
              title="Compartir enlace en vivo"
            >
              <span className="material-symbols-outlined">link</span>
            </button>
            <button
              onClick={handleShare}
              className="relative text-on-surface-variant hover:text-white p-2 rounded-full bg-surface-container-high transition-colors"
              title="Compartir resumen"
            >
              <span className="material-symbols-outlined">share</span>
              {copied && (
                <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-primary text-background text-[10px] font-bold px-2 py-1 rounded-lg whitespace-nowrap">
                  ¡Copiado!
                </span>
              )}
            </button>
            <button
              onClick={() => navigate('/')}
              className="text-on-surface-variant hover:text-white p-2 rounded-full bg-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
          </div>
        </div>

        {/* Global Score Card */}
        <div className="bg-forest-texture rounded-[2rem] p-5 border border-white/5 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />
          <p className="lexend text-[10px] font-bold uppercase tracking-widest text-on-primary-container/80 mb-3 text-center">
            Marcador de Jornada
          </p>
          <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2">
            {/* My team */}
            <div className="flex flex-col items-center gap-1 min-w-0">
              <span className="lexend text-5xl font-black text-team leading-none">{myWins}</span>
              <span className="lexend text-[11px] sm:text-xs font-bold text-on-surface break-words leading-tight text-center mt-1">{myTeam.name}</span>
            </div>
            {/* Divider */}
            <div className="flex flex-col items-center gap-1 pt-2 px-1">
              <span className="lexend text-2xl font-black text-on-primary-container/50 leading-none">—</span>
              <span className="text-[10px] text-on-primary-container/60 uppercase tracking-widest">de {needed}</span>
            </div>
            {/* Visiting */}
            <div className="flex flex-col items-center gap-1 min-w-0">
              <span className="lexend text-5xl font-black text-secondary leading-none">{theirWins}</span>
              <span className="lexend text-[11px] sm:text-xs font-bold text-on-surface break-words leading-tight text-center mt-1">{visitingTeam}</span>
            </div>
          </div>
          {/* Progress */}
          <div className="mt-4 flex gap-1">
            {courts.map(c => (
              <div
                key={c.id}
                className={`flex-1 h-1.5 rounded-full transition-colors ${
                  c.winner === 'mine'
                    ? 'bg-primary'
                    : c.winner === 'theirs'
                      ? 'bg-secondary'
                      : 'bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Jornada Winner Banner */}
        {jornadaWinner && (
          <div className={`rounded-2xl p-4 text-center ${jornadaWinner === 'mine' ? 'bg-primary/15 border border-primary/30' : 'bg-error/15 border border-error/30'}`}>
            <span className="material-symbols-outlined text-3xl mb-1" style={{ fontVariationSettings: "'FILL' 1", color: jornadaWinner === 'mine' ? '#3fff8b' : '#ff5449' }}>
              {jornadaWinner === 'mine' ? 'emoji_events' : 'sentiment_dissatisfied'}
            </span>
            <p className="lexend font-black text-lg text-white">
              {jornadaWinner === 'mine' ? `¡${myTeam.name} gana la jornada!` : `${visitingTeam} gana la jornada`}
            </p>
            <p className="text-on-surface-variant text-xs mt-1">{myWins} – {theirWins}</p>
            <div className="flex gap-2 justify-center mt-3">
              <button
                onClick={handleShare}
                className="bg-primary/20 text-primary lexend font-bold py-2 px-4 rounded-xl text-sm flex items-center gap-1.5 active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-base">share</span>
                Compartir
              </button>
              <button
                onClick={handleNewJornada}
                className="bg-surface-container-low text-on-surface lexend font-bold py-2 px-4 rounded-xl text-sm hover:bg-surface-container-high transition-colors"
              >
                Nueva Jornada
              </button>
            </div>
          </div>
        )}

        {/* Court List */}
        <div className="flex flex-col gap-3">
          {courts.map((court) => (
            <CourtRow
              key={court.id}
              court={court}
              myTeamName={myTeam.name}
              visitingTeam={visitingTeam}
              onTap={() => handleCourtTap(court)}
              onEditPlayers={() => handleOpenEditPlayers(court)}
            />
          ))}
        </div>
      </main>

      {editingCourt && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <form
            onSubmit={handleSavePlayers}
            className="w-full max-w-md bg-surface-container-high border border-white/10 rounded-3xl p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="lexend text-[10px] font-bold uppercase tracking-widest text-primary">
                  Editar jugadores
                </p>
                <h3 className="lexend text-lg font-black text-white">{editingCourt.label}</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingCourt(null)}
                className="p-2 rounded-full bg-white/5 text-on-surface-variant hover:text-white"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {editPlayers.map((playerName, idx) => (
                <div key={idx}>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                    Jugador {idx + 1}
                  </label>
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditPlayers(prev => prev.map((p, i) => (i === idx ? val : p)));
                    }}
                    placeholder={`Nombre del jugador ${idx + 1}`}
                    className="w-full bg-surface-container-low border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-on-surface-variant/40 focus:outline-none focus:border-primary"
                    autoFocus={idx === 0}
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditingCourt(null)}
                className="flex-1 py-2.5 rounded-xl bg-surface-container-low text-on-surface-variant lexend font-bold text-sm"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingPlayers}
                className="flex-1 py-2.5 rounded-xl bg-primary text-background lexend font-bold text-sm disabled:opacity-60"
              >
                {savingPlayers ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      )}

      <BottomNav />
    </div>
  );
}

function buildShareText(jornada) {
  const { myTeam, visitingTeam, date, courts } = jornada;
  const myWins    = courts.filter(c => c.winner === 'mine').length;
  const theirWins = courts.filter(c => c.winner === 'theirs').length;
  const needed    = Math.ceil(courts.length / 2);
  const jornadaWinner = myWins >= needed ? 'mine' : theirWins >= needed ? 'theirs' : null;

  const lines = [
    `🎾 *${myTeam.name} vs ${visitingTeam}*`,
    date ? `📅 ${date}` : '',
    '',
    ...courts.map(c => {
      const matchIsOver = !!c.matchState?.isMatchOver;
      const mySetsWon   = c.matchState?.setsWon?.[0] ?? 0;
      const theirSetsWon = c.matchState?.setsWon?.[1] ?? 0;
      const won = c.winner === 'mine' || (!c.winner && matchIsOver && mySetsWon > theirSetsWon);
      const lost = c.winner === 'theirs' || (!c.winner && matchIsOver && mySetsWon < theirSetsWon);
      const icon   = won ? '✅' : lost ? '❌' : '⏳';
      const player = c.myPlayers.filter(Boolean).join(' / ') || '—';
      const score  = buildScoreString(c.matchState);
      return `${c.label} · ${player}   ${icon}${score ? '  ' + score : ''}`;
    }),
    '',
    '─────────────────',
  ];

  if (jornadaWinner) {
    const winner = jornadaWinner === 'mine' ? myTeam.name : visitingTeam;
    lines.push(`🏆 *${winner} gana  ${myWins} – ${theirWins}*`);
  } else {
    lines.push(`Marcador: ${myTeam.name} ${myWins} – ${theirWins} ${visitingTeam}`);
  }

  return lines.filter(l => l !== null).join('\n');
}

function CourtRow({ court, visitingTeam, onTap, onEditPlayers }) {
  const isDoubles = court.type === 'doubles';
  const matchIsOver = !!court.matchState?.isMatchOver;
  const mySetsWon   = court.matchState?.setsWon?.[0] ?? 0;
  const theirSetsWon = court.matchState?.setsWon?.[1] ?? 0;
  const won    = court.winner === 'mine' || (!court.winner && matchIsOver && mySetsWon > theirSetsWon);
  const lost   = court.winner === 'theirs' || (!court.winner && matchIsOver && mySetsWon < theirSetsWon);
  const inProgress = !won && !lost && !!court.matchState && !matchIsOver;
  const pending   = !court.winner && !court.matchState;
  const hasResult = won || lost;

  const players = court.myPlayers.filter(Boolean);


  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onTap}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onTap();
        }
      }}
      className={`w-full text-left bg-surface-container-high rounded-2xl p-4 sm:p-5 border transition-all active:scale-[0.98] hover:border-white/15 flex flex-col gap-3 cursor-pointer ${
        won
          ? 'border-primary/30 bg-primary/5'
          : lost
            ? 'border-error/20 bg-error/5'
            : 'border-white/5'
      }`}
    >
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

      {/* Row 4: Bottom action bar */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEditPlayers();
          }}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-semibold text-primary transition-colors"
        >
          <span className="material-symbols-outlined text-sm leading-none">edit</span>
          <span>Editar jugadores</span>
        </button>

        {hasResult || inProgress ? (
          <span className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ${
            won
              ? 'bg-primary/10 text-primary'
              : lost
                ? 'bg-error/10 text-error'
                : 'bg-secondary/10 text-secondary'
          }`}>
            <span className="material-symbols-outlined text-sm leading-none">edit</span>
            <span>Editar score</span>
          </span>
        ) : (
          <span className="flex items-center gap-0.5 px-2 py-1.5 text-[11px] font-semibold text-on-surface-variant">
            <span>Iniciar score</span>
            <span className="material-symbols-outlined text-base leading-none">chevron_right</span>
          </span>
        )}
      </div>
    </div>
  );
}
