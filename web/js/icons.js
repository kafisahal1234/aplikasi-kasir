const P = {
 "home": "<path d=\"M3 11l9-8 9 8v10h-6v-6H9v6H3z\"/>",
 "cart": "<path d=\"M3 4h2l2.5 11h11l2-8H6\"/><circle cx=\"9\" cy=\"20\" r=\"1.5\"/><circle cx=\"17\" cy=\"20\" r=\"1.5\"/>",
 "mic": "<rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 11a7 7 0 0014 0M12 18v3\"/>",
 "box": "<path d=\"M3 7l9-4 9 4v10l-9 4-9-4z\"/><path d=\"M3 7l9 4 9-4M12 11v10\"/>",
 "user": "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c1-5 15-5 16 0\"/>",
 "basket": "<path d=\"M3 9h18l-2 11H5z\"/><path d=\"M8 9l4-5 4 5\"/>",
 "shop": "<path d=\"M4 10v10h16V10M3 10l2-6h14l2 6z\"/><path d=\"M9 20v-6h6v6\"/>",
 "pot": "<path d=\"M5 10h14v7a3 3 0 01-3 3H8a3 3 0 01-3-3zM3 10h18M9 6h6\"/>",
 "food": "<path d=\"M7 3v18M4 3v6a3 3 0 006 0V3M17 21V3c-3 2-4 6-3 10h3\"/>",
 "wash": "<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"2\"/><circle cx=\"12\" cy=\"13\" r=\"5\"/><path d=\"M7 6h3\"/>",
 "cal": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/>",
 "dots": "<circle cx=\"5\" cy=\"12\" r=\"1.5\"/><circle cx=\"12\" cy=\"12\" r=\"1.5\"/><circle cx=\"19\" cy=\"12\" r=\"1.5\"/>",
 "book": "<path d=\"M5 4h14v16H7a2 2 0 01-2-2z\"/><path d=\"M9 8h6M9 12h6\"/>",
 "truck": "<path d=\"M2 6h11v10H2zM13 10h5l3 3v3h-8z\"/><circle cx=\"6\" cy=\"18\" r=\"2\"/><circle cx=\"17\" cy=\"18\" r=\"2\"/>",
 "cash": "<rect x=\"2\" y=\"6\" width=\"20\" height=\"12\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>",
 "chart": "<path d=\"M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3\"/>",
 "help": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9.5 9a2.5 2.5 0 115 0c0 2-2.500 2-2.500 4M12 17v.5\"/>",
 "scan": "<path d=\"M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8v8M12 8v8M16 8v8\"/>",
 "check": "<path d=\"M5 13l4 4 10-11\"/>",
 "back": "<path d=\"M15 5l-7 7 7 7\"/>"
};
export const ikon = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
