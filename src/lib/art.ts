/* Drawings made of code, each about something else. Every shape asks the wall for its color through a named part, so a drawing is a real test of the set. */
/* part: [row (0,1,2 or gray), tone]. 'home' is the exact color of that row */
export const PARTS = {
  poster: [
    ['Paper', 1, 'home'],
    ['Rays', 1, 200],
    ['Mask', 0, 'home'],
    ['Side panels', 0, 700],
    ['Flames', 2, 'home'],
    ['Trim', 'gray', 50],
    ['Eyes and mouth', 'gray', 950],
    ['Star', 1, 'home'],
    ['Lettering', 2, 900],
    ['Small print', 2, 900],
  ],
  scene: [
    ['Wall', 2, 'home'],
    ['Skirting', 2, 900],
    ['Floor', 0, 900],
    ['Rug', 0, 'home'],
    ['Rug pattern', 1, 200],
    ['Sofa', 1, 'home'],
    ['Sofa shade', 1, 600],
    ['Cushions', 0, 400],
    ['Window light', 1, 100],
    ['Low sun', 0, 300],
    ['Frames', 'gray', 50],
    ['Picture', 0, 600],
    ['Picture shape', 1, 300],
    ['Lampshade', 'gray', 100],
    ['Plant', 2, 300],
    ['Pot', 0, 700],
    ['Legs', 'gray', 950],
  ],
} as const;
export const SERIES = ['Jazz', 'Dub', 'Salsa', 'Punk', 'Disco', 'Folk', 'Techno', 'Opera'];
