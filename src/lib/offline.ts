export const OFFLINE_ACTIVITIES = [
  {
    id: "plate",
    title: "Trace a plate and colour",
    divisions: [3, 6, 8],
    materials: "A plate, paper, a pencil and crayons",
    steps: [
      "Trace around a plate to draw three circles. Each circle is one whole.",
      "Ask a grown-up to help mark equal pieces: 3 in one circle, 6 in the next, and 8 in the last.",
      "Colour one piece in each circle. You made one third, one sixth and one eighth!",
    ],
    together: "Help mark equal slices from the centre. Compare the coloured pieces: more equal pieces in the same-sized whole means each piece is smaller. No cutting needed.",
  },
  {
    id: "square",
    title: "Make a square of quarters",
    divisions: [4],
    materials: "Chalk, or a stick and a clear patch of ground",
    steps: [
      "With a grown-up, draw a big square on safe, clear ground.",
      "Draw one line down the middle and one across the middle. Make 4 equal squares.",
      "Colour or mark one quarter, then another. Count the quarters. All 4 make one whole!",
    ],
    together: "Keep the outside square visible. Point to 1 quarter, then 2, then 3. Add the last quarter to show that four equal quarters make the whole.",
  },
] as const;