import { motion } from 'framer-motion';
import { Clapperboard } from 'lucide-react';
import { personalization } from '../config/personalization';
import { useImageSrc } from '../hooks/useImageSrc';
import { formatBirthdayDate } from '../lib/time';

const BARS = [2, 1, 1, 3, 1, 2, 1, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2, 2, 1, 1, 3, 1, 2, 1, 1, 2, 1, 3, 1, 1, 2, 1];

/** Portrait golden premiere ticket with the puzzle photo as its poster. */
export function CinemaTicket({ compact = false }: { compact?: boolean }) {
  const { ticket, person } = personalization;
  const poster = useImageSrc(ticket.poster, null);
  const date = ticket.date ?? formatBirthdayDate(person.lovedOneDateOfBirth, person.birthdayYear);
  const starring = `${person.lovedOneFullName} & ${person.yourName}`;

  const details: [string, string][] = [
    ['Date', date],
    ['Showtime', ticket.showtime],
    ['Screen', ticket.screen],
    ['Row · Seat', `${ticket.row} · ${ticket.seat}`],
    ...(compact
      ? []
      : ([
          ['Genre', ticket.genre],
          ['Duration', ticket.duration],
        ] as [string, string][])),
  ];

  return (
    <motion.div
      className={`relative select-none ${compact ? 'w-[min(70vw,250px)]' : 'w-[min(78vw,290px)]'}`}
      animate={{ y: [0, -6, 0], rotate: [-1, 1, -1] }}
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      role="img"
      aria-label={`${ticket.admit} ticket for ${starring}, ${details.map(([k, v]) => `${k} ${v}`).join(', ')}, number ${ticket.ticketNumber}`}
    >
      <div
        className="relative overflow-hidden rounded-[22px] p-[2px]"
        style={{
          background: 'linear-gradient(120deg, #c99700, #fff2a8, #FFD700, #b8860b, #fff2a8)',
          backgroundSize: '200% 100%',
          animation: 'holo 6s linear infinite',
          boxShadow: '0 0 40px rgba(255,215,0,0.35), 0 20px 50px rgba(0,0,0,0.6)',
        }}
      >
        <div
          className="relative overflow-hidden rounded-[20px] text-left"
          style={{ background: 'linear-gradient(170deg, #2a0d1a 0%, #190B30 55%, #210812 100%)' }}
        >
          {/* Poster */}
          <div className="relative overflow-hidden" style={{ height: compact ? 'min(120px, 15svh)' : 'min(165px, 21svh)' }}>
            {poster ? (
              <img src={poster} alt="" className="h-full w-full object-cover object-[50%_40%]" draggable={false} />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_30%,#5a1a3a,#190B30_70%)]">
                <Clapperboard className="text-gold/60" size={44} />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-[#1d0b26]" />
            <p className="absolute inset-x-0 top-2.5 text-center text-[0.6rem] font-semibold uppercase tracking-[0.35em] text-gold drop-shadow">
              ★ {ticket.badge} ★
            </p>
            {(ticket.movieTitle || ticket.tagline) && (
              <div className="absolute inset-x-0 bottom-1.5 px-4 text-center">
                {ticket.movieTitle && (
                  <p className={`text-gold-gradient font-display leading-none ${compact ? 'text-3xl' : 'text-4xl'}`}>{ticket.movieTitle}</p>
                )}
                {ticket.tagline && !compact && <p className="mt-1 font-script text-lg leading-tight text-ivory/90">{ticket.tagline}</p>}
              </div>
            )}
          </div>

          {/* Details */}
          <div className={compact ? 'px-4 pb-3 pt-2' : 'px-5 pb-4 pt-3'}>
            <p className="text-center text-[0.6rem] uppercase tracking-[0.3em] text-gold/70">Starring</p>
            <p className={`text-center font-serif leading-tight text-ivory ${compact ? 'text-lg' : 'text-xl'}`}>{starring}</p>
            <div className="my-2 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
            <dl className={`grid grid-cols-2 ${compact ? 'gap-x-3 gap-y-1.5' : 'gap-x-4 gap-y-2'}`}>
              {details.map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-[0.55rem] uppercase tracking-[0.2em] text-gold/70">{k}</dt>
                  <dd className="font-serif text-[0.95rem] leading-tight text-ivory">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Tear line */}
          <div className="relative flex items-center">
            <span className="absolute -left-2.5 h-5 w-5 rounded-full bg-midnight" />
            <div className="mx-4 w-full border-t-2 border-dashed border-gold/40" />
            <span className="absolute -right-2.5 h-5 w-5 rounded-full bg-midnight" />
          </div>

          {/* Stub */}
          <div className={`flex items-center justify-between gap-3 ${compact ? 'px-4 py-2.5' : 'px-5 py-3'}`}>
            <div>
              <p className="font-display text-base font-bold tracking-[0.15em] text-glow-gold">{ticket.admit}</p>
              <p className="text-[0.6rem] tracking-[0.25em] text-gold/70">No. {ticket.ticketNumber}</p>
            </div>
            <div className="flex h-8 items-stretch gap-[2px] opacity-80" aria-hidden>
              {BARS.slice(0, compact ? 22 : 32).map((w, i) => (
                <span key={i} className="bg-gold/80" style={{ width: w }} />
              ))}
            </div>
          </div>

          <div
            className="pointer-events-none absolute inset-0 rounded-[20px] opacity-30 mix-blend-screen"
            style={{
              background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.5) 45%, transparent 60%)',
              backgroundSize: '250% 100%',
              animation: 'holo 4s linear infinite',
            }}
          />
        </div>
      </div>
    </motion.div>
  );
}
