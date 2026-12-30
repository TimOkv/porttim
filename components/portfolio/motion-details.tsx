import s from "./portfolio.module.css";

// Small illustrations for archived work. No real student work or messages.
const prints: Record<string, React.ReactNode> = {
  "web-quest": (
    <>
      <path d="M-5 75 29 11l15 34L75 4l29 43 23-19v60H0" fill="#867cd4" />
      <path d="M-7 58Q23 29 53 57T129 41V84H-5" fill="#333183" />
      <path
        d="M1 71Q44 77 57 57T91 39"
        stroke="#fff499"
        strokeWidth="3"
        strokeDasharray="4 5"
        fill="none"
      />
      <path d="M91 39V13" stroke="#261d52" strokeWidth="3" />
      <path d="M92 13h20l-7 6 7 6H92Z" fill="#fff88b" />
      <circle cx="23" cy="23" r="9" fill="#ffdb83" />
    </>
  ),
  "webinar-landing": (
    <g transform="rotate(-9 60 40)">
      <rect x="11" y="12" width="98" height="56" rx="5" fill="#301815" />
      <path d="M16 21h88v42H16" fill="#fff1df" />
      <circle cx="18" cy="17" r="1.5" fill="#f3ae88" />
      <path d="M23 32h33M23 39h24" stroke="#301815" strokeWidth="4" />
      <rect x="23" y="49" width="26" height="7" rx="3" fill="#ee6d35" />
      <circle cx="81" cy="42" r="17" fill="#ff8e52" />
      <path d="M77 34 89 42 77 50Z" fill="#301815" />
    </g>
  ),
  "card-agent": (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={"rotate(" + (i * 18 - 18) + " 60 78)"}>
          <rect
            x="38"
            y="10"
            width="46"
            height="60"
            rx="5"
            fill={["#ffbe80", "#aca6e9", "#f6f7ed"][i]}
            stroke="#31312e"
            strokeWidth="2"
          />
          <path
            d="M45 46H77M45 52H77M45 58H64"
            stroke="#343631"
            strokeWidth="2.5"
          />
          <path
            d="M60 14Q60 28 75 28 60 28 60 42 60 28 45 28 60 28 60 14"
            fill="#32322e"
          />
        </g>
      ))}
    </>
  ),
  "lead-bot-parser": (
    <>
      <rect x="14" y="11" width="59" height="25" rx="11" fill="white" />
      <path d="M14 24V40L28 34" fill="white" />
      <path
        d="M27 24h34"
        stroke="#377ca5"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="1 9"
      />
      <rect x="44" y="42" width="63" height="26" rx="11" fill="#155c93" />
      <path d="M107 53V73L87 64" fill="#155c93" />
      <path d="M67 54l6 6 12-12" fill="none" stroke="#f0ff95" strokeWidth="3" />
    </>
  ),
  "web-to-sheets": (
    <g transform="rotate(-7 60 40)">
      <rect x="12" y="10" width="96" height="60" rx="5" fill="#235937" />
      <path d="M15 24h90v43H15Z" fill="white" />
      <path d="M15 38h90v15H15Z" fill="#91e4aa" />
      <path
        d="M15 38H105M15 53H105M41 24V67M79 24V67"
        stroke="#235937"
        strokeWidth="1.6"
      />
      <path d="M85 45l4 4 9-8" stroke="#173921" fill="none" strokeWidth="3" />
    </g>
  ),
  "service-sync": (
    <>
      <path
        d="M18 45A20 20 0 0 1 54 28L70 53A19 19 0 1 0 67 31L49 55A19 19 0 0 1 18 45Z"
        fill="none"
        stroke="#c5ff87"
        strokeWidth="7"
      />
      <path
        d="m8 37 10 14 12-15M87 44l12-15 11 15"
        fill="none"
        stroke="#f1ffe2"
        strokeWidth="5"
      />
    </>
  ),
};

export function Artwork({ id }: { id: string }) {
  return (
    <span className={s.thumbnail} data-project={id} aria-hidden="true">
      <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice">
        {prints[id]}
      </svg>
    </span>
  );
}
