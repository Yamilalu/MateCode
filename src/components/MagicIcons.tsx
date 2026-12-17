interface IconProps {
  size?: number;
}

/** Destello minimalista para detalles editoriales */
export function SparkleIcon({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9L12 3z" />
    </svg>
  );
}

/** Cuaderno / Agenda minimalista */
export function BookIcon({ size = 20 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="3" width="14" height="18" rx="2.5" />
      <path d="M9 8h6" />
      <path d="M9 12h6" />
      <path d="M9 16h4" />
    </svg>
  );
}

/** Lápiz fino para crear o editar */
export function QuillIcon({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  );
}

/** Sobre minimalista para envío de resumen por correo */
export function EnvelopeIcon({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M3.5 7.5l8.5 5.5 8.5-5.5" />
    </svg>
  );
}

/** Círculo con tilde para completar tarea o guardar cambios */
export function CheckSealIcon({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 12.4l2.3 2.3 4.7-5" />
    </svg>
  );
}

/** Papelera minimalista */
export function TrashIcon({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 7h16" />
      <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
      <path d="M6.5 7l1 12.5A1.5 1.5 0 0 0 9 21h6a1.5 1.5 0 0 0 1.5-1.5L17.5 7" />
    </svg>
  );
}

/** Ícono oficial de Google en SVG limpio */
export function GoogleIcon({ size = 18 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M12 5.04c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.75 14.97 1 12 1 7.39 1 3.41 3.65 1.49 7.51l3.68 2.86C6.04 7.75 8.77 5.04 12 5.04z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.52-1.14 2.82-2.4 3.68l3.71 2.88c2.17-2 3.71-4.94 3.71-8.8z"
      />
      <path
        fill="#FBBC05"
        d="M5.17 14.63A6.96 6.96 0 0 1 4.8 12c0-.91.16-1.79.37-2.63L1.49 6.51A11.96 11.96 0 0 0 0 12c0 1.94.46 3.77 1.49 5.49l3.68-2.86z"
      />
      <path
        fill="#34A853"
        d="M12 23c3.24 0 5.95-1.08 7.94-2.93l-3.71-2.88c-1.08.72-2.45 1.16-4.23 1.16-3.23 0-5.96-2.71-6.83-6.33l-3.68 2.86C3.41 20.35 7.39 23 12 23z"
      />
    </svg>
  );
}

/** Divisor sutil editorial */
export function MagicDivider({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={`editorial-divider ${dark ? "editorial-divider--muted" : ""}`}
      aria-hidden="true"
    >
      <SparkleIcon size={13} />
    </div>
  );
}
