import { site } from "@/data/content";

interface SocialIconsProps {
  className?: string;
}

/**
 * Reusable social links row (Instagram & WhatsApp only) matching
 * the reference size (30px), spacing, white fill, and #e7161c hover state.
 */
export function SocialIcons({ className = "" }: SocialIconsProps) {
  const whatsappHref = `https://wa.me/${site.whatsappNumber}`;

  return (
    <div
      className={`inline-flex items-center justify-center gap-4 ${className}`}
      role="navigation"
      aria-label="Social media links"
    >
      <a
        href={site.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Bakr Hussein on Instagram"
        className="inline-flex items-center justify-center text-white hover:text-[#e7161c] transition-colors duration-300 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#e7161c] rounded"
      >
        <svg
          viewBox="0 0 420 419.997"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[26px] h-[26px] sm:w-[30px] sm:h-[30px] fill-current"
          aria-hidden="true"
        >
          <path
            d="M388.818,146.28a24.3,24.3,0,1,1-24.295-24.295A24.3,24.3,0,0,1,388.818,146.28ZM466,256l-0.005.306-1.38,88.105a121.58,121.58,0,0,1-120.2,120.2L256,466l-0.306-.006-88.105-1.376a121.586,121.586,0,0,1-120.206-120.2L46,256l0.006-.306,1.376-88.108a121.59,121.59,0,0,1,120.206-120.2L256,46l0.306,0.006,88.105,1.376a121.584,121.584,0,0,1,120.2,120.2Zm-39.112,0-1.374-87.8A82.654,82.654,0,0,0,343.8,86.485L256,85.114l-87.8,1.371A82.658,82.658,0,0,0,86.484,168.2L85.113,256l1.371,87.8A82.655,82.655,0,0,0,168.2,425.515l87.8,1.371,87.8-1.371A82.651,82.651,0,0,0,425.514,343.8Zm-63.048,0A107.841,107.841,0,1,1,256,148.159,107.962,107.962,0,0,1,363.84,256Zm-39.107,0A68.734,68.734,0,1,0,256,324.734,68.812,68.812,0,0,0,324.732,256Z"
            transform="translate(-46 -46.001)"
          />
        </svg>
      </a>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact Bakr Hussein on WhatsApp"
        className="inline-flex items-center justify-center text-white hover:text-[#e7161c] transition-colors duration-300 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#e7161c] rounded"
      >
        <svg
          viewBox="2.2 2.2 27.6 27.6"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[26px] h-[26px] sm:w-[30px] sm:h-[30px] fill-current"
          aria-hidden="true"
        >
          <path d="M16.002 2.667C8.638 2.667 2.667 8.638 2.667 16c0 2.348.613 4.642 1.778 6.663L2.558 29.55l7.049-1.849A13.28 13.28 0 0 0 16.002 29.333c7.363 0 13.333-5.97 13.333-13.333S23.365 2.667 16.002 2.667zm0 24.426c-2.066 0-4.092-.555-5.859-1.605l-.42-.249-4.183 1.097 1.116-4.078-.274-.436A11.042 11.042 0 0 1 4.907 16c0-6.118 4.977-11.094 11.095-11.094 6.117 0 11.094 4.976 11.094 11.094 0 6.117-4.977 11.093-11.094 11.093zm6.085-8.308c-.333-.167-1.972-.973-2.278-1.084-.306-.112-.528-.167-.751.167-.222.333-.861 1.084-1.056 1.307-.195.222-.389.25-.723.083-.333-.167-1.407-.519-2.681-1.655-.991-.884-1.66-1.976-1.855-2.31-.194-.333-.021-.513.146-.68.15-.15.333-.389.5-.584.167-.194.222-.333.333-.555.111-.223.056-.417-.028-.584-.083-.167-.75-1.807-1.028-2.474-.271-.651-.546-.563-.751-.573l-.64-.011c-.222 0-.583.083-.889.417-.306.334-1.167 1.14-1.167 2.78 0 1.64 1.195 3.225 1.362 3.448.167.222 2.352 3.591 5.697 5.035.796.344 1.417.549 1.901.703.799.254 1.526.218 2.101.132.641-.096 1.972-.806 2.25-1.584.278-.778.278-1.445.194-1.584-.083-.139-.305-.222-.639-.389z" />
        </svg>
      </a>
    </div>
  );
}
