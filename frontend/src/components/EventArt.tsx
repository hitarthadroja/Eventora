export function EventArtwork() {
  return (
    <div
      className="event-art"
      aria-label="Illustration of a concert stage"
      role="img"
    >
      <svg
        viewBox="0 0 600 400"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="stageBg" x2="0.8" y2="1">
            <stop stopColor="#171b3d" />
            <stop offset="1" stopColor="#5145cd" />
          </linearGradient>

          <linearGradient id="beam" x2="0" y2="1">
            <stop
              stopColor="#e9dcff"
              stopOpacity=".85"
            />
            <stop
              offset="1"
              stopColor="#b6a5ff"
              stopOpacity="0"
            />
          </linearGradient>
        </defs>

        <rect
          width="600"
          height="400"
          fill="url(#stageBg)"
        />

        <circle
          cx="300"
          cy="170"
          r="115"
          fill="#7464ee"
          opacity=".35"
        />

        <path
          d="M80 35 L205 310 H0 Z
             M520 35 L600 310 H395 Z
             M205 35 L335 310 H170 Z
             M395 35 L430 310 H265 Z"
          fill="url(#beam)"
          opacity=".65"
        />

        <path
          d="M65 35H535 M65 46H535"
          stroke="#aaa6ff"
          strokeWidth="4"
        />

        {[90, 160, 230, 300, 370, 440, 510].map((x) => (
          <circle
            key={x}
            cx={x}
            cy="46"
            r="7"
            fill="#f9e7b0"
          />
        ))}

        <rect
          x="135"
          y="105"
          width="330"
          height="155"
          rx="12"
          fill="#22204f"
          stroke="#9e92ff"
          strokeWidth="3"
        />

        <path
          d="M155 210l55-45 45 35 60-65 55 58 75-48"
          fill="none"
          stroke="#a99cff"
          strokeWidth="5"
        />

        <path
          d="M100 260h400l35 35H65z"
          fill="#171b3d"
        />

        <path
          d="M0 350q60-45 120 0t120 0
             120 0 120 0 120 0v50H0z"
          fill="#10132c"
        />

        {[35, 100, 165, 230, 295, 360, 425, 490, 555].map(
          (x, i) => (
            <circle
              key={x}
              cx={x}
              cy={326 + (i % 2) * 14}
              r="19"
              fill="#10132c"
            />
          )
        )}
      </svg>
    </div>
  );
}