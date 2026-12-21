const ink = "#101021",
  paper = "#fff5de",
  metal = "#a6abca",
  hot = "#ff5316",
  lime = "#ceff00",
  pink = "#ff48b0",
  blue = "#165bff",
  violet = "#7846ff",
  aqua = "#45eafa",
  gold = "#ffcb18";
const path = (d: string, c = "none") =>
  '<path d="' + d + '" fill="' + c + '"/>';
const orb = (x: number, y: number, r: number, c: string) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
const rect = (x: number, y: number, w: number, h: number, c: string, r = 4) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  c +
  '"/>';
const star = (x: number, y: number, c = paper, s = 1) =>
  '<g transform="translate(' +
  x +
  " " +
  y +
  ") scale(" +
  s +
  ')">' +
  path("M0-14Q2-2 12 0Q2 2 0 14Q-2 2-12 0Q-2-2 0-14", c) +
  "</g>";
const eye = (x: number, y: number, c = paper) =>
  '<g class="mascot-eye">' +
  orb(x, y, 12, c) +
  orb(x + 1, y, 5, ink) +
  '<g stroke="none">' +
  orb(x + 4, y - 3, 2.6, paper) +
  "</g></g>";
const pair = (y: number, c = paper, gap = 15) =>
  eye(100 - gap, y, c) + eye(100 + gap, y, c);
const visor = (y: number, c = lime) =>
  rect(69, y - 12, 62, 26, ink, 10) +
  rect(82, y - 7, 10, 17, c) +
  rect(109, y - 7, 10, 17, c);
const vents = (x: number, y: number) =>
  path("M" + x + " " + y + "h17m-17 6h17m-17 6h11");
const bolts = (x: number, y: number) =>
  orb(x, y, 3, metal) + orb(200 - x, y, 3, metal);
const body = [
  // Owl on a silver crescent
  path("M133 16A85 85 0 1 1 17 130Q91 185 144 109Q170 62 133 16", metal) +
    path("M145 28Q202 109 111 155Q210 130 145 28", paper) +
    path("M43 166L62 108L51 35L96 57L140 35L133 97Q121 145 62 137Z", violet) +
    path("M44 147Q45 90 89 101L70 136Z", pink) +
    pair(82, lime, 20) +
    path("M91 97L109 97L100 110Z", hot) +
    path("M49 43L87 66M139 42L113 66M75 143l-3 9m13-8-3 9m18-14-2 8") +
    star(35, 104),
  // Goblin
  path("M65 76L9 47Q15 104 54 102Q99 159 146 102Q185 104 191 47L135 76", lime) +
    path(
      "M46 92Q38 42 82 46L76 21L102 36L122 16L126 43Q164 53 151 93L135 120H63Z",
      lime,
    ) +
    pair(78, paper, 23) +
    path("M66 98Q100 115 134 98L130 113H70Z", ink) +
    path("M69 105l4-16 9 18M118 107l9-18 4 16", paper) +
    path("M37 117H163L182 164H18Z", violet) +
    [0, 1, 2]
      .map((j) =>
        Array.from({ length: 8 }, (_, i) =>
          rect(42 + i * 15, 122 + j * 12, 10, 8, j === 2 ? pink : paper, 1),
        ).join(""),
      )
      .join("") +
    orb(36, 130, 12, lime) +
    orb(164, 130, 12, lime),
  // Lab tech
  path(
    "M51 136L21 100L40 99L11 70L43 65L26 28L76 44L98 10L114 44L155 21L147 55L183 63L156 91L177 116L140 142Z",
    aqua,
  ) +
    rect(48, 53, 104, 89, paper) +
    rect(58, 62, 84, 55, violet) +
    pair(85, lime, 17) +
    vents(110, 123) +
    path("M52 142H143L162 178H31Z", paper) +
    path("M91 143L99 170L109 143Z", hot) +
    path("M32 107H52L49 131L66 162H15L35 131Z", lime) +
    orb(39, 89, 6, pink) +
    orb(23, 76, 4, gold),
  // Collector octopus
  path(
    "M47 114Q19 47 99 28Q177 38 151 115Q175 144 182 108Q198 157 157 144Q141 139 155 165Q124 172 124 129Q107 147 109 178Q75 168 88 128Q64 129 54 170Q27 165 51 140Q15 155 17 109Q29 136 47 114",
    pink,
  ) +
    pair(83, paper, 22) +
    path("M88 103Q100 117 112 103") +
    rect(15, 59, 29, 30, gold) +
    path("M33 66l-9 8 9 8") +
    orb(154, 39, 17, blue) +
    star(154, 39, paper, 0.8) +
    path("M151 96L169 67L188 96Z", lime) +
    star(70, 132),
  // Ghost
  path(
    "M29 167V68H42V48H61V32H83V19H119V32H140V48H159V68H172V167H149V151H129V174H99V154H77V168H53V152H43V167Z",
    paper,
  ) +
    path("M145 67H160V147H137V128H151Z", violet) +
    rect(65, 72, 17, 29, ink, 0) +
    rect(114, 72, 17, 29, ink, 0) +
    rect(88, 104, 18, 12, ink, 0) +
    rect(49, 104, 18, 6, pink) +
    rect(130, 104, 18, 6, pink) +
    star(41, 34, lime),
  // Runner
  path(
    "M62 113L31 153L18 137L9 155L33 179L90 125M107 115L143 165L185 151L171 137L154 141L134 108",
    hot,
  ) +
    path("M13 151L32 168L53 148M137 154L173 142") +
    path("M38 50L61 34H167L150 119L129 132H23Z", paper) +
    path("M150 119H46L61 34H167Z", hot) +
    path("M75 50H151L137 97H66Z", ink) +
    path("M88 61L103 73L85 84M116 59L131 71L113 82", lime) +
    path("M14 71H42M9 85H33M4 99H25M117 107H134"),
  // Arcade knight
  path("M57 116L14 174L105 160L156 178L147 108Z", violet) +
    path("M51 123L44 40H155L148 123L165 167H35Z", blue) +
    rect(35, 30, 130, 28, pink) +
    star(100, 42, gold) +
    rect(58, 61, 84, 52, ink) +
    pair(86, aqua, 18) +
    path("M42 127H159L175 146H25Z", paper) +
    path("M60 138L48 110") +
    orb(47, 108, 10, hot) +
    orb(128, 136, 6, pink) +
    orb(145, 136, 6, lime) +
    path("M89 155H111"),
  // Globe carrier
  path(
    "M73 145Q19 144 24 64L45 59Q46 110 80 106M128 145Q183 144 174 64L155 59Q155 110 120 106",
    gold,
  ) +
    orb(100, 63, 49, blue) +
    path(
      "M60 36L93 34L102 56L80 66L86 94L65 78L55 59ZM118 22L143 48L121 62L118 85L104 74L112 51L100 36Z",
      lime,
    ) +
    rect(53, 105, 94, 65, paper, 20) +
    visor(134) +
    bolts(70, 157) +
    orb(34, 68, 15, hot) +
    orb(166, 68, 15, hot),
  // Wolf
  path(
    "M21 17L75 56L100 47L124 56L179 17L162 94L180 120L143 131L100 177L57 131L20 120L38 94Z",
    metal,
  ) +
    path("M21 17L70 79L51 83ZM179 17L130 79L149 83Z", violet) +
    path("M100 177L81 100L100 47L119 100Z", blue) +
    path("M37 80L86 99L75 112L48 104ZM163 80L114 99L125 112L152 104Z", aqua) +
    path("M57 131L100 117L143 131L100 177Z", paper) +
    path("M81 130H119L100 149Z", ink),
  // Reviewer
  path("M55 163V77Q55 34 105 34Q151 34 151 78V163Z", hot) +
    path("M104 34V19") +
    orb(104, 17, 7, lime) +
    rect(37, 82, 130, 38, metal) +
    rect(47, 67, 111, 67, paper, 21) +
    pair(96, blue, 26) +
    vents(79, 144) +
    path("M62 115L27 169L11 156L49 102Z", ink) +
    orb(72, 87, 39, aqua) +
    eye(72, 87, paper) +
    star(88, 68),
  // Rocket
  path("M54 99Q12 115 18 166L70 138M146 99Q188 115 182 166L130 138", hot) +
    path("M69 132Q75 176 100 188Q125 176 131 132", gold) +
    path("M58 137Q35 63 100 12Q165 63 142 137Z", paper) +
    path("M66 51Q79 27 100 12Q121 27 134 51Z", hot) +
    visor(85) +
    bolts(73, 123) +
    rect(60, 133, 80, 12, blue) +
    star(100, 166, hot),
  // Phoenix
  path(
    "M100 189L68 141L34 122L43 116L14 80L35 84L7 24L77 72L72 41L100 10L116 54L128 46L123 72L193 24L165 84L186 80L157 116L166 122L132 141Z",
    hot,
  ) +
    path("M100 169L31 60L89 99L100 46L111 99L169 60Z", gold) +
    rect(61, 77, 78, 55, ink) +
    pair(100, gold, 17) +
    path("M91 114L100 136L109 114Z", hot),
  // Wizard
  path("M34 174L61 92H138L167 174Z", violet) +
    path("M57 93L41 126L61 121L100 181L139 121L159 126L143 93Z", paper) +
    pair(108, aqua) +
    path("M17 93L52 74L142 13L121 53L148 74L183 93Z", violet) +
    star(97, 62, gold) +
    path("M82 131L100 118L118 131M168 170L153 54") +
    star(153, 54, lime, 1.55),
  // Builder
  rect(47, 55, 106, 80, blue, 15) +
    visor(99, aqua) +
    path("M37 79V66H50Q54 24 100 24Q146 24 150 66H163V79Z", gold) +
    rect(87, 15, 26, 51, gold) +
    path("M46 119H154V171H46Z", aqua) +
    path(
      "M81 152V136L99 126L118 136V152L99 162ZM81 136L99 145L118 136M99 145V162",
    ) +
    rect(31, 116, 24, 59, paper) +
    rect(145, 116, 24, 59, paper) +
    orb(33, 144, 14, gold) +
    orb(167, 144, 14, gold),
  // Cable monster
  [
    "M72 61Q31 13 22 72T42 113",
    "M128 61Q167 5 175 59T161 94",
    "M60 112Q8 143 39 163T74 142",
    "M127 111Q180 114 170 151T136 153",
    "M99 117Q91 152 117 183",
  ]
    .map(
      (d, i) =>
        '<g stroke-width="15">' +
        path(d) +
        '</g><g stroke="' +
        [hot, lime, pink, aqua, gold][i] +
        '" stroke-width="8">' +
        path(d) +
        "</g>",
    )
    .join("") +
    path("M47 58H95V42H146V73H164V106H147V142H86V128H48V97H31V77H47Z", ink) +
    eye(74, 81, lime) +
    eye(122, 91, pink) +
    path("M58 103L76 116L98 101L111 122L126 111", paper) +
    rect(89, 26, 24, 23, metal) +
    path("M96 25V13M106 25V13"),
  // Bird
  orb(103, 79, 62, gold) +
    path("M100 6V20M29 34L42 48M175 34L162 48M12 85H30M170 85H188") +
    path(
      "M46 149L23 105L61 114Q40 60 94 48L82 22L110 40L132 31L123 51Q165 57 148 123Q138 175 46 149",
      hot,
    ) +
    path("M95 126Q44 86 12 139Q60 166 95 126Z", pink) +
    eye(128, 79, paper) +
    path("M144 87L186 98L143 107Z", gold) +
    path("M91 159L85 179H98M117 155L117 176H132"),
  // Bug detective
  path(
    "M65 97L29 75L14 104M58 128L21 133L16 166M135 97L171 75L186 104M142 128L179 133L184 166M79 45L59 17M121 45L141 17",
  ) +
    orb(59, 17, 7, lime) +
    orb(141, 17, 7, lime) +
    orb(100, 121, 54, lime) +
    path("M100 105V174") +
    bolts(71, 139) +
    rect(56, 45, 88, 64, ink, 24) +
    pair(83, gold, 17) +
    path("M32 62L57 45L78 25L111 32L140 44L169 62Z", hot) +
    rect(84, 45, 30, 11, paper),
  // Headphone computer
  path(
    "M23 115Q7 13 100 13Q193 13 177 115L161 101Q158 30 100 30Q42 30 39 101Z",
    violet,
  ) +
    rect(38, 49, 124, 112, paper, 16) +
    rect(53, 65, 94, 65, ink, 16) +
    path("M63 95Q76 113 89 95M111 95Q124 113 137 95", lime) +
    rect(13, 83, 32, 61, blue, 12) +
    rect(155, 83, 32, 61, blue, 12) +
    vents(115, 135) +
    rect(52, 159, 96, 15, metal) +
    orb(64, 144, 5, hot),
];
function svg(content: string, title: string) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="600" height="600" role="img"><title>' +
    title +
    '</title><g stroke="' +
    ink +
    '" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">' +
    content +
    "</g></svg>"
  );
}
export function mascot(id: number) {
  return svg(
    '<ellipse cx="100" cy="180" rx="64" ry="7" fill="' +
      ink +
      '" opacity=".2"/>' +
      body[id - 1],
    "GitWrapped character " + id,
  );
}

const emblems = [
  path("M99 40L69 102H96L87 132L132 75H105Z", gold),
  path("M77 68L51 90L77 112M123 68L149 90L123 112M110 59L90 121"),
  path("M65 129L94 54L106 76L123 58L134 129Z", hot) + star(99, 103),
  rect(67, 52, 66, 77, blue) +
    path("M80 68H118M80 81H110M93 93V126L103 117L113 126V93Z", paper),
  [0, 1, 2]
    .map((i) => orb(71 + i * 29, 92, 22, [pink, lime, aqua][i]))
    .join(""),
  path("M80 125V58M126 125V77L105 60M106 78V60H124") +
    orb(80, 125, 9, lime) +
    orb(80, 58, 9, lime) +
    orb(126, 125, 9, pink),
  path("M49 90Q100 25 151 90Q100 155 49 90", paper) + eye(100, 90, aqua),
  rect(70, 56, 60, 67, hot, 26) +
    rect(94, 67, 12, 29, paper) +
    orb(100, 108, 5, paper),
  orb(100, 90, 40, aqua) +
    path("M60 90H140M100 50Q60 90 100 130Q140 90 100 50"),
  rect(61, 59, 78, 69, paper) +
    rect(61, 59, 78, 21, pink) +
    path("M80 104L94 116L120 88"),
  orb(100, 87, 29, gold) + path("M49 102H151M64 114H136M81 126H119"),
  path("M57 121L83 86L101 103L134 57M106 57H134V83"),
  body[11],
];
export function badge(id: number) {
  const n = Math.floor((id - 1) / 3),
    level = (id - 1) % 3;
  const frame = [
    orb(100, 96, 83, metal),
    path("M100 9L184 58L170 142L100 189L30 142L16 58Z", aqua),
    path(
      "M100 8L124 31L162 25L166 61L191 90L165 120L153 163L117 160L100 190L76 162L41 162L31 124L8 90L36 61L40 25L75 31Z",
      gold,
    ),
  ][level];
  return svg(
    frame +
      orb(
        100,
        92,
        63,
        [
          lime,
          paper,
          pink,
          metal,
          gold,
          aqua,
          hot,
          lime,
          pink,
          metal,
          aqua,
          paper,
          violet,
        ][n],
      ) +
      (id === 37
        ? '<g transform="translate(40 38) scale(.6)">' + emblems[n] + "</g>"
        : emblems[n]) +
      Array.from({ length: level + 1 }, (_, i) =>
        star(100 + 23 * i - level * 11.5, 146, paper, 0.9),
      ).join(""),
    "GitWrapped medal " + id,
  );
}
