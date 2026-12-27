import { useWords } from '@/Language';
import { Piece } from './Piece';
export function Poster() {
  const { word } = useWords();

  return (
    <svg
      className="art"
      viewBox="0 0 572 690"
      preserveAspectRatio="xMidYMid meet"
      role="group"
      aria-label={word('A poster with a wrestling mask')}
    >
      <defs>
        <clipPath id="sheet">
          <path d="M0 0h572v690H0z" />
        </clipPath>
      </defs>
      <Piece part="poster.0">
        <path d="M0 0h572v690H0z" />
      </Piece>
      <Piece part="poster.1">
        <path
          clipPath="url(#sheet)"
          d="M286 300L1042.2 375.9L1012.9 521.7zM286 300L955.6 659.5L872.8 783.0zM286 300L767.1 888.4L643.3 970.8zM286 300L505.3 1027.7L359.4 1056.4zM286 300L210.1 1056.2L64.3 1026.9zM286 300L-73.5 969.6L-197.0 886.8zM286 300L-302.4 781.1L-384.8 657.3zM286 300L-441.7 519.3L-470.4 373.4zM286 300L-470.2 224.1L-440.9 78.3zM286 300L-383.6 -59.5L-300.8 -183.0zM286 300L-195.1 -288.4L-71.3 -370.8zM286 300L66.7 -427.7L212.6 -456.4zM286 300L361.9 -456.2L507.7 -426.9zM286 300L645.5 -369.6L769.0 -286.8zM286 300L874.4 -181.1L956.8 -57.3zM286 300L1013.7 80.7L1042.4 226.6z"
        />
      </Piece>
      <Piece part="poster.2">
        <path d="M286 44C402 44 466 128 466 246c0 92-24 166-66 222-18 24-30 46-34 78H206c-4-32-16-54-34-78-42-56-66-130-66-222C106 128 170 44 286 44z" />
      </Piece>
      <Piece part="poster.3">
        <path d="M166 96C126 134 106 186 106 246c0 92 24 166 66 222 18 24 30 46 34 78h26c-6-52-22-86-44-122-26-44-40-98-40-160 0-66 6-122 18-168z" />
        <g transform="matrix(-1 0 0 1 572 0)">
          <path d="M166 96C126 134 106 186 106 246c0 92 24 166 66 222 18 24 30 46 34 78h26c-6-52-22-86-44-122-26-44-40-98-40-160 0-66 6-122 18-168z" />
        </g>
      </Piece>
      <Piece part="poster.4">
        <path d="M272 286c-10-44-34-70-66-84 6-22 2-46-12-70-4 30-16 50-36 64 2-14 0-28-6-42-14 40-24 82-22 124 2 50 24 82 62 88 40 6 70-18 80-80z" />
        <path d="M286 392c-26 0-44 8-60 24-18 2-34-4-48-18 8 34 22 62 42 86 2-12 8-20 18-24 12 16 28 24 48 24z" />
        <g transform="matrix(-1 0 0 1 572 0)">
          <path d="M272 286c-10-44-34-70-66-84 6-22 2-46-12-70-4 30-16 50-36 64 2-14 0-28-6-42-14 40-24 82-22 124 2 50 24 82 62 88 40 6 70-18 80-80z" />
          <path d="M286 392c-26 0-44 8-60 24-18 2-34-4-48-18 8 34 22 62 42 86 2-12 8-20 18-24 12 16 28 24 48 24z" />
        </g>
      </Piece>
      <Piece part="poster.5">
        <path d="M270 292c-26-46-66-66-122-62 0 62 22 96 62 98 32 2 52-12 60-36z" />
        <g transform="matrix(-1 0 0 1 572 0)">
          <path d="M270 292c-26-46-66-66-122-62 0 62 22 96 62 98 32 2 52-12 60-36z" />
        </g>
        <path d="M286 402c46 0 74 18 74 44s-28 46-74 46-74-20-74-46 28-44 74-44z" />
        <path d="M286 312c18 16 28 34 28 48 0 12-12 18-28 18s-28-6-28-18c0-14 10-32 28-48z" />
      </Piece>
      <Piece part="poster.6">
        <path d="M250 288c-20-28-48-42-84-42 4 40 18 62 44 64 20 2 34-6 40-22zM270 350c2 8 6 12 12 14v-22c-6 0-10 4-12 8z" />
        <g transform="matrix(-1 0 0 1 572 0)">
          <path d="M250 288c-20-28-48-42-84-42 4 40 18 62 44 64 20 2 34-6 40-22zM270 350c2 8 6 12 12 14v-22c-6 0-10 4-12 8z" />
        </g>
        <path d="M286 420c36 0 56 10 56 26s-20 28-56 28-56-12-56-28 20-26 56-26z" />
      </Piece>
      <Piece part="poster.7">
        <path d="M286.0 88.0L300.7 125.8L341.2 128.1L309.8 153.7L320.1 192.9L286.0 171.0L251.9 192.9L262.2 153.7L230.8 128.1L271.3 125.8z" />
      </Piece>
      <Piece part="poster.8">
        <text
          x="286"
          y="664"
          textAnchor="middle"
          fontSize="158"
          fontWeight="900"
          letterSpacing="-9"
        >
          LUCHA
        </text>
      </Piece>
      <Piece part="poster.9">
        <text x="26" y="44" fontSize="17" fontWeight="650">
          {word('Friday, 9 pm')}
        </text>
        <text x="546" y="44" textAnchor="end" fontSize="17" fontWeight="650">
          {word('Three falls')}
        </text>
      </Piece>
    </svg>
  );
}
