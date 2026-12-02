"use client";
// The six drawn pictures on /sherbimet, 640 x 460 each. They show what each service gives the client, using the sample
// businesses already on the site. Always shown with a "koncept" label. The words are translated like any other text.
import type { ReactNode, SVGProps } from "react";
import { eur } from "@/content/prices";

type Box = { x: number; y: number; w: number; h: number; r: number; f: string } & Omit<SVGProps<SVGRectElement>, "x" | "y" | "r">;
const R = ({ x, y, w, h, r, f, ...more }: Box) => <rect x={x} y={y} width={w} height={h} rx={r} fill={f} {...more} />;

type Words = { x: number; y: number; s: number; w: number; f: string; a?: "start" | "middle" | "end"; ls?: number; children: ReactNode };
const T = ({ x, y, s, w, f, a = "start", ls, children }: Words) => (
  <text x={x} y={y} fontSize={s} fontWeight={w} fill={f} textAnchor={a} letterSpacing={ls}>
    {children}
  </text>
);

/** Lifts its contents off the background with a soft shadow. */
const Lift = ({ children }: { children: ReactNode }) => <g className="sg-lift">{children}</g>;

type Art = { x: number; y: number; s: number; f: string };
const Tooth = ({ x, y, s, f }: Art) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    fill={f}
    d="M50 12C38 2 8 2 8 38c0 22 8 32 11 54 2 14 5 30 12 30 8 0 7-34 19-34s11 34 19 34c7 0 10-16 12-30 3-22 11-32 11-54C92 2 62 2 50 12z"
  />
);
const Loaf = ({ x, y, s, f, cut }: Art & { cut: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path fill={f} d="M4 58C4 24 26 6 60 6s56 18 56 52c0 10-6 16-16 16H20C10 74 4 68 4 58z" />
    <path stroke={cut} strokeWidth="7" strokeLinecap="round" d="M38 28l10 22M60 24l10 22M82 28l10 22" />
  </g>
);
const Shirt = ({ x, y, s, f, cut }: Art & { cut: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path fill={f} d="M34 6l-26 14-8 30 18 6 4-12v66h64V44l4 12 18-6-8-30L74 6c-6 12-34 12-40 0z" />
    <path fill="none" stroke={cut} strokeWidth="3" d="M34 6c6 14 34 14 40 0" />
  </g>
);
const Bag = ({ x, y, s, f, cut }: Art & { cut: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path fill="none" stroke={cut} strokeWidth="7" d="M30 40V26c0-28 44-28 44 0v14" />
    <path fill={f} d="M8 38h88l6 72a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z" />
    <path fill={cut} opacity=".35" d="M4 86h96l2 24a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z" />
  </g>
);
const Hat = ({ x, y, s, f, cut }: Art & { cut: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="56" cy="78" rx="56" ry="15" fill={f} />
    <path fill={f} d="M24 76c0-58 12-64 32-64s32 6 32 64z" />
    <path fill={cut} d="M24 62c16 8 48 8 64 0l1 14c-18 8-48 8-66 0z" />
  </g>
);
const Leaf = ({ x, y, s, f }: Art) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={f}>
    <path d="M0 50C-34 20-26-22 0-50 26-22 34 20 0 50z" />
    <path d="M-4 52C-50 46-62 14-58-12-30-6-8 18-4 52z" opacity=".75" />
    <path d="M4 52C50 46 62 14 58-12 30-6 8 18 4 52z" opacity=".75" />
  </g>
);
const Bottle = ({ x, y, f, cap }: { x: number; y: number; f: string; cap: string }) => (
  <>
    <R x={x + 14} y={y} w={20} h={20} r={4} f={cap} />
    <R x={x} y={y + 18} w={48} h={70} r={10} f={f} />
    <R x={x + 8} y={y + 42} w={32} h={22} r={3} f="#FFFFFF" opacity=".85" />
  </>
);

const Web = () => (
  <>
    <Lift>
      <R x={34} y={40} w={500} h={372} r={12} f="#FFFFFF" />
      <path d="M34 52a12 12 0 0 1 12-12h476a12 12 0 0 1 12 12v20H34z" fill="#EFF2F4" />
      <circle cx="52" cy="56" r="4" fill="#CBD2D8" />
      <circle cx="66" cy="56" r="4" fill="#CBD2D8" />
      <circle cx="80" cy="56" r="4" fill="#CBD2D8" />
      <R x={190} y={48} w={190} h={17} r={8} f="#FFFFFF" />
      <T x={285} y={60.5} s={10.5} w={500} f="#69717D" a="middle">{"vitadental-ks.com"}</T>
    </Lift>
    <R x={34} y={72} w={500} h={4} r={0} f="#0E7C86" />
    <R x={56} y={92} w={18} h={18} r={5} f="#0E7C86" />
    <T x={82} y={106} s={15} w={700} f="#0B4F56">Vita Dental</T>
    <R x={390} y={88} w={122} h={28} r={7} f="#0E7C86" />
    <T x={451} y={106.5} s={11.5} w={600} f="#FFFFFF" a="middle">Rezervo</T>
    <T x={56} y={170} s={33} w={700} f="#0B3F45" ls={-1}>Buzëqeshje e</T>
    <T x={56} y={208} s={33} w={700} f="#0B3F45" ls={-1}>shëndetshme,</T>
    <T x={56} y={246} s={33} w={700} f="#0B3F45" ls={-1}>pa pritje.</T>
    <R x={56} y={268} w={132} h={38} r={8} f="#0E7C86" />
    <T x={122} y={292} s={14} w={600} f="#FFFFFF" a="middle">Rezervo</T>
    <R x={56} y={328} w={94} h={58} r={8} f="#EDF7F6" />
    <T x={68} y={352} s={13} w={600} f="#0B3F45">Kontroll</T>
    <T x={68} y={373} s={14} w={700} f="#0E7C86">{eur(15)}</T>
    <R x={160} y={328} w={94} h={58} r={8} f="#EDF7F6" />
    <T x={172} y={352} s={13} w={600} f="#0B3F45">Pastrim</T>
    <T x={172} y={373} s={14} w={700} f="#0E7C86">{eur(30)}</T>
    <R x={296} y={134} w={216} h={252} r={12} f="#A9D8D5" />
    <path d="M385 134h115a12 12 0 0 1 12 12v88A74 74 0 0 1 385 134z" fill="#BFE4E1" />
    <Tooth x={334} y={176} s={1.35} f="#FFFFFF" />
    <Lift>
      <R x={462} y={150} w={150} h={288} r={24} f="#10272A" />
      <R x={469} y={157} w={136} h={274} r={18} f="#FFFFFF" />
    </Lift>
    <R x={517} y={164} w={40} h={8} r={4} f="#10272A" />
    <R x={483} y={186} w={13} h={13} r={4} f="#0E7C86" />
    <T x={501} y={197} s={11.5} w={700} f="#0B4F56">Vita Dental</T>
    <T x={483} y={226} s={15} w={700} f="#0B3F45" ls={-0.3}>Zgjidh orën</T>
    <T x={483} y={244} s={11} w={500} f="#69717D">Nesër, kontroll</T>
    {["09:00", "10:00", "11:30", "14:30"].map((h, i) => {
      const x = 483 + (i % 2) * 56;
      const y = 258 + Math.floor(i / 2) * 42;
      return (
        <g key={h}>
          <R x={x} y={y} w={50} h={34} r={8} f={i === 1 ? "#0E7C86" : "#EDF7F6"} />
          <T x={x + 25} y={y + 22} s={13} w={600} f={i === 1 ? "#FFFFFF" : "#0B4F56"} a="middle">{h}</T>
        </g>
      );
    })}
    <R x={483} y={352} w={106} h={36} r={9} f="#0B3F45" />
    <T x={536} y={375} s={13} w={600} f="#FFFFFF" a="middle">Konfirmo</T>
    <R x={515} y={414} w={44} h={4} r={2} f="#C9D3D5" />
  </>
);

const Product = ({ x, y, bg, n, p, children }: { x: number; y: number; bg: string; n: string; p: number; children: ReactNode }) => (
  <Lift>
    <R x={x} y={y} w={158} h={178} r={10} f="#FFFFFF" />
    <R x={x + 8} y={y + 8} w={142} h={118} r={7} f={bg} />
    {children}
    <T x={x + 12} y={y + 146} s={13.5} w={600} f="#2B1A12">{n}</T>
    <T x={x + 12} y={y + 166} s={14} w={700} f="#B4441C">{eur(p)}</T>
  </Lift>
);

const Shop = () => (
  <>
    <T x={40} y={64} s={25} w={800} f="#5A2412" ls={-0.8}>Moda Store</T>
    <T x={40} y={86} s={13} w={500} f="#8A4A30">Koleksioni i ri</T>
    <Product x={40} y={104} bg="#F3C9A6" n="Bluzë liri" p={24}>
      <Shirt x={75} y={122} s={0.82} f="#FFF6EA" cut="#D9A77E" />
    </Product>
    <Product x={210} y={104} bg="#E4D9C4" n="Çantë dore" p={39}>
      <Bag x={246} y={122} s={0.82} f="#B4441C" cut="#6E2610" />
    </Product>
    <Product x={40} y={294} bg="#D9E0D0" n="Kapelë vere" p={18}>
      <Hat x={75} y={310} s={0.78} f="#E7B45A" cut="#5A2412" />
    </Product>
    <Product x={210} y={294} bg="#E9BFB0" n="Këmishë" p={32}>
      <Shirt x={245} y={312} s={0.82} f="#5A2412" cut="#E9BFB0" />
    </Product>
    <Lift>
      <R x={390} y={62} w={222} h={344} r={16} f="#FFFFFF" />
    </Lift>
    <T x={410} y={98} s={19} w={700} f="#2B1A12" ls={-0.4}>Shporta</T>
    <R x={410} y={116} w={52} h={52} r={8} f="#F3C9A6" />
    <Shirt x={421} y={123} s={0.31} f="#FFF6EA" cut="#D9A77E" />
    <T x={474} y={138} s={13.5} w={600} f="#2B1A12">Bluzë liri</T>
    <T x={474} y={157} s={13} w={500} f="#7A6A62">{eur(24)}</T>
    <R x={410} y={178} w={52} h={52} r={8} f="#E4D9C4" />
    <Bag x={423} y={185} s={0.31} f="#B4441C" cut="#6E2610" />
    <T x={474} y={200} s={13.5} w={600} f="#2B1A12">Çantë dore</T>
    <T x={474} y={219} s={13} w={500} f="#7A6A62">{eur(39)}</T>
    <R x={410} y={246} w={182} h={1} r={0} f="#EADFD7" />
    <T x={410} y={274} s={14} w={500} f="#7A6A62">Gjithsej</T>
    <T x={592} y={275} s={20} w={700} f="#2B1A12" a="end" ls={-0.5}>{eur(63)}</T>
    <R x={410} y={292} w={182} h={42} r={9} f="#B4441C" />
    <T x={501} y={318} s={14.5} w={600} f="#FFFFFF" a="middle">Paguaj me kartelë</T>
    <R x={410.5} y={342.5} w={181} h={41} r={9} f="#FFFFFF" stroke="#D9C3B6" />
    <T x={501} y={368} s={14.5} w={600} f="#5A2412" a="middle">Paguaj në dorë</T>
  </>
);

const Bubble = ({ y, w, us, children }: { y: number; w: number; us?: boolean; children: ReactNode[] }) => {
  const x = us ? 616 - w : 24;
  const box = <R x={x} y={y} w={w} h={24 + children.length * 28} r={20} f={us ? "#2458B3" : "#FFFFFF"} />;
  return (
    <>
      {us ? box : <Lift>{box}</Lift>}
      {children.map((line, i) => (
        <T key={i} x={x + 20} y={y + 33 + i * 28} s={21.5} w={500} f={us ? "#FFFFFF" : "#14213D"}>
          {line}
        </T>
      ))}
    </>
  );
};

const Ai = () => (
  <>
    <T x={24} y={32} s={16} w={600} f="#38508A">23:40</T>
    <Bubble y={46} w={372}>{["Përshëndetje! A keni tavolinë", "për 4 veta nesër në darkë?"]}</Bubble>
    <Bubble y={140} w={366} us>{["Po, jemi hapur deri në 23:00.", "Kam të lirë në 19:30 dhe 20:30."]}</Bubble>
    <Bubble y={234} w={104}>{["20:30"]}</Bubble>
    <Lift>
      <R x={232} y={304} w={384} h={128} r={18} f="#FFFFFF" />
    </Lift>
    <circle cx="272" cy="344" r="20" fill="#DDF3E7" />
    <path d="M263 344l7 7 12-14" fill="none" stroke="#157347" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    <T x={306} y={341} s={21.5} w={700} f="#14213D" ls={-0.3}>Rezervimi u ruajt</T>
    <T x={306} y={365} s={17} w={500} f="#4F5A72">Nesër, 20:30, 4 veta</T>
    <R x={252} y={384} w={344} h={1} r={0} f="#E3E8F3" />
    <T x={252} y={413} s={17} w={600} f="#2458B3">Stafi e sheh në kalendar</T>
  </>
);

const Brand = () => (
  <>
    <path d="M96 0v52M284 0v52" stroke="#4A1526" strokeWidth="5" />
    <Lift>
      <R x={44} y={48} w={292} h={150} r={14} f="#7A1F3D" />
    </Lift>
    <Loaf x={62} y={84} s={0.82} f="#F2C94C" cut="#7A1F3D" />
    <T x={172} y={120} s={29} w={800} f="#FFF4D6" ls={-1}>Furra</T>
    <T x={172} y={152} s={29} w={800} f="#FFF4D6" ls={-1.2}>Ëmbëlsira</T>
    <Lift>
      <path d="M404 108h176l10 300H394z" fill="#FFF4D6" />
    </Lift>
    <path d="M404 108l12-14 13 14 12-14 13 14 12-14 13 14 12-14 13 14 12-14 13 14 12-14 13 14 12-14 13 14v10H404z" fill="#FFF4D6" />
    <path d="M556 108h24l10 300h-22z" fill="#EAD9AB" />
    <Loaf x={424} y={190} s={1.02} f="#7A1F3D" cut="#FFF4D6" />
    <T x={484} y={308} s={21} w={800} f="#7A1F3D" a="middle" ls={-0.6}>Furra</T>
    <T x={484} y={332} s={21} w={800} f="#7A1F3D" a="middle" ls={-0.8}>Ëmbëlsira</T>
    <g transform="rotate(-7 170 330)">
      <Lift>
        <R x={62} y={258} w={220} h={130} r={8} f="#7A1F3D" />
      </Lift>
      <Loaf x={112} y={280} s={1} f="#F2C94C" cut="#7A1F3D" />
    </g>
    <g transform="rotate(4 250 360)">
      <Lift>
        <R x={150} y={296} w={220} h={130} r={8} f="#FFFFFF" />
      </Lift>
      <Loaf x={168} y={312} s={0.36} f="#7A1F3D" cut="#FFFFFF" />
      <T x={168} y={364} s={17} w={800} f="#7A1F3D" ls={-0.4}>Furra Ëmbëlsira</T>
      <T x={168} y={386} s={12.5} w={500} f="#6B5560">Bukë dhe ëmbëlsira</T>
      <R x={168} y={402} w={40} h={5} r={2} f="#F2C94C" />
      <R x={212} y={402} w={40} h={5} r={2} f="#7A1F3D" />
    </g>
  </>
);

/** One square of the 3 x 3 grid of posts. */
const Post = ({ i, f, children }: { i: number; f: string; children: ReactNode }) => (
  <g transform={`translate(${40 + (i % 3) * 128} ${36 + Math.floor(i / 3) * 128})`}>
    <R x={0} y={0} w={122} h={122} r={6} f={f} />
    {children}
  </g>
);

const Social = () => (
  <>
    <Post i={0} f="#4B2A6B">
      <Leaf x={61} y={62} s={0.72} f="#E9B9D0" />
    </Post>
    <Post i={1} f="#F4C6D4">
      <T x={14} y={50} s={20} w={800} f="#4B2A6B" ls={-0.6}>E marta</T>
      <T x={14} y={75} s={20} w={800} f="#4B2A6B" ls={-0.6}>për ju</T>
      <R x={14} y={92} w={34} h={5} r={2} f="#4B2A6B" />
    </Post>
    <Post i={2} f="#FFFFFF">
      <Bottle x={37} y={17} f="#B58AD6" cap="#4B2A6B" />
    </Post>
    <Post i={3} f="#FFFFFF">
      <T x={14} y={40} s={15} w={700} f="#4B2A6B">3 këshilla</T>
      {[0, 1, 2].map((n) => (
        <g key={n}>
          <circle cx="20" cy={60 + n * 19} r="5" fill="#E58FB2" />
          <R x={32} y={57 + n * 19} w={72 - n * 12} h={6} r={3} f="#D9CBE8" />
        </g>
      ))}
    </Post>
    <Post i={4} f="#E58FB2">
      <circle cx="61" cy="61" r="37" fill="#FBE4EC" />
      <circle cx="61" cy="61" r="20" fill="#4B2A6B" />
    </Post>
    <Post i={5} f="#B58AD6">
      <Leaf x={34} y={84} s={0.5} f="#FFFFFF" />
      <Leaf x={88} y={44} s={0.5} f="#4B2A6B" />
    </Post>
    <Post i={6} f="#FBE4EC">
      <Bottle x={20} y={24} f="#E58FB2" cap="#4B2A6B" />
      <Bottle x={62} y={24} f="#4B2A6B" cap="#E58FB2" />
    </Post>
    <Post i={7} f="#4B2A6B">
      <T x={14} y={56} s={20} w={800} f="#F4C6D4" ls={-0.6}>Hapur të</T>
      <T x={14} y={81} s={20} w={800} f="#F4C6D4" ls={-1}>shtunën</T>
    </Post>
    <Post i={8} f="#F4C6D4">
      <Leaf x={61} y={62} s={0.72} f="#4B2A6B" />
    </Post>
    <Lift>
      <R x={410} y={178} w={206} h={232} r={16} f="#FFFFFF" />
    </Lift>
    <T x={428} y={210} s={14} w={600} f="#6A5A7A">Për aprovim</T>
    <R x={428} y={222} w={170} h={84} r={8} f="#B58AD6" />
    <Leaf x={474} y={268} s={0.5} f="#FFFFFF" />
    <Leaf x={552} y={262} s={0.5} f="#4B2A6B" />
    <T x={428} y={330} s={14} w={600} f="#2C1840">Postimi i së premtes</T>
    <R x={428} y={346} w={170} h={44} r={9} f="#4B2A6B" />
    <T x={513} y={373} s={15} w={600} f="#FFFFFF" a="middle">Aprovo</T>
  </>
);

// an illustrated map, not a real place; it runs past the edges so it fills any shape
const Seo = () => (
  <>
    <path d="M-500 360C-300 300-120 400-60 330 80 280 150 390 300 350s210-150 420-110 260 40 420-20v700H-500z" fill="#BFDDF0" />
    <path d="M400-400v380c-30 60 10 110 90 120s130-20 190-10 260 30 460 0v-490z" fill="#B7D6A3" />
    <g fill="none" stroke="#FFFFFF" strokeLinecap="round">
      <path strokeWidth="17" d="M-500 210C-300 300-160 300-40 250 120 190 230 280 400 210S600 90 700 110s240 80 440 10" />
      <path
        strokeWidth="11"
        d="M300-400V-20c10 110 60 170 50 260s-60 130-50 240v400M80-400V-20c20 90-20 160 10 260M520-400V-20c-20 120 50 170 40 300v600M-500 60c200-40 300 30 460 50 160 20 260-40 360-10s180 60 380-20 300 20 440 0"
      />
    </g>
    {[
      [150, 290],
      [560, 330],
      [236, 168],
    ].map(([x, y]) => (
      <g key={x}>
        <circle cx={x} cy={y} r="8" fill="#8FA58A" />
        <circle cx={x} cy={y} r="3" fill="#FFFFFF" />
      </g>
    ))}
    <Lift>
      <path d="M470 120c-30 0-52 22-52 51 0 38 52 89 52 89s52-51 52-89c0-29-22-51-52-51z" fill="#D8412F" />
    </Lift>
    <circle cx="470" cy="171" r="20" fill="#FFFFFF" />
    <Lift>
      <R x={40} y={34} w={400} h={56} r={28} f="#FFFFFF" />
    </Lift>
    <g fill="none" stroke="#4A5059" strokeWidth="3.2" strokeLinecap="round">
      <circle cx="70" cy="60" r="9" />
      <path d="M77 67l8 8" />
    </g>
    <T x={100} y={68} s={19} w={500} f="#14213D">palestër afër meje</T>
    <Lift>
      <R x={40} y={138} w={322} h={286} r={18} f="#FFFFFF" />
    </Lift>
    <path d="M40 156a18 18 0 0 1 18-18h286a18 18 0 0 1 18 18v84H40z" fill="#23372B" />
    <g transform="translate(201 189)" fill="#C8F06A">
      <rect x="-62" y="-7" width="124" height="14" rx="3" />
      <rect x="-82" y="-34" width="22" height="68" rx="6" />
      <rect x="60" y="-34" width="22" height="68" rx="6" />
      <rect x="-102" y="-22" width="16" height="44" rx="5" />
      <rect x="86" y="-22" width="16" height="44" rx="5" />
    </g>
    <T x={62} y={276} s={24} w={700} f="#14213D" ls={-0.6}>Fitness Puls</T>
    <T x={62} y={300} s={15} w={500} f="#5C6780">Palestër në qytetin tuaj</T>
    <T x={62} y={326} s={15} w={600} f="#157347">Hapur deri në 22:00</T>
    <R x={62} y={350} w={134} h={48} r={24} f="#2458B3" />
    <T x={129} y={380} s={15.5} w={600} f="#FFFFFF" a="middle">Udhëzime</T>
    <R x={206.5} y={350.5} w={133} h={47} r={24} f="#FFFFFF" stroke="#C9D2E3" />
    <T x={273} y={380} s={15.5} w={600} f="#2458B3" a="middle">Uebsajt</T>
  </>
);

const SCENES: Record<string, { bg: string; by: string; draw: () => ReactNode }> = {
  web: { bg: "#D5EBE8", by: "Vita Dental", draw: Web },
  shop: { bg: "#F7DFC8", by: "Moda Store", draw: Shop },
  ai: { bg: "#D9E3FB", by: "Restorant Liqeni", draw: Ai },
  brand: { bg: "#F2C94C", by: "Furra Ëmbëlsira", draw: Brand },
  social: { bg: "#E7DBF3", by: "Studio Ela", draw: Social },
  seo: { bg: "#DDEBD3", by: "Fitness Puls", draw: Seo },
};

export default function ServiceScene({ k }: { k: string }) {
  const { bg, by, draw: Draw } = SCENES[k];
  return (
    <span className="sg-stage" style={{ background: bg }}>
      <svg className="sg-scene" viewBox="0 0 640 460" aria-hidden="true">
        <Draw />
      </svg>
      <span className="sg-kon">{by + ", koncept"}</span>
    </span>
  );
}
