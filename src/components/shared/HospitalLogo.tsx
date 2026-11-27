interface HospitalLogoProps {
  className?: string;
}

/**
 * Circular Gani Hospital brand crest (deep navy circle, stylized G with medical cross, red accent).
 */
export default function HospitalLogo({ className = "w-11 h-11" }: HospitalLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="30" fill="#1B3C87" stroke="#E8EDF7" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="24" stroke="white" strokeOpacity="0.25" strokeWidth="1" />
      {/* Stylized G */}
      <path
        d="M42.5 23.5C39.8 19.6 35.4 17.5 30.5 17.8C22.8 18.3 17 24.7 17.3 32.4C17.6 40 24 46 31.8 46C38.6 46 44.3 41.3 45.6 34.8H32.5"
        stroke="white"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Medical Cross */}
      <rect x="28.5" y="25" width="3.6" height="10.5" rx="1" fill="#D42B2B" />
      <rect x="25.05" y="28.45" width="10.5" height="3.6" rx="1" fill="#D42B2B" />
    </svg>
  );
}
