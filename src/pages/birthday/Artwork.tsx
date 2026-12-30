// Original pen strokes and paper stickers shared by the greeting and the keepsake.
export function Cake({ lit = true }: { lit?: boolean }) {
  return <svg className="b-cake" viewBox="0 0 116 108" fill="none" stroke="#231a21" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="M12 54Q54 26 104 53L105 87C102 106 14 105 11 87Z" fill="#ff90b6"/>
    <path d="M12 78Q54 97 104 78" stroke="#fff1b5" strokeWidth="8"/>
    <path d="M9 53C9 34 107 34 107 53V65C104 78 92 62 87 69S84 87 74 83S69 68 55 70S42 86 34 80S29 63 21 67S7 70 9 53Z" fill="#fff6e8"/>
    <path d="M10 52C18 66 93 69 106 51M4 96Q57 115 112 95"/>
    {[33,58,83].map((x,i) => <g key={x} transform={`translate(${x} ${i === 1 ? 0 : 5})`}>
      <path fill={i === 1 ? '#ff84ae' : '#b79afe'} d="M-4 47V24H4V47Z" strokeWidth="3"/>
      {lit && <path className="b-flame" d="M1 2Q-13 17 0 19Q12 18 1 2Z" fill="#ffca36" strokeWidth="3"/>}
    </g>)}
  </svg>;
}

export function Smiley() {
  return <svg className="b-smile" viewBox="0 0 100 100" fill="none" aria-hidden="true">
    <circle cx="50" cy="50" r="47" fill="white"/>
    <path d="M50 8C106 7 106 91 51 92C-5 93-6 10 50 8Z" fill="#ffd440" stroke="#201b20" strokeWidth="2.7"/>
    <g fill="#201b20"><ellipse cx="37" cy="40" rx="4" ry="10"/><ellipse cx="63" cy="39" rx="4" ry="10"/></g>
    <path d="M25 56C33 81 67 83 77 54M21 58L29 54M73 52L80 56" stroke="#201b20" strokeWidth="3.7" strokeLinecap="round"/>
  </svg>;
}

export function Crown() {
  return <svg className="b-crown" viewBox="0 0 100 78" aria-hidden="true">
    <path d="M18 61L7 15L33 39L49 7L64 39L91 14L80 61Q49 54 18 61Z" strokeWidth="4" strokeLinejoin="round" stroke="currentColor" fill="#ffd349"/>
    <path d="M22 70Q49 64 77 70" strokeWidth="4" strokeLinecap="round" stroke="currentColor" fill="none"/>
    <circle cx="6" cy="13" r="5"/><circle cx="49" cy="6" r="5"/><circle cx="92" cy="13" r="5"/>
  </svg>;
}

export function Heart() {
  return <svg className="b-heart" viewBox="0 0 76 72" aria-hidden="true">
    <path d="M39 64C23 53 1 34 6 17C10 2 28 6 36 27C37 9 56-2 66 11C80 31 47 53 39 64Z" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round"/>
  </svg>;
}

export function Spark() {
  return <svg viewBox="0 0 52 64" className="b-spark" aria-hidden="true">
    <path d="M28 3Q28 30 49 32Q28 35 25 61Q22 36 3 32Q25 29 28 3Z" fill="currentColor" stroke="#231d21" strokeWidth="3.2" strokeLinejoin="round"/>
  </svg>;
}

export function Flourish() {
  return <svg className="b-arrow" viewBox="0 0 112 82" fill="none" aria-hidden="true">
    <path d="M104 4C108 42 56 52 57 29C58 8 110 40 46 60Q29 65 6 56M25 46L5 56L20 73" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

const flecks = [
  [5,31,28,2],[11,15,-30,1],[24,12,62,4],[38,18,28,3],[49,10,-20,0],
  [52,26,38,1],[66,13,-23,2],[82,16,-43,3],[95,20,29,0],[91,39,51,2],
  [9,48,-47,0],[5,65,-25,4],[14,77,20,1],[7,90,41,2],[25,93,-31,3],
  [44,88,33,0],[52,68,-25,2],[49,48,39,4],[59,91,-26,1],[81,89,24,4],
  [92,72,-30,1],[97,54,49,3],[96,91,20,0],[73,96,43,3],[36,80,-32,2],
];
const colors = ['#ff508c','#ffbc22','#ae8aff','#559af3','#48be98'];

export function Decorations() {
  return <div aria-hidden="true" className="b-decor">
    {flecks.map(([x,y,r,c],i) => <i key={i} style={{ left: x+'%', top: y+'%', rotate: r+'deg', background: colors[c], animationDelay: -i*1.21+'s' }}/>)}
    <svg className="b-ribbon b-ribbon-left" viewBox="0 0 190 176">
      <path d="M-20 8Q78 16 62 91C52 140 14 118 38 89C65 55 135 81 141 157" />
    </svg>
    <svg className="b-ribbon b-ribbon-right" viewBox="0 0 200 200">
      <path d="M215 6C120 34 118 120 161 115C207 110 172 40 107 95C70 127 108 164 25 184" />
    </svg>
    <svg className="b-ribbon b-ribbon-bottom" viewBox="0 0 200 185">
      <path d="M-12 128C97 180 100 44 64 51C16 59 99 185 176 127"/>
    </svg>
    <svg className="b-ribbon b-ribbon-end" viewBox="0 0 200 185">
      <path d="M218 53C124 27 92 130 134 133C169 135 147 60 88 92Q62 105 42 169"/>
    </svg>
    <Spark/><Spark/><Spark/><Spark/>
  </div>;
}
