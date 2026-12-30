import type { ReactNode } from 'react'

/* Small scenes that explain what each project or job did. Colours come from the .art classes in style.css. */
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

const scenes = {
  // Every scan meets the small model; only the unsure ones take the long way through the large model.
  cascade: <>
    <path className="line" d="M0 150H400" /><path className="line dash" d="M150 150C170 270 200 300 240 300S300 250 316 150" />
    {range(4).map(i => <rect key={i} className="ink" x={8 + i * 30} y="136" width="22" height="28" rx="5" />)}
    <circle className="gold" cx="150" cy="150" r="30" /><path className="ink-line" d="m137 150 9 10 18-20" />
    <circle className="red" cx="240" cy="296" r="56" /><circle className="pale-line" cx="236" cy="290" r="22" /><path className="pale-line" d="m252 307 17 17" />
    {range(3).map(i => <rect key={i} className="ink" x={206 + i * 32} y="136" width="22" height="28" rx="5" />)}<rect className="red" x="335" y="136" width="22" height="28" rx="5" />
  </>,
  voice: <>
    {[34, 80, 128, 62, 150, 96, 46].map((h, i) => <rect key={i} className={i % 3 === 1 ? 'red' : 'ink'} x={56 + i * 20} y={200 - h / 2} width="11" height={h} rx="5.5" />)}
    {range(3).map(i => <g key={i} transform={`translate(224 ${126 + i * 62})`}><circle className="gold" cx="16" cy="16" r="16" /><path className="ink-line" d="m9 16 5 6 10-12" /><rect className="ink" x="44" y="10" width={[88, 62, 76][i]} height="12" rx="6" /></g>)}
  </>,
  agents: <>
    <path className="line" d="M112 148A108 108 0 0 1 290 146M288 254A108 108 0 0 1 112 252" /><path className="ink" d="m302 164-26-6 20-22ZM98 236l26 6-20 22Z" />
    <circle className="gold" cx="82" cy="200" r="42" /><path className="ink-line" d="M66 192h32M66 208h20" /><circle className="red" cx="318" cy="200" r="42" /><path className="pale-line" d="m302 216 28-28M326 178l14 14" />
    <rect className="ink" x="146" y="156" width="108" height="88" rx="12" /><circle className="gold" cx="226" cy="180" r="10" /><path className="pale" d="m156 234 32-44 22 28 12-14 22 30Z" />
  </>,
  retrieval: <>
    {range(4).map(i => <rect key={i} className={i === 2 ? 'red' : 'ink'} x={66 + i * 30} y={i === 2 ? 142 : 168} width="24" height="112" rx="5" />)}<path className="ink-line" d="M56 286H196" />
    <path className="line dash" d="M138 134C140 84 196 78 222 104" />
    <path className="gold" d="M232 104h92a22 22 0 0 1 22 22v66a22 22 0 0 1-22 22h-46l-32 30v-30h-14a22 22 0 0 1-22-22v-66a22 22 0 0 1 22-22Z" /><circle className="ink-line" cx="278" cy="159" r="24" /><path className="ink-line" d="M278 125v20M278 173v20M244 159h20M292 159h20" />
  </>,
  map: <>
    <path className="green" d="M0 0H200V400H0Z" /><path className="red" d="M36 214h60v46H36ZM112 226h44v34h-44Z" /><path className="earth" d="M92 60h108v84H92Z" />{range(5).map(i => <circle key={i} className="leaf" cx={[60, 86, 50, 150, 122][i]} cy={[110, 128, 146, 316, 332][i]} r="17" />)}
    <path className="pale" d="M200 0H400V400H200Z" /><path className="sky" d="M200 60h108v84H200ZM304 226h60v34h-60ZM244 214h44v46h-44Z" />
    <path className="grey-road" d="M0 182H200M176 0V400" /><path className="gold-road" d="M200 182H400M224 0V400" /><path className="line" d="M200 0V400" /><path className="red" d="M318 172c-24-30-34-42-34-60a34 34 0 0 1 68 0c0 18-10 30-34 60Z" /><circle className="pale" cx="318" cy="112" r="12" />
  </>,
  scan: <>
    <rect className="ink" x="82" y="76" width="236" height="248" rx="26" /><path className="pale-line" d="M200 98v204" />
    {range(4).map(i => <path key={i} className="pale-line" d={`M190 ${134 + i * 42}c-52-20-74-4-76 24M210 ${134 + i * 42}c52-20 74-4 76 24`} />)}
    <circle className="gold-line" cx="246" cy="196" r="34" /><path className="gold-line" d="m270 221 34 36" />
  </>,
  chip: <>
    {range(4).map(i => <path key={i} className="ink-line" d={`M${146 + i * 36} 92v216M92 ${146 + i * 36}h216`} />)}<rect className="ink" x="118" y="118" width="164" height="164" rx="20" /><rect className="gold" x="152" y="152" width="96" height="96" rx="12" /><path className="ink-line" d="m184 220 16-22h-18l22-28" />
  </>,
  cloud: <>
    <path className="ink" d="M122 264a50 50 0 0 1 0-100 82 82 0 0 1 154-20 60 60 0 0 1 8 120Z" /><rect className="gold" x="164" y="196" width="72" height="56" rx="10" /><path className="ink-line" d="M200 218v14" /><path className="gold-line" d="M180 196v-16a20 20 0 0 1 40 0v16" />
  </>,
  ship: <>
    <path className="red" d="M192 84v124h-88Z" /><path className="gold" d="M208 108v100h72Z" /><path className="ink" d="M92 222h216l-34 58H126Z" /><path className="ink-line" d="M66 306c22-18 44-18 66 0s44 18 66 0 44-18 66 0 44 18 66 0" />
  </>,
} satisfies Record<string, ReactNode>

export type Scene = keyof typeof scenes
export default function Art({ scene }: { scene: Scene }) {
  return <svg className="art" viewBox="0 0 400 400" aria-hidden="true">{scenes[scene]}</svg>
}
