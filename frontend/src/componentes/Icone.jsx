// Ícones SVG da aplicação, desenhados inline (sem imagens nem biblioteca externa).
// Uso: <Icone nome="haltere" className="btn__icone" />

const ICONES = {
  haltere: <path d="M6.5 7.5v9M17.5 7.5v9M3.5 10v4M20.5 10v4M6.5 12h11" />,
  mais: <path d="M12 5v14M5 12h14" strokeWidth="2.2" />,
  voltar: <path d="M19 12H5M12 19l-7-7 7-7" />,
  vazio: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" strokeWidth="1.5" />
      <path d="M3 10h18M7.5 14.5h6" strokeWidth="1.5" />
    </>
  ),
  lixeira: <path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 13h11l1-13M9 7V4h6v3" />,
  repetir: (
    <>
      <path d="M17 2l4 4-4 4M21 6H7a4 4 0 0 0-4 4v1" />
      <path d="M7 22l-4-4 4-4M3 18h14a4 4 0 0 0 4-4v-1" />
    </>
  ),
  descanso: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" strokeWidth="1.8" />,
  cardio: <path d="M2 12h4l2.5-7 4 14L15 12h7" />,
  editar: <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4" />,
  seta: <path d="M9 6l6 6-6 6" />,
  calendario: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  serie: <path d="M4 18V9M10 18V5M16 18v-6M20 18H3" />,
};

export default function Icone({ nome, className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONES[nome]}
    </svg>
  );
}
