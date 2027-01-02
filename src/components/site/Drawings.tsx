import type { Locale } from "@/components/showroom/model";
import { amount, c, say } from "./kit";
import { fees } from "./prices";

const scale = "scale(0.012370,-0.012370)";
function OneLetters() {
  return <>
    <path className={c("oneGold")} transform={`translate(76.247,29.415) ${scale}`} d="M871 -32Q646 -32 501.0 -1.5Q356 29 274.5 111.0Q193 193 160.5 347.0Q128 501 128 748V788Q128 992 148.0 1130.5Q168 1269 217.0 1356.0Q266 1443 350.5 1489.0Q435 1535 563.0 1551.5Q691 1568 871 1568H1274Q1454 1568 1582.0 1551.5Q1710 1535 1794.5 1489.0Q1879 1443 1928.0 1356.0Q1977 1269 1997.0 1130.5Q2017 992 2017 788V748Q2017 501 1984.5 347.0Q1952 193 1870.5 111.0Q1789 29 1644.0 -1.5Q1499 -32 1274 -32ZM871 134H1274Q1417 134 1515.0 144.0Q1613 154 1674.5 187.0Q1736 220 1768.5 287.0Q1801 354 1813.0 466.0Q1825 578 1825 748V788Q1825 964 1813.0 1078.0Q1801 1192 1768.5 1258.0Q1736 1324 1674.5 1354.5Q1613 1385 1515.0 1393.5Q1417 1402 1274 1402H871Q728 1402 630.0 1393.5Q532 1385 470.5 1354.5Q409 1324 376.5 1258.0Q344 1192 332.0 1078.0Q320 964 320 788V748Q320 578 332.0 466.0Q344 354 376.5 287.0Q409 220 470.5 187.0Q532 154 630.0 144.0Q728 134 871 134Z" />
    <path fill="currentColor" transform={`translate(109.201,29.415) ${scale}`} d="M192 0V1536H392L1935 237H1937V1536H2129V0H1929L386 1310H384V0Z" />
    <path fill="currentColor" transform={`translate(144.331,29.415) ${scale}`} d="M192 0V1536H1700V1376H384V160H1728V0Z" />
    <path fill="#bba17d" d="M153.564 18.357H165.033L162.994 21.484H151.525Z" />
  </>;
}

/** Approved ONE logo (January 2027). Letters take the text color, the gold follows the theme. viewBox 0 0 165.7 38. */
export function OneLogo() {
  return <>
    <path fill="#bba17d" d="M0 38 23 0 46 38H37L23 12 9 38Z M18 31 26 19 28 23 23 31Z" />
    <path className={c("oneGold")} d="M61.4 2H62.6V38H61.4Z" />
    <OneLetters />
  </>;
}
/** The three letters alone, as tall as the capitals around them. */
export const OneWord = () => <svg className={c("oneWord")} viewBox="77.8 10.02 87.9 19.8" role="img" aria-label="ONE"><OneLetters /></svg>;
export const OneMark = () => <svg className={c("oneMark")} viewBox="0 0 165.7 38" role="img" aria-label="ONE"><OneLogo /></svg>;
export const AlvoMark = () => <svg className={c("alvoMark")} viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6" fill="none" strokeWidth="5" /></svg>;

/* The drawings use the "Margin" example: 120,000 − 7,500 − 4,000 = 108,500. Keep the three in step. */
const reported = 120000, credit = 7500, invoice = 4000;
const real = reported - credit - invoice;

function Sheet({ x, y, width, height, title, value }: { x: number; y: number; width: number; height: number; title: string; value: string }) {
  return <g transform={`translate(${x} ${y})`}>
    <path className={c("paper")} d={`M8 0H${width - 22}L${width} 22V${height - 8}a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8V8a8 8 0 0 1 8-8z`} />
    <path className={c("fold")} d={`M${width - 22} 0V22H${width}`} />
    <text x="16" y="31" className={c("t1")}>{title}</text>
    {[50, 64].map((line, index) => <path key={line} className={c("rule")} d={`M16 ${line}H${width - 16 - index * 26}`} />)}
    <text x="16" y={height - 24} className={c("t2")}>{value}</text>
  </g>;
}

function Frame({ children, label, good = false }: { children: React.ReactNode; label: string; good?: boolean }) {
  return <svg className={c(good ? "draw good" : "draw")} viewBox="0 0 360 224" role="img" aria-label={label}>{children}</svg>;
}

export function ChooseDrawing({ locale }: { locale: Locale }) {
  const L = say(locale);
  return <Frame label={L("Un raport cu o cifră încercuită", "A report with one number circled")}>
    <Sheet x={92} y={32} width={176} height={160} title={L("Raport", "Report")} value={amount(reported, locale)} />
    <path className={c("loop")} d="M232 144C190 124 98 130 88 160c-8 26 70 34 120 28 46-6 58-28 36-42-12-8-30-11-48-11" />
    <text x="278" y="160" className={c("ask")}>?</text>
  </Frame>;
}

export function CompareDrawing({ locale }: { locale: Locale }) {
  const L = say(locale);
  return <Frame label={L(`Două fișiere cu cifre diferite: ${amount(reported, locale)} și ${amount(real, locale)}`, `Two files with different numbers: ${amount(reported, locale)} and ${amount(real, locale)}`)}>
    <Sheet x={20} y={32} width={150} height={160} title={L("Raport", "Report")} value={amount(reported, locale)} />
    <Sheet x={190} y={32} width={150} height={160} title={L("Contabilitate", "Accounting")} value={amount(real, locale)} />
    <circle cx="180" cy="116" r="25" className={c("rust")} /><path d="M169 110h22M169 122h22M187 102l-14 28" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
  </Frame>;
}

export function AnswerDrawing({ locale }: { locale: Locale }) {
  const L = say(locale);
  const slips = [[L("Notă de credit", "Credit note"), credit], [L("Factură", "Invoice"), invoice]] as const;
  return <Frame good label={L(`Două documente explică diferența, iar cifra corectă este ${amount(real, locale)}`, `Two documents explain the difference, and the right number is ${amount(real, locale)}`)}>
    {slips.map(([name, value], index) => <g key={name} transform={`translate(18 ${36 + index * 82})`}>
      <path className={c("link")} d={index ? "M136 35C168 35 168 6 196 6" : "M136 35C168 35 168 62 196 62"} />
      <rect className={c("paper")} width="138" height="70" rx="8" /><text x="14" y="28" className={c("t1")}>{name}</text><text x="14" y="55" className={c("t3")}>−{amount(value, locale)}</text>
    </g>)}
    <Sheet x={196} y={32} width={148} height={160} title={L("Corect", "Correct")} value={amount(real, locale)} />
    <circle cx="336" cy="186" r="20" fill="#2b9466" /><path d="M327 186l6.5 6.5 12-13" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
  </Frame>;
}

export function AskDrawing({ locale }: { locale: Locale }) {
  const L = say(locale);
  return <Frame label={L("O întrebare și răspunsul ei, cu documentul alături", "A question and its answer, with the document beside it")}>
    <path fill="#e0ac4e" d="M112 28H322a18 18 0 0 1 18 18V96L322 82H112a18 18 0 0 1-18-18V46a18 18 0 0 1 18-18z" />
    <text x="116" y="61" fontSize="17" fontWeight="600" fill="#1d1810">{L("De unde vine diferența?", "Why the difference?")}</text>
    <path fill="#1c1b19" d="M38 106H250a18 18 0 0 1 18 18V178a18 18 0 0 1-18 18H38l-18 12V124a18 18 0 0 1 18-18z" />
    <text x="42" y="140" fontSize="17" fontWeight="600" fill="#f3f1ea">{L("Lipsește o notă", "A credit note")}</text><text x="42" y="163" fontSize="17" fontWeight="600" fill="#f3f1ea">{L("de credit.", "is missing.")}</text>
    <circle cx="51" cy="181" r="6" fill="#5fbf94" /><path className={c("rule")} d="M66 181H150" />
    <g transform="translate(244 128)"><path className={c("paper")} d="M8 0H74L96 22V72a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8V8a8 8 0 0 1 8-8z" /><path className={c("fold")} d="M74 0V22H96" /><path className={c("rule")} d="M14 26H58M14 38H76" /><text x="14" y="65" className={c("t3")}>−{amount(credit, locale)}</text></g>
  </Frame>;
}

/** Guarantee as a coin cut in two: the first half is paid at the start, the second only if a difference is found. */
export function HalvesDrawing({ locale }: { locale: Locale }) {
  const L = say(locale);
  const half = amount(fees.audit / 2, locale);
  return <svg className={c("coin")} viewBox="0 0 272 182" role="img" aria-label={L(`${half} lei la început, ${half} lei doar dacă găsim o diferență`, `${half} RON at the start, ${half} RON only if we find a difference`)}>
    <path d="M122 4V136A66 66 0 0 1 122 4z" fill="#161514" /><path d="M134 5V135A65 65 0 0 0 134 5z" fill="none" stroke="#161514" strokeWidth="2.4" strokeDasharray="6 5" />
    <text x="91" y="76" textAnchor="middle" fontSize="17" fontWeight="700" fill="#f0d9a6">{half}</text><text x="166" y="76" textAnchor="middle" fontSize="17" fontWeight="700" fill="#161514">{half}</text>
    <text x="118" y="158" textAnchor="end" fontSize="15" fontWeight="500" fill="#24211e">{L("la început", "at the start")}</text><text x="138" y="158" fontSize="15" fontWeight="500" fill="#24211e">{L("doar dacă găsim", "only if we find")}</text><text x="138" y="177" fontSize="15" fontWeight="500" fill="#24211e">{L("o diferență", "a difference")}</text>
  </svg>;
}
