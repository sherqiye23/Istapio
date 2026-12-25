export default function Flight() {
  return (
    <svg
      aria-hidden="true"
      className="!mt-0 pointer-events-none hidden lg:block absolute right-0 top-0 h-full w-[39%]"
      viewBox="0 0 440 360"
      fill="none"
    >
      <g stroke="#fff" strokeOpacity=".16">
        <circle cx="255" cy="175" r="145" />
        <circle cx="255" cy="175" r="194" />
        <circle cx="255" cy="175" r="245" />
      </g>
      <circle cx="260" cy="170" r="106" fill="#8fdfff" opacity=".16" />
      <path
        d="M-5 345C151 308 187 249 123 233S67 346 221 194"
        stroke="#98f8e4"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="6 10"
      />
      <g strokeLinejoin="round" strokeWidth="2">
        <path d="M118 133 363 65 268 250 219 186Z" fill="#fff" stroke="#fff" />
        <path
          d="m211 177 152-112-119 134-36 37Z"
          fill="#80edda"
          stroke="#80edda"
        />
        <path d="m208 236 36-37-17-15Z" fill="#2dbdb4" />
        <path d="m227 184 136-119-95 185Z" fill="#dbeaff" />
      </g>
      <path d="m114 68 6 17 17 6-17 6-6 17-6-17-17-6 17-6Z" fill="#ffcf68" />
      <path d="m362 221 5 14 14 5-14 5-5 14-5-14-14-5 14-5Z" fill="#86f6dc" />
      <circle cx="309" cy="302" r="7" fill="#ffa68b" />
      <circle cx="54" cy="175" r="5" fill="white" />
    </svg>
  );
}
