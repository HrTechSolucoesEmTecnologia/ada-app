import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement>;

function Base({ children, ...props }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const IconeEnviar = (p: Props) => (
  <Base {...p}>
    <path d="M12 19V5M5 12l7-7 7 7" />
  </Base>
);
export const IconeParar = (p: Props) => (
  <Base {...p}>
    <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />
  </Base>
);
export const IconeMais = (p: Props) => (
  <Base {...p}>
    <path d="M12 5v14M5 12h14" />
  </Base>
);
export const IconeLixeira = (p: Props) => (
  <Base {...p}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
  </Base>
);
export const IconeCopiar = (p: Props) => (
  <Base {...p}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V5a2 2 0 0 1 2-2h8" />
  </Base>
);
export const IconeCheck = (p: Props) => (
  <Base {...p}>
    <path d="M5 12l5 5L20 7" />
  </Base>
);
export const IconeRepetir = (p: Props) => (
  <Base {...p}>
    <path d="M4 4v6h6M20 20v-6h-6" />
    <path d="M20 10a8 8 0 0 0-14.3-4.3L4 10M4 14a8 8 0 0 0 14.3 4.3L20 14" />
  </Base>
);
export const IconeMenu = (p: Props) => (
  <Base {...p}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </Base>
);
export const IconeFechar = (p: Props) => (
  <Base {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Base>
);
export const IconeFerramenta = (p: Props) => (
  <Base {...p}>
    <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z" />
  </Base>
);

export function LogoAda({ tamanho = 32 }: { tamanho?: number }) {
  return (
    <span
      className="gradiente-ada inline-flex shrink-0 items-center justify-center rounded-xl font-semibold text-white shadow-sm"
      style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.45 }}
      aria-hidden="true"
    >
      A
    </span>
  );
}
