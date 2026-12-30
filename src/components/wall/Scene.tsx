import { useWords } from '@/Language';
import { Piece } from './Piece';
export function Scene() {
  const { word } = useWords();

  return (
    <svg
      className="art"
      viewBox="0 0 572 690"
      preserveAspectRatio="xMidYMid slice"
      role="group"
      aria-label={word('A living room')}
    >
      <Piece part="scene.0">
        <path d="M0 0h572v500H0z" />
      </Piece>
      <Piece part="scene.2">
        <path d="M0 500h572v190H0z" />
      </Piece>
      <Piece part="scene.1">
        <path d="M0 478h572v24H0z" />
      </Piece>
      <Piece part="scene.10">
        <path d="M38 66h196v262H38zM282 92h128v164H282z" />
      </Piece>
      <Piece part="scene.8">
        <path d="M50 78h80v114H50zM142 78h80v114h-80zM50 204h80v112H50zM142 204h80v112h-80z" />
      </Piece>
      <Piece part="scene.9">
        <path d="M50 262a92 92 0 0 1 80-40v94H50zM142 224a92 92 0 0 1 80 80v12h-80z" />
      </Piece>
      <Piece part="scene.11">
        <path d="M296 106h100v136H296z" />
      </Piece>
      <Piece part="scene.12">
        <path d="M346 122a34 34 0 0 1 34 34c0 26-18 32-18 56h-32c0-24-18-30-18-56a34 34 0 0 1 34-34zM326 220h40v8h-40z" />
      </Piece>
      <Piece part="scene.3">
        <path d="M286 566c150 0 256 24 256 58s-106 58-256 58S30 658 30 624s106-58 256-58z" />
      </Piece>
      <Piece part="scene.4">
        <path
          fillRule="evenodd"
          d="M286 580c124 0 210 18 210 44s-86 44-210 44-210-18-210-44 86-44 210-44zm0 14c-108 0-180 12-180 30s72 30 180 30 180-12 180-30-72-30-180-30z"
        />
        <path d="M286 606l50 18-50 18-50-18zM392 612l34 12-34 12-34-12zM180 612l34 12-34 12-34-12z" />
      </Piece>
      <Piece part="scene.16">
        <path d="M126 556h12l-6 42h-8zM434 556h12l2 42h-8zM478 236h8v336h-8z" />
        <path d="M446 566q36-10 72 0v10h-72z" />
      </Piece>
      <Piece part="scene.6">
        <path d="M128 372q0-30 30-30h256q30 0 30 30v110H128z" />
        <path d="M116 520h340v40H116z" />
      </Piece>
      <Piece part="scene.5">
        <path d="M146 384q0-20 20-20h112v110H146zM294 364h112q20 0 20 20v90H294zM130 470h312v56H130z" />
        <path d="M92 446q0-26 27-26t27 26v112h-40q-14 0-14-14zM426 446q0-26 27-26t27 26v98q0 14-14 14h-40z" />
      </Piece>
      <Piece part="scene.7">
        <path d="M160 398l66-14 16 74-66 14zM344 380l70 18-18 72-70-18z" />
      </Piece>
      <Piece part="scene.13">
        <path d="M446 146h72l34 100H412z" />
      </Piece>
      <Piece part="scene.14">
        <path
          transform="translate(46 502) rotate(-34) scale(1)"
          d="M0 0C-26-34-26-84 0-128 26-84 26-34 0 0z"
        />
        <path
          transform="translate(46 502) rotate(28) scale(1.05)"
          d="M0 0C-26-34-26-84 0-128 26-84 26-34 0 0z"
        />
        <path
          transform="translate(46 502) rotate(-6) scale(1.38)"
          d="M0 0C-26-34-26-84 0-128 26-84 26-34 0 0z"
        />
        <path
          transform="translate(46 502) rotate(-66) scale(0.78)"
          d="M0 0C-26-34-26-84 0-128 26-84 26-34 0 0z"
        />
        <path
          transform="translate(46 502) rotate(58) scale(0.8)"
          d="M0 0C-26-34-26-84 0-128 26-84 26-34 0 0z"
        />
      </Piece>
      <Piece part="scene.15">
        <path d="M2 494h88l-12 84q-2 10-12 10H26q-10 0-12-10z" />
      </Piece>
    </svg>
  );
}
