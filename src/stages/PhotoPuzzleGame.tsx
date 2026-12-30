import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { Eye, EyeOff, Lightbulb, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAudio, useSceneMusic } from '../audio/AudioManager';
import { CinemaTicket } from '../components/CinemaTicket';
import { GlowButton } from '../components/common/GlowButton';
import { SequencedText } from '../components/common/SequencedText';
import { SkipButton } from '../components/common/SkipButton';
import { personalization } from '../config/personalization';
import { useImageSrc } from '../hooks/useImageSrc';
import { useTimers } from '../hooks/useTimers';
import { heartConfetti } from '../lib/confetti';
import { correctCount, hintSwap, isSolved, shuffledOrder, swapCells, type PuzzleOrder } from '../lib/puzzle';
import type { PuzzleItem, PuzzleSize } from '../types/config';

interface Props {
  onComplete: () => void;
}

type Phase = 'intro' | 'puzzle' | 'transform' | 'ticket';

const LEVELS: { size: PuzzleSize; label: string }[] = [
  { size: 2, label: 'Easy' },
  { size: 3, label: 'Romantic' },
  { size: 4, label: 'Challenge' },
];

export function PhotoPuzzleGame({ onComplete }: Props) {
  const { puzzles, ticket } = personalization;
  const items = useMemo(() => puzzles.items.filter((p) => p.enabled).slice(0, 3), [puzzles.items]);
  const [phase, setPhase] = useState<Phase>(items.length ? 'intro' : 'transform');
  const [size, setSize] = useState<PuzzleSize>(puzzles.defaultSize);
  const [index, setIndex] = useState(0);
  const [ticketReady, setTicketReady] = useState(false);
  useSceneMusic('opening');

  const lastImage = items[items.length - 1];

  return (
    <div className="absolute inset-0">
      <AnimatePresence mode="wait">
        {phase === 'intro' && (
          <motion.div key="intro" className="scene gap-6" exit={{ opacity: 0 }} transition={{ duration: .22 }}>
            <motion.h1
              className="text-gold-gradient font-display text-4xl font-bold tracking-wider sm:text-5xl"
              initial={{ opacity: 0, letterSpacing: '0.35em' }}
              animate={{ opacity: 1, letterSpacing: '0.1em' }}
              transition={{ duration: 1.6 }}
            >
              {puzzles.title}
            </motion.h1>
            <SequencedText lines={puzzles.introLines} startDelay={900} interval={2000} lineClassName="font-serif text-xl italic text-ivory/85 sm:text-2xl max-w-md" />
            <motion.div className="flex flex-col items-center gap-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .25 }}>
              {puzzles.allowSizeChoice && (
                <div className="glass flex rounded-full p-1" role="group" aria-label="Puzzle difficulty">
                  {LEVELS.map((l) => (
                    <button
                      key={l.size}
                      type="button"
                      aria-pressed={size === l.size}
                      onClick={() => setSize(l.size)}
                      className={`min-h-11 rounded-full px-2 text-sm transition ${size === l.size ? 'bg-love/80 text-ivory shadow-[0_0_14px_rgba(255,77,136,0.6)]' : 'text-ivory/70'}`}
                    >
                      {l.label} <span className="text-xs opacity-70">{l.size}×{l.size}</span>
                    </button>
                  ))}
                </div>
              )}
              <GlowButton onClick={() => setPhase('puzzle')}>
                Put our memories together
              </GlowButton>
            </motion.div>
          </motion.div>
        )}

        {phase === 'puzzle' && (
          <PuzzleRound
            key={`${items[index].id}-${size}`}
            item={items[index]}
            size={size}
            number={index + 1}
            total={items.length}
            onNext={() => (index + 1 < items.length ? setIndex(index + 1) : setPhase('transform'))}
          />
        )}

        {(phase === 'transform' || phase === 'ticket') && (
          <motion.div key="transform" className="scene scene-scroll" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="my-auto flex flex-col items-center gap-6">
              <SequencedText
                lines={puzzles.finaleLines}
                startDelay={400}
                interval={2300}
                hold={400}
                lineClassName="font-serif text-xl italic text-ivory/90 sm:text-2xl max-w-md"
                continueLabel={phase === 'transform' ? 'Reveal ticket' : undefined}
                onDone={() => setPhase('ticket')}
              />
              <div className="relative flex min-h-[260px] items-center justify-center" style={{ perspective: 1000 }}>
                {phase === 'transform' && lastImage && <PhotoToTicket item={lastImage} />}
                {phase === 'ticket' && (
                  <motion.div
                    initial={{ rotateY: -90, opacity: 0, scale: 0.8 }}
                    animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                    transition={{ duration: 1.1, ease: 'easeOut' }}
                    onAnimationComplete={() => setTicketReady(true)}
                  >
                    <CinemaTicket />
                  </motion.div>
                )}
              </div>
              {ticketReady && (
                <div className="flex flex-col items-center gap-5">
                  <motion.p className="font-serif text-xl text-ivory/90" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {ticket.readyLine}
                  </motion.p>
                  <GlowButton onClick={onComplete}>
                    🎬 {ticket.button}
                  </GlowButton>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PhotoToTicket({ item }: { item: PuzzleItem }) {
  const src = useImageSrc(item.image, item.fallback);
  return (
    <motion.div
      className="h-56 w-56 overflow-hidden rounded-xl gold-border"
      initial={{ rotateY: 0, scale: 1 }}
      animate={{ rotateY: 90, scale: 0.85, filter: 'sepia(1) saturate(2) hue-rotate(-10deg) brightness(1.2)' }}
      transition={{ delay: 1.2, duration: 1.4, ease: 'easeIn' }}
    >
      {src && <img src={src} alt="" className="h-full w-full object-cover" />}
    </motion.div>
  );
}

// ───────────────────────────── One puzzle round ─────────────────────────────

function useBoardSize() {
  // Reserve space for the instructions and two rows of controls on short phones.
  // At 188px even a 4×4 board still has 44px tiles.
  const calc = () => {
    const available = Math.min(window.innerHeight * 0.48, window.innerHeight - 345);
    return Math.floor(Math.min(window.innerWidth * 0.88, Math.max(188, available), 460));
  };
  const [px, setPx] = useState(calc);
  useEffect(() => {
    const onResize = () => setPx(calc());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return px;
}

interface RoundProps {
  item: PuzzleItem;
  size: PuzzleSize;
  number: number;
  total: number;
  onNext: () => void;
}

function PuzzleRound({ item, size, number, total, onNext }: RoundProps) {
  const src = useImageSrc(item.image, item.fallback);
  const boardPx = useBoardSize();
  const { sfx } = useAudio();
  const { after } = useTimers();
  const [order, setOrder] = useState<PuzzleOrder>(() => shuffledOrder(size));
  const orderRef = useRef(order);
  const [moves, setMoves] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [glowing, setGlowing] = useState<Set<number>>(new Set());
  const [peek, setPeek] = useState(false);
  const [solved, setSolved] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [captionShown, setCaptionShown] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  const draggedRef = useRef(false);

  const gap = solved ? 0 : 3;
  const tilePx = (boardPx - gap * (size - 1)) / size;
  const progress = Math.round((correctCount(order) / (size * size)) * 100);

  const applySwap = useCallback(
    (a: number, b: number) => {
      if (solved || a === b) return;
      const prev = orderRef.current;
      const next = swapCells(prev, a, b);
      orderRef.current = next;
      setOrder(next);
      const newlyCorrect = [a, b].filter((cell) => next[cell] === cell && prev[cell] !== cell);
      if (newlyCorrect.length) {
        sfx('puzzlePlace');
        setGlowing((g) => new Set([...g, ...newlyCorrect]));
        after(1300, () => setGlowing((g) => new Set([...g].filter((c) => !newlyCorrect.includes(c)))));
      } else {
        sfx('click');
      }
      setMoves((m) => m + 1);
      setSelected(null);
    },
    [solved, sfx, after],
  );

  const resetOrder = (next: PuzzleOrder) => {
    orderRef.current = next;
    setOrder(next);
  };

  useEffect(() => {
    if (solved || !isSolved(order)) return;
    setSolved(true);
    after(350, () => {
      sfx('puzzleComplete');
      heartConfetti({ y: 0.45, count: 80 });
    });
    after(350, () => setCaptionShown(true));
  }, [order, solved, sfx, after]);

  const onTileActivate = (cell: number) => {
    if (draggedRef.current) return;
    if (solved) return;
    if (selected === null) {
      setSelected(cell);
      sfx('click');
    } else if (selected === cell) {
      setSelected(null);
    } else {
      applySwap(selected, cell);
    }
  };

  const onDragEnd = (cell: number, info: PanInfo) => {
    window.setTimeout(() => {
      draggedRef.current = false;
    }, 60);
    const board = boardRef.current;
    if (!board) return;
    const rect = board.getBoundingClientRect();
    const x = info.point.x - window.scrollX - rect.left;
    const y = info.point.y - window.scrollY - rect.top;
    const col = Math.floor((x / rect.width) * size);
    const row = Math.floor((y / rect.height) * size);
    if (col < 0 || row < 0 || col >= size || row >= size) return;
    applySwap(cell, row * size + col);
  };

  const hint = () => {
    const h = hintSwap(orderRef.current);
    if (h) {
      sfx('sparkle');
      applySwap(h.from, h.to);
    }
  };

  return (
    <motion.div
      className="scene scene-scroll puzzle-round gap-4"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.7 }}
    >
      <div className="mt-1 flex flex-col items-center">
        {total > 1 && (
          <p className="text-xs uppercase tracking-[0.3em] text-gold/70">
            Memory {number} of {total}
          </p>
        )}
        <h2 className="mt-1 font-script text-4xl text-glow-pink sm:text-5xl">{item.title}</h2>
      </div>

      {!solved && (
        <div className="flex w-full max-w-[460px] items-center gap-3 px-1 text-xs text-ivory/70">
          <span className="tabular-nums" role="status">Moves: {moves}</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ivory/10" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Puzzle progress">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-love to-gold" animate={{ width: `${progress}%` }} />
          </div>
          <span className="tabular-nums">{progress}%</span>
        </div>
      )}

      {!solved && <p role="status" className="text-sm text-ivory/90">
        {peek ? 'Hide the preview to move tiles.' : selected === null
          ? 'Tap two tiles to swap them, or drag one onto another.'
          : 'Choose another tile to swap, or tap again to cancel.'}
      </p>}
      <motion.div
        className="relative"
        animate={solved ? { scale: [1, 1.06, 1.03] } : { scale: 1 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
      >
        <div
          ref={boardRef}
          className="relative grid touch-none overflow-visible rounded-xl p-0"
          style={{
            width: boardPx,
            height: boardPx,
            gridTemplateColumns: `repeat(${size}, 1fr)`,
            gap,
            boxShadow: solved
              ? '0 0 0 3px #FFD700, 0 0 50px rgba(255,215,0,0.55), 0 0 90px rgba(255,77,136,0.35)'
              : '0 0 0 1px rgba(255,215,0,0.5), 0 0 24px rgba(255,215,0,0.2)',
            transition: 'box-shadow 1s ease, gap 0.6s ease',
          }}
          role="group"
          aria-label={`${item.title} photo puzzle. Select two tiles to swap them.`}
        >
          {!src && <div className="col-span-full row-span-full animate-pulse rounded-xl bg-ivory/5" />}
          {src &&
            order.map((tileId, cell) => {
              const tCol = tileId % size;
              const tRow = Math.floor(tileId / size);
              const correct = tileId === cell;
              return (
                <motion.button
                  key={tileId}
                  type="button"
                  layout
                  disabled={solved || peek}
                  aria-pressed={selected === cell}
                  drag={!solved && !peek}
                  dragSnapToOrigin
                  dragMomentum={false}
                  dragElastic={0.9}
                  whileDrag={{ scale: 1.08, zIndex: 30, boxShadow: '0 12px 30px rgba(0,0,0,0.6)' }}
                  onDragStart={() => {
                    draggedRef.current = true;
                  }}
                  onDragEnd={(_, info) => onDragEnd(cell, info)}
                  onClick={() => onTileActivate(cell)}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="relative overflow-hidden rounded-[4px] focus-visible:z-30"
                  style={{
                    width: tilePx,
                    height: tilePx,
                    zIndex: selected === cell ? 20 : 1,
                    boxShadow:
                      selected === cell
                        ? '0 0 0 3px #FF4D88, 0 0 18px rgba(255,77,136,0.8)'
                        : glowing.has(cell)
                          ? '0 0 0 2px #FFD700, 0 0 22px rgba(255,215,0,0.9)'
                          : correct && !solved
                            ? 'inset 0 0 0 1px rgba(255,215,0,0.45)'
                            : 'none',
                  }}
                  aria-label={`Tile ${tileId + 1}${correct ? ', in the right place' : ''}${selected === cell ? ', selected' : ''}`}
                >
                  <img
                    src={src}
                    alt=""
                    draggable={false}
                    className="pointer-events-none absolute max-w-none object-cover"
                    style={{
                      width: boardPx,
                      height: boardPx,
                      left: -tCol * (tilePx + gap),
                      top: -tRow * (tilePx + gap),
                    }}
                  />
                  <AnimatePresence>
                    {glowing.has(cell) && (
                      <motion.span
                        className="pointer-events-none absolute inset-0 flex items-center justify-center text-2xl"
                        initial={{ opacity: 0, scale: 0.4 }}
                        animate={{ opacity: [0, 1, 0], scale: [0.4, 1.3, 1.6] }}
                        transition={{ duration: 1 }}
                      >
                        ✨
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          <AnimatePresence>
            {peek && src && !solved && (
              <motion.img
                src={src}
                alt={`Preview of ${item.title}`}
                className="pointer-events-none absolute inset-0 z-40 h-full w-full rounded-xl object-cover"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.95 }}
                exit={{ opacity: 0 }}
              />
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {!solved ? (
        <div className="flex flex-wrap items-center justify-center gap-2 puzzle-actions">
          <button type="button" className="btn-ghost" onClick={() => setPeek((p) => !p)} aria-pressed={peek}>
            {peek ? <EyeOff size={15} /> : <Eye size={15} />} {peek ? 'Hide' : 'Peek'}
          </button>
          <button type="button" className="btn-ghost" disabled={peek} onClick={hint}>
            <Lightbulb size={15} /> Hint
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              setPeek(false);
              resetOrder(shuffledOrder(size));
              setMoves(0);
              setSelected(null);
            }}
          >
            <RotateCcw size={15} /> Restart
          </button>
          <SkipButton
            label="Reveal photo"
            onSkip={() => {
              setSkipped(true);
              setSelected(null);
              resetOrder(Array.from({ length: size * size }, (_, i) => i));
            }}
          />
        </div>
      ) : (
        <div className="flex min-h-[9rem] flex-col items-center gap-5">
          {captionShown && (
            <>
              <motion.p
                className="max-w-sm font-serif text-2xl italic text-ivory"
                initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 1.2 }}
              >
                “{item.caption}”
              </motion.p>
              {!skipped && <p className="text-sm text-ivory/80">Solved in {moves} {moves === 1 ? 'move' : 'moves'} ✦</p>}
              <GlowButton onClick={onNext}>
                {number < total ? 'Next memory →' : 'Continue'}
              </GlowButton>
            </>
          )}
        </div>
      )}
    </motion.div>
  );
}
