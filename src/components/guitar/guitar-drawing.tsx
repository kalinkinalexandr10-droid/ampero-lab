// Свои рисунки гитар спереди: без логотипов и чужой графики. Ось грифа x = 120.
import type { ReactNode } from "react";

import type { Pickup, Setup, Slot } from "@/lib/guitar/catalog";

import {
  Blade,
  Bridge,
  fretY,
  GuitarKnob,
  METAL,
  NUT_Y,
  PickupArt,
  Screw,
  StrapButton,
  stringX,
  Toggle,
  type BridgeKind,
  type KnobStyle,
  type Metal,
} from "./hardware";
import { HEADS, mirror, photo, type Head, type Point } from "./shapes";

type Inlay = "dots" | "trapezoid" | "block" | "bird" | "shark" | "hump";

interface Model {
  body: string;
  head: Head;
  /** Цвета отделки от центра к краю. */
  finish: [string, string, string];
  /** Цвет канта по краю корпуса. */
  binding?: string;
  neckBinding?: boolean;
  board: "rosewood" | "maple" | "ebony";
  inlay: Inlay;
  metal: Metal;
  bridge: BridgeKind;
  knobStyle: KnobStyle;
  /** Ручки и что они показывают. */
  knobs: [Point, "volume" | "tone"][];
  switch:
    | { kind: "toggle"; at: Point; ring?: string }
    | { kind: "blade"; at: Point; angle: number; tip: string };
  guard?: { d: string; fill: string; screws?: Point[] };
  ring?: string;
  cover: string;
  strap: Point[];
  headFinish?: string;
  /** Декор корпуса. */
  extra?: ReactNode;
}

/** Эф: чёрный вырез с тонкой светлой кромкой. */
const fholes = (d: string) => (
  <path d={d} fill="#140a05" stroke="#d9c79a" strokeWidth="0.8" strokeLinejoin="round" />
);

const lesPaul = photo(311, -627, 458);
const sg = photo(628, 768, 2903);
const es = photo(321, -608, 396);
const vee = photo(322, -608, 355);
const strat = photo(312, -520, 545);
const tele = photo(330, -630, 545);
const jazz = photo(368, -494, 503);
const rg = photo(225, -516, 265);
const prs = photo(398, 124, 644);
const gretsch = photo(236, 191, 948);
const duojet = photo(193, 210, 949);
const silverSky = photo(624, 320, 1721);
const iceman = photo(659, 429, 1790);

const ES_HOLE =
  "M205 328C182 330 172 350 176 386C180 420 160 462 140 494C128 512 116 522 100 521C82 520 80 542 96 546C118 550 136 530 150 504C170 466 192 424 188 386C186 362 190 346 206 343C220 340 218 328 205 328Z";
const G_HOLE =
  "M151 832C127 830 114 849 114 872C114 900 103 916 101 924C109 935 114 948 106 978C101 997 90 1005 79 1001C60 993 52 1013 60 1025C72 1041 95 1031 109 1009C122 983 122 957 130 944C125 928 127 916 131 900C133 868 141 857 153 857C165 860 168 834 151 832Z";

const points = (ref: typeof lesPaul, list: Point[]) => list.map(([x, y]) => ref.point(x, y));

const MODELS: Record<string, Model> = {
  "les-paul": {
    head: "gibson",
    body: lesPaul.path(
      "M262 22C215 20 170 35 140 62C112 88 105 120 108 160C110 200 130 230 145 262C155 285 152 305 135 325C100 365 45 420 28 490C12 570 25 650 62 700C110 765 200 801 310 801C420 801 510 768 555 710C595 660 610 590 602 520C595 450 560 390 520 350C485 312 466 290 470 262C476 232 505 205 512 165C518 130 515 105 500 97C484 92 472 108 455 122C435 140 400 143 380 126C366 112 360 98 360 80Z",
    ),
    finish: ["#f3c25a", "#c2731f", "#4a1c07"],
    binding: "#efe4c4",
    neckBinding: true,
    board: "rosewood",
    inlay: "trapezoid",
    metal: "nickel",
    bridge: "tom",
    knobStyle: "speed",
    knobs: [
      [lesPaul.point(522, 497), "volume"],
      [lesPaul.point(441, 547), "volume"],
      [lesPaul.point(518, 608), "tone"],
      [lesPaul.point(440, 655), "tone"],
    ],
    switch: { kind: "toggle", at: lesPaul.point(176, 127), ring: "#efe4c4" },
    guard: {
      d: lesPaul.path(
        "M392 300C420 300 450 320 470 345C500 385 530 420 500 440C470 455 438 465 422 492C406 522 410 548 398 572L392 570Z",
      ),
      fill: "#efe4c4",
      screws: points(lesPaul, [
        [455, 345],
        [400, 552],
      ]),
    },
    ring: "#efe4c4",
    cover: "#f1ece0",
    strap: points(lesPaul, [
      [196, 24],
      [310, 802],
    ]),
    headFinish: "#14100c",
  },
  sg: {
    head: "gibson",
    body: sg.path(
      "M529 2300C497 2319 454 2345 412 2350C371 2350 352 2313 345 2271C338 2230 336 2193 345 2161C326 2152 306 2165 282 2183C241 2221 200 2286 178 2350C160 2434 163 2527 182 2592C200 2657 232 2703 237 2768C245 2861 226 2898 182 2963C126 3028 74 3102 69 3213C67 3306 93 3371 139 3432C204 3519 315 3575 482 3603C557 3617 723 3617 835 3599C983 3578 1094 3538 1159 3445C1206 3380 1224 3296 1219 3204C1215 3111 1183 3037 1122 2957C1072 2894 1043 2851 1031 2796C1030 2731 1072 2675 1087 2610C1102 2536 1102 2452 1083 2360C1057 2295 1011 2263 974 2234C965 2215 953 2202 944 2208C937 2230 942 2252 935 2271C918 2313 887 2341 853 2345C816 2349 788 2337 761 2315L729 2286Z",
    ),
    finish: ["#b3262c", "#8d1b22", "#4d0b10"],
    neckBinding: true,
    board: "rosewood",
    inlay: "trapezoid",
    metal: "chrome",
    bridge: "tom",
    knobStyle: "witch",
    knobs: [
      [sg.point(978, 3219), "volume"],
      [sg.point(1104, 3209), "volume"],
      [sg.point(929, 3369), "tone"],
      [sg.point(1067, 3367), "tone"],
    ],
    switch: { kind: "toggle", at: sg.point(1048, 3031), ring: "#141416" },
    guard: {
      d: sg.path(
        "M983 2323C1002 2360 1020 2443 1020 2530C1013 2601 983 2657 968 2731C957 2790 974 2827 992 2857C1005 2879 1020 2894 1030 2903C983 2925 928 2927 872 2909C825 2888 801 2857 790 2831L790 2690L731 2679L731 2530L523 2530L523 2349L727 2349L787 2369C835 2406 928 2382 983 2323Z",
      ),
      fill: "#17171a",
      screws: points(sg, [
        [981, 2371],
        [811, 2421],
        [542, 2345],
        [709, 2345],
        [725, 2655],
        [992, 2898],
      ]),
    },
    ring: "#111113",
    cover: "#f1ece0",
    strap: points(sg, [
      [278, 2189],
      [636, 3610],
    ]),
    headFinish: "#14100c",
  },
  "es-335": {
    head: "gibson",
    body: es.path(
      "M281 80C262 92 235 86 215 62C200 42 180 28 150 30C115 33 95 66 93 122C92 190 110 222 140 255C154 290 122 322 80 356C40 396 14 450 14 530C14 622 80 712 200 760C262 786 310 790 345 790C462 790 562 740 616 660C646 616 658 570 657 520C655 446 612 392 562 332C522 290 505 272 510 246C522 214 556 178 556 118C556 64 535 30 498 29C470 28 450 44 436 66C420 90 390 96 365 82Z",
    ),
    finish: ["#c8452a", "#8a2a1a", "#3f0f09"],
    binding: "#efe4c4",
    neckBinding: true,
    board: "rosewood",
    inlay: "dots",
    metal: "nickel",
    bridge: "tom",
    knobStyle: "witch",
    knobs: [
      [es.point(584, 472), "volume"],
      [es.point(502, 540), "volume"],
      [es.point(610, 573), "tone"],
      [es.point(535, 638), "tone"],
    ],
    switch: { kind: "toggle", at: es.point(478, 467) },
    guard: {
      d: es.path(
        "M370 104C392 104 426 130 440 182C455 236 470 270 500 316C526 350 545 392 526 416C505 432 440 406 402 411L400 300L376 290L374 130Z",
      ),
      fill: "#141416",
      screws: points(es, [
        [384, 122],
        [420, 398],
      ]),
    },
    ring: "#141416",
    cover: "#f1ece0",
    strap: points(es, [
      [106, 70],
      [345, 789],
    ]),
    headFinish: "#14100c",
    extra: fholes(es.path(ES_HOLE) + es.path(mirror(ES_HOLE, 664))),
  },
  "flying-v": {
    head: "arrow",
    body: vee.path(
      "M282 18C262 30 246 45 238 68L10 762C2 790 18 808 44 802C52 800 58 798 64 792L298 512C315 492 345 492 362 512L606 778C620 792 646 782 648 756C648 740 646 720 642 708L404 55C396 34 380 22 362 16L362 0L282 0Z",
    ),
    finish: ["#fbf6e6", "#ece3c8", "#c9bc95"],
    board: "rosewood",
    inlay: "dots",
    metal: "chrome",
    bridge: "vee",
    knobStyle: "black",
    knobs: [
      [vee.point(478, 410), "volume"],
      [vee.point(435, 462), "volume"],
      [vee.point(500, 470), "tone"],
    ],
    switch: { kind: "toggle", at: vee.point(462, 523) },
    guard: {
      d: vee.path("M250 93L398 95L602 636L398 522L392 390L272 388L170 478Z"),
      fill: "#141416",
      screws: points(vee, [
        [262, 108],
        [386, 108],
        [222, 250],
        [190, 450],
        [405, 505],
        [580, 615],
      ]),
    },
    ring: "#0c0c0e",
    cover: "#f1ece0",
    strap: points(vee, [
      [36, 798],
      [622, 784],
    ]),
  },
  stratocaster: {
    head: "fender",
    body: strat.path(
      "M268 118C245 146 200 140 176 108C162 85 164 40 150 20C138 6 118 12 106 30C90 55 86 100 94 150C103 220 126 260 129 300C132 345 122 390 100 430C74 480 50 520 51 580C52 650 82 712 150 740C210 762 290 758 340 754C430 746 522 722 556 668C582 620 564 540 536 480C510 420 490 375 492 330C495 285 520 250 527 200C531 160 521 122 495 117C474 115 466 130 462 152C450 200 420 212 385 212C368 210 356 200 354 186Z",
    ),
    finish: ["#4a86bd", "#2f5f8f", "#173452"],
    board: "maple",
    inlay: "dots",
    metal: "chrome",
    bridge: "strat",
    knobStyle: "strat",
    knobs: [
      [strat.point(406, 475), "volume"],
      [strat.point(462, 507), "tone"],
      [strat.point(515, 555), "tone"],
    ],
    switch: { kind: "blade", at: strat.point(468, 432), angle: -35, tip: "#f3efe2" },
    guard: {
      d: strat.path(
        "M228 178C215 200 245 235 240 300C235 380 190 420 192 470C195 520 220 535 250 530L370 525C430 530 470 585 520 593C545 592 550 570 538 530C520 470 478 410 473 340C470 290 505 245 512 190C515 145 505 140 495 140C480 145 470 200 440 232C420 240 375 232 355 215L355 190L268 182C250 172 235 172 228 178Z",
      ),
      fill: "#f4f1e6",
      screws: points(strat, [
        [238, 187],
        [497, 157],
        [487, 253],
        [231, 349],
        [203, 431],
        [233, 514],
        [380, 516],
        [528, 575],
        [511, 484],
        [474, 405],
        [368, 236],
      ]),
    },
    cover: "#f3efe2",
    strap: points(strat, [
      [128, 14],
      [310, 757],
    ]),
    headFinish: "#e2b877",
    // Накладка гнезда
    extra: (() => {
      const [x, y] = strat.point(455, 618);
      return (
        <g transform={`rotate(37 ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx="20" ry="8.5" fill="url(#metal-chrome)" stroke="#5d636b" />
          <ellipse cx={x + 3} cy={y} rx="7" ry="4.5" fill="#17181a" stroke="#cfd3d8" />
          <Screw x={x - 16} y={y} />
          <Screw x={x + 16} y={y} />
        </g>
      );
    })(),
  },
  telecaster: {
    head: "tele",
    body: tele.path(
      "M280 92C262 100 245 97 225 84C195 68 145 62 112 78C80 95 70 130 74 170C80 240 105 285 118 330C125 365 115 390 98 420C70 485 38 540 35 610C35 680 62 725 120 760C190 790 290 795 370 795C450 795 522 775 566 720C606 670 622 632 618 590C610 520 566 450 548 400C536 370 534 345 540 310C550 270 576 230 582 180C590 130 580 98 548 80C524 68 506 82 498 105C486 150 470 180 430 192C405 198 388 192 383 170Z",
    ),
    finish: ["#efcd86", "#d9a95a", "#9c6a28"],
    binding: "#efe4c4",
    board: "maple",
    inlay: "dots",
    metal: "chrome",
    bridge: "tele",
    knobStyle: "dome",
    knobs: [
      [tele.point(496, 540), "volume"],
      [tele.point(493, 652), "tone"],
    ],
    switch: { kind: "blade", at: tele.point(496, 485), angle: 0, tip: "#161618" },
    guard: {
      d: tele.path(
        "M280 132C240 140 215 180 195 232C180 272 172 340 175 382C178 420 185 436 200 437L260 437L262 418L400 420L402 437L540 437C550 425 535 400 528 370C520 330 530 300 545 270C565 225 576 180 573 140C569 108 555 95 540 98C520 100 510 132 495 170C478 205 420 222 385 215L280 215Z",
      ),
      fill: "#17171a",
      screws: points(tele, [
        [265, 148],
        [540, 115],
        [195, 424],
        [438, 424],
        [537, 424],
      ]),
    },
    cover: "#c7ccd2",
    strap: points(tele, [
      [175, 68],
      [370, 794],
    ]),
    headFinish: "#e2b877",
    extra: (() => {
      const [x, top] = tele.point(466, 410);
      const [right, bottom] = tele.point(526, 692);
      const middle = (x + right) / 2;
      const [jx, jy] = tele.point(604, 640);
      return (
        <>
          <rect
            x={x}
            y={top}
            width={right - x}
            height={bottom - top}
            rx={(right - x) / 2}
            fill="url(#metal-chrome)"
            stroke="#5d636b"
          />
          <Screw x={middle} y={top + 5} />
          <Screw x={middle} y={bottom - 5} />
          <circle cx={jx} cy={jy} r="5.5" fill="url(#metal-chrome)" stroke="#5d636b" />
          <circle cx={jx} cy={jy} r="2.4" fill="#17181a" />
        </>
      );
    })(),
  },
  jazzmaster: {
    head: "fender",
    body: jazz.path(
      "M326 122C300 136 280 130 255 110C230 88 210 58 185 56C160 56 152 80 155 108C158 160 175 215 188 262C198 310 192 345 170 382C140 430 108 490 105 560C102 630 132 690 200 740C270 786 330 790 380 792C430 794 490 782 545 772C600 756 636 718 634 660C632 610 610 560 585 520C560 482 545 442 550 405C558 370 586 340 587 290C590 245 570 210 522 198C492 193 470 210 440 210C425 208 412 195 410 180Z",
    ),
    finish: ["#9cc9b8", "#7fae9c", "#4d7767"],
    board: "rosewood",
    inlay: "dots",
    metal: "chrome",
    bridge: "offset",
    knobStyle: "dome",
    knobs: [
      [jazz.point(492, 452), "volume"],
      [jazz.point(515, 528), "tone"],
    ],
    switch: { kind: "toggle", at: jazz.point(535, 278) },
    guard: {
      d: jazz.path(
        "M212 135C225 122 250 140 280 160L325 176L325 212C350 226 390 222 412 208C440 226 480 228 520 218C555 226 566 260 560 300C555 340 525 380 522 425C520 470 545 520 575 570C595 595 614 625 596 636C570 645 520 610 500 585C480 560 460 520 420 515L300 515C280 500 285 440 278 400C270 350 240 300 225 245C210 200 204 150 212 135Z",
      ),
      fill: "#f2eedd",
      screws: points(jazz, [
        [225, 142],
        [312, 174],
        [243, 253],
        [281, 362],
        [298, 485],
        [457, 516],
        [528, 592],
        [591, 622],
        [540, 351],
        [531, 235],
        [449, 249],
      ]),
    },
    cover: "#f1ece0",
    strap: points(jazz, [
      [188, 58],
      [372, 790],
    ]),
    headFinish: "#7fae9c",
    // Верхняя ритм-цепь: движок и два колёсика; гнездо в накладке
    extra: (() => {
      const [sx, sy] = jazz.point(250, 172);
      const [jx, jy] = jazz.point(565, 605);
      return (
        <g>
          <rect x={sx - 5} y={sy - 2.5} width="10" height="5" rx="1" fill="#17181a" />
          <rect x={sx - 1} y={sy - 3.5} width="4" height="7" rx="1" fill="#f3efe2" />
          {points(jazz, [
            [264, 233],
            [264, 300],
          ]).map(([x, y]) => (
            <rect key={y} x={x - 2.5} y={y - 6} width="5" height="12" rx="1.5" fill="#17181a" />
          ))}
          <circle cx={jx} cy={jy} r="4" fill="url(#metal-chrome)" stroke="#5d636b" />
          <circle cx={jx} cy={jy} r="2" fill="#17181a" />
        </g>
      );
    })(),
  },
  rg550: {
    head: "ibanez",
    body: rg.path(
      "M189 -8C170 5 150 8 143 0C125 -20 118 -70 108 -132C90 -125 70 -100 66 -64C60 -20 80 30 95 80C100 105 100 120 91 140C75 175 52 215 42 260C35 320 45 350 72 372C100 400 130 412 170 412C220 414 250 412 276 408C320 400 345 390 364 372C390 345 402 325 400 300C398 270 395 255 388 236C375 200 350 180 347 150C344 130 344 125 347 108C352 80 370 60 379 36C387 14 391 -5 387 -18C383 -34 374 -45 362 -47C362 -26 353 -4 340 13C327 30 314 41 299 43C284 45 272 39 262 30Z",
    ),
    finish: ["#f4e14b", "#e3cc2f", "#a68f12"],
    board: "maple",
    inlay: "dots",
    metal: "black",
    bridge: "floyd",
    knobStyle: "black",
    knobs: [
      [rg.point(310, 212), "volume"],
      [rg.point(372, 270), "tone"],
    ],
    switch: { kind: "blade", at: rg.point(340, 172), angle: -35, tip: "#161618" },
    guard: {
      d: rg.path(
        "M189 40L262 45C285 62 320 68 345 55C340 75 335 100 337 140C345 170 370 200 380 220C392 250 388 285 372 290C355 292 335 270 320 255C300 240 280 232 268 232L165 240C150 238 148 225 155 215C175 175 188 120 189 70Z",
      ),
      fill: "#141416",
      screws: points(rg, [
        [197, 52],
        [330, 70],
        [163, 228],
        [368, 278],
        [366, 215],
      ]),
    },
    cover: "#151517",
    strap: points(rg, [
      [104, -120],
      [230, 410],
    ]),
    headFinish: "#e3cc2f",
  },
  "custom-24": {
    head: "prs",
    body: prs.path(
      "M375 500C363 497 347 487 336 473C327 462 324 448 327 436C325 430 320 428 315 432C304 439 297 452 297 467C297 488 306 508 315 526C320 538 321 549 319 562C315 580 304 594 293 612C279 632 268 655 268 684C268 718 284 745 313 766C336 781 367 790 400 790C440 789 476 779 501 756C523 734 532 714 532 686C531 659 516 632 501 612C487 594 478 578 477 564C475 551 478 544 483 537C490 524 498 506 498 492C498 482 492 479 485 480C478 481 476 484 471 490C462 501 449 508 431 506L420 505Z",
    ),
    finish: ["#4d8fd0", "#23528f", "#0b1c38"],
    binding: "#e2b877",
    neckBinding: true,
    board: "rosewood",
    inlay: "bird",
    metal: "nickel",
    bridge: "prs",
    knobStyle: "speed",
    knobs: [
      [prs.point(464, 631), "volume"],
      [prs.point(443, 719), "tone"],
    ],
    switch: { kind: "blade", at: prs.point(486, 694), angle: -20, tip: "#161618" },
    ring: "#111113",
    cover: "#f1ece0",
    strap: points(prs, [
      [322, 434],
      [400, 789],
    ]),
    headFinish: "#14100c",
    // Волнистый клён под лаком
    extra: (
      <g
        clipPath="url(#body-custom-24)"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.09"
        strokeWidth="5"
      >
        {[380, 405, 430, 455, 480, 505, 530].map((y) => (
          <path key={y} d={`M26 ${y}q24 -10 47 0t47 0t47 0t47 0`} />
        ))}
      </g>
    ),
  },
  g6120: {
    head: "gretsch",
    body: gretsch.path(
      "M204 606C185 606 145 604 117 618C81 637 60 671 62 719C64 759 85 787 95 820C98 836 90 849 77 868C36 912 2 969 2 1033C2 1122 64 1193 161 1214C197 1222 226 1222 250 1221C354 1218 435 1170 463 1089C475 1053 475 1009 470 977C459 920 419 880 396 860C380 844 375 828 377 812C383 783 407 755 408 719C409 683 379 661 354 664C330 667 310 683 296 693C286 701 272 693 270 677L268 606Z",
    ),
    finish: ["#f7992e", "#e2741a", "#9c4a0c"],
    binding: "#f0e6c6",
    neckBinding: true,
    board: "rosewood",
    inlay: "hump",
    metal: "gold",
    bridge: "bigsby",
    knobStyle: "arrow",
    knobs: [
      [gretsch.point(375, 704), "volume"],
      [gretsch.point(439, 1045), "volume"],
      [gretsch.point(396, 1101), "tone"],
    ],
    switch: { kind: "toggle", at: gretsch.point(135, 662) },
    guard: {
      d: gretsch.path(
        "M270 695C298 703 326 723 334 751C346 791 371 832 383 868C391 904 379 944 354 949C334 951 310 928 286 920L274 912L270 799Z",
      ),
      fill: "#d9b96a",
      screws: points(gretsch, [
        [284, 725],
        [353, 882],
      ]),
    },
    cover: "#f1ece0",
    strap: points(gretsch, [
      [174, 601],
      [242, 1222],
    ]),
    headFinish: "#7a3a10",
    // Второй тумблер над грифом и эфы
    extra: (() => {
      const [x, y] = gretsch.point(98, 721);
      return (
        <>
          {fholes(gretsch.path(G_HOLE) + gretsch.path(mirror(G_HOLE, 473)))}
          <circle cx={x} cy={y} r="4" fill="url(#metal-gold)" stroke="#6b5420" />
          <circle cx={x} cy={y} r="1.6" fill="#f3efe2" />
        </>
      );
    })(),
  },
  duojet: {
    head: "gretsch",
    body: duojet.path(
      "M160 659C136 657 102 659 78 669C58 681 42 708 41 742C41 773 58 796 68 817C76 834 68 851 54 871C31 901 7 942 2 996C0 1051 24 1098 68 1122C109 1139 156 1144 204 1142C271 1139 339 1112 366 1058C380 1030 383 996 378 966C370 929 346 898 326 864C314 847 309 834 314 817C322 796 343 776 345 747C345 722 336 710 320 710C305 710 292 725 271 732C251 736 234 725 225 710L225 659Z",
    ),
    finish: ["#3b6b5c", "#1f4a40", "#0c201c"],
    binding: "#e8dfb8",
    neckBinding: true,
    board: "rosewood",
    inlay: "hump",
    metal: "gold",
    bridge: "bigsby",
    knobStyle: "arrow",
    knobs: [
      [duojet.point(302, 778), "volume"],
      [duojet.point(274, 996), "volume"],
      [duojet.point(336, 997), "volume"],
      [duojet.point(301, 1059), "tone"],
    ],
    switch: { kind: "toggle", at: duojet.point(96, 717) },
    guard: {
      d: duojet.path(
        "M227 742C246 745 259 766 273 787C286 808 304 825 314 849C324 871 324 898 312 915C299 930 265 932 248 920L235 905L227 876Z",
      ),
      fill: "#d9bd72",
      screws: points(duojet, [
        [249, 770],
        [288, 879],
      ]),
    },
    cover: "#f1ece0",
    strap: points(duojet, [
      [132, 660],
      [204, 1140],
    ]),
    headFinish: "#2a160c",
    // Подлокотник на нижнем крае
    extra: (
      <path
        clipPath="url(#body-duojet)"
        d={duojet.path(
          "M-10 929C-17 983 -8 1037 14 1071C27 1091 44 1112 60 1129L71 1106C49 1081 31 1052 26 1017C22 986 27 963 33 948Z",
        )}
        fill="url(#metal-gold)"
        stroke="#6b5420"
        strokeWidth="0.8"
      />
    ),
  },
  "silver-sky": {
    head: "silverSky",
    body: silverSky.path(
      "M562 1193C539 1203 499 1193 473 1166C446 1134 437 1096 433 1056C429 1019 406 1001 377 1001C344 1003 325 1050 321 1110C320 1176 337 1236 357 1296C373 1349 380 1402 374 1449C369 1495 344 1531 320 1575C282 1642 256 1735 256 1808C256 1875 282 1928 333 1969C413 2021 533 2044 646 2041C772 2034 865 1990 929 1930C972 1884 985 1828 985 1755C985 1668 965 1609 929 1549C894 1493 865 1436 865 1382C868 1322 894 1283 906 1236C918 1189 898 1150 859 1143C832 1140 817 1163 805 1189C785 1229 759 1253 725 1253C706 1253 692 1245 687 1236L687 1193Z",
    ),
    finish: ["#fcf5c8", "#f2e6a2", "#c9b86c"],
    board: "rosewood",
    inlay: "bird",
    metal: "chrome",
    bridge: "strat",
    knobStyle: "strat",
    knobs: [
      [silverSky.point(763, 1634), "volume"],
      [silverSky.point(843, 1676), "tone"],
      [silverSky.point(910, 1735), "tone"],
    ],
    switch: { kind: "blade", at: silverSky.point(829, 1565), angle: -35, tip: "#f3efe2" },
    guard: {
      d: silverSky.path(
        "M495 1225C519 1219 549 1224 562 1240L562 1299L687 1299L687 1275C719 1289 792 1303 832 1280C859 1261 865 1221 878 1211C892 1216 886 1259 872 1303C855 1356 836 1402 836 1449C839 1509 885 1555 921 1615C948 1662 958 1702 956 1742C953 1781 942 1801 921 1801C894 1801 865 1768 825 1730C785 1698 745 1682 692 1679C626 1676 553 1692 509 1675C473 1658 459 1631 465 1609C474 1575 503 1522 511 1469C519 1402 509 1329 495 1276C487 1249 485 1232 495 1225Z",
      ),
      fill: "#f6f6f4",
      screws: points(silverSky, [
        [506, 1233],
        [735, 1299],
        [519, 1422],
        [537, 1590],
        [700, 1679],
        [929, 1791],
        [860, 1602],
        [848, 1513],
      ]),
    },
    cover: "#f6f5ef",
    strap: points(silverSky, [
      [402, 998],
      [646, 2038],
    ]),
    headFinish: "#e0a448",
    // Накладка гнезда
    extra: (() => {
      const [x, y] = silverSky.point(833, 1817);
      return (
        <g transform={`rotate(45 ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx="24" ry="10.5" fill="url(#metal-chrome)" stroke="#5d636b" />
          <ellipse cx={x + 4} cy={y} rx="8" ry="5" fill="#17181a" stroke="#cfd3d8" />
          <Screw x={x - 20} y={y} />
          <Screw x={x + 20} y={y} />
        </g>
      );
    })(),
  },
  iceman: {
    head: "iceman",
    body: iceman.path(
      "M604 1256C555 1286 448 1328 403 1347C378 1358 375 1373 384 1398C403 1450 448 1538 453 1602C451 1675 403 1759 360 1874C329 1958 319 2011 334 2060C354 2118 448 2151 570 2191C631 2209 659 2225 677 2228C692 2217 692 2191 715 2171C761 2145 891 2106 955 2069C1013 2029 1028 1981 1016 1923C998 1836 937 1721 898 1645C875 1584 868 1538 879 1492C903 1416 967 1302 1013 1203C1036 1157 1031 1123 1001 1119C967 1114 921 1142 879 1184C879 1200 906 1200 912 1225C906 1279 845 1340 792 1370C761 1389 731 1378 717 1340L717 1256Z",
    ),
    finish: ["#d0263a", "#9c1424", "#4c0610"],
    board: "rosewood",
    inlay: "dots",
    metal: "chrome",
    bridge: "tom",
    knobStyle: "black",
    knobs: [
      [iceman.point(869, 1791), "volume"],
      [iceman.point(895, 1900), "volume"],
      [iceman.point(926, 2014), "tone"],
    ],
    switch: { kind: "toggle", at: iceman.point(459, 1401) },
    ring: "#0c0c0e",
    cover: "#151517",
    strap: points(iceman, [
      [1004, 1129],
      [703, 2185],
    ]),
    headFinish: "#101012",
    // Выход на гнездо
    extra: (() => {
      const [x, y] = iceman.point(830, 2060);
      return (
        <g>
          <circle cx={x} cy={y} r="4.5" fill="url(#metal-chrome)" stroke="#5d636b" />
          <circle cx={x} cy={y} r="2" fill="#17181a" />
        </g>
      );
    })(),
  },
};

function Inlays({ kind }: { kind: Inlay }) {
  const pearl = "#e9e6da";
  return (
    <>
      {[3, 5, 7, 9, 12, 15, 17, 19].map((n) => {
        const y = (fretY(n - 1) + fretY(n)) / 2;
        const h = fretY(n) - fretY(n - 1);
        const w = 8 + (y - NUT_Y) * 0.012;
        const double = n === 12;
        switch (kind) {
          case "dots":
            return (
              <g key={n} fill={pearl}>
                {(double ? [-4.5, 4.5] : [0]).map((dx) => (
                  <circle key={dx} cx={120 + dx} cy={y} r="2" />
                ))}
              </g>
            );
          case "trapezoid":
            return (
              <path
                key={n}
                fill={pearl}
                d={`M${120 - w} ${y - h * 0.28}H${120 + w}L${120 + w * 0.7} ${y + h * 0.28}H${120 - w * 0.7}Z`}
              />
            );
          case "block":
            return (
              <rect
                key={n}
                fill={pearl}
                x={120 - w * 0.8}
                y={y - h * 0.22}
                width={w * 1.6}
                height={h * 0.44}
              />
            );
          case "hump":
            return (
              <path
                key={n}
                fill={pearl}
                d={`M${120 - w * 0.8} ${y + h * 0.26}V${y - h * 0.1}Q120 ${y - h * 0.5} ${120 + w * 0.8} ${y - h * 0.1}V${y + h * 0.26}Z`}
              />
            );
          case "shark":
            return (
              <path
                key={n}
                fill="#17171a"
                d={`M${120 - w} ${y - h * 0.34}L${120 + w * 0.9} ${y + h * 0.3}H${120 - w}Z`}
              />
            );
          case "bird":
            return (
              <path
                key={n}
                fill={pearl}
                d={`M${120 - w} ${y - 2}q${w * 0.6} -2 ${w} 2q${w * 0.4} -4 ${w} -2q${-w * 0.5} 1 ${-w * 0.8} 6l${-w * 0.2} ${h * 0.22}l${-w * 0.2} ${-h * 0.22}q${-w * 0.3} -5 ${-w * 0.8} -4Z`}
              />
            );
        }
      })}
    </>
  );
}

const BOARD = { rosewood: "#4a2e1c", maple: "#e2b877", ebony: "#1c140f" };

export function GuitarDrawing({
  setup,
  label,
  zoom,
}: {
  setup: Setup;
  label: string;
  /** Крупно только корпус. */
  zoom?: boolean;
}) {
  const { guitar, pickups, active, position, volume, tone } = setup;
  const model = MODELS[guitar.id];
  const slots = Object.entries(pickups) as [Slot, Pickup][];
  const headstock = HEADS[model.head];
  const tuners = headstock.pegs;
  const metal = METAL[model.metal];
  const last = guitar.positions.length - 1;
  const floyd = model.bridge === "floyd";
  // Переключатель стоит в выбранном положении: 0 — у бриджа, 1 — у нека
  const turn = last ? position / last : 0;

  return (
    <svg
      viewBox={zoom ? "-12 262 264 376" : "-12 -48 264 686"}
      role="img"
      aria-label={label}
      className="mx-auto h-[46rem] max-h-[85vh] w-full"
    >
      <defs>
        <radialGradient
          id={`finish-${guitar.id}`}
          cx="120"
          cy="410"
          r="128"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={model.finish[0]} />
          <stop offset="0.55" stopColor={model.finish[1]} />
          <stop offset="1" stopColor={model.finish[2]} />
        </radialGradient>
        <linearGradient id={`gloss-${guitar.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.15" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.18" />
        </linearGradient>
        {(Object.keys(METAL) as Metal[]).map((name) => (
          <linearGradient key={name} id={`metal-${name}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={METAL[name].light} />
            <stop offset="0.45" stopColor={METAL[name].fill} />
            <stop offset="0.7" stopColor={METAL[name].dark} />
            <stop offset="1" stopColor={METAL[name].fill} />
          </linearGradient>
        ))}
        <clipPath id={`body-${guitar.id}`}>
          <path d={model.body} />
        </clipPath>
      </defs>

      {/* Корпус: тень, лак, кант, блик */}
      <path d={model.body} fill="#000" opacity="0.4" transform="translate(4 6)" />
      <path d={model.body} fill={`url(#finish-${guitar.id})`} />
      <g clipPath={`url(#body-${guitar.id})`}>
        {model.binding && (
          <path d={model.body} fill="none" stroke={model.binding} strokeWidth="7" />
        )}
        <path d={model.body} fill={`url(#gloss-${guitar.id})`} />
        {guitar.id === "sg" && (
          <path d={model.body} fill="none" stroke="#000" strokeOpacity="0.22" strokeWidth="14" />
        )}
      </g>
      <path d={model.body} fill="none" stroke="#120c06" strokeWidth="1.5" />
      {model.extra}
      {model.strap.map(([x, y]) => (
        <StrapButton key={`${x}-${y}`} x={x} y={y} />
      ))}

      {model.guard && (
        <g>
          <path d={model.guard.d} fill="#000" opacity="0.3" transform="translate(1.5 2.5)" />
          <path d={model.guard.d} fill={model.guard.fill} stroke="#8d8a80" strokeWidth="0.8" />
          {model.guard.screws?.map(([x, y]) => (
            <Screw key={`${x}-${y}`} x={x} y={y} />
          ))}
        </g>
      )}

      {/* Головка грифа и колки */}
      <path
        d={headstock.path}
        fill={model.headFinish ?? model.finish[1]}
        stroke="#8a806c"
        strokeWidth="1.2"
      />
      {(model.head === "gibson" || model.head === "prs" || model.head === "gretsch") && (
        <g>
          <path
            d="M120 55Q126 61 125 70H115Q114 61 120 55Z"
            fill="#101012"
            stroke="#d8d3c4"
            strokeWidth="0.6"
          />
          <Screw x={120} y={66} r={1} />
        </g>
      )}
      {tuners.map(({ post: [x, y], button: [bx, by] }, i) => (
        <g key={i}>
          <line x1={x} y1={y} x2={bx} y2={by} stroke={metal.dark} strokeWidth="3" />
          <rect
            x={bx - 3.5}
            y={by - 3.6}
            width="7"
            height="7.2"
            rx="3"
            fill={`url(#metal-${model.metal})`}
            stroke={metal.dark}
            strokeWidth="0.6"
          />
          <circle
            cx={x}
            cy={y}
            r="3.6"
            fill={`url(#metal-${model.metal})`}
            stroke={metal.dark}
            strokeWidth="0.6"
          />
          <circle cx={x} cy={y} r="1.4" fill={metal.dark} />
        </g>
      ))}

      {/* Гриф: накладка, кант, лады, метки, порожек */}
      <path d="M110 70H130L133.7 354H106.3Z" fill={BOARD[model.board]} />
      <path
        d="M113 72L111 352M120 72V352M127 72L129 352"
        stroke="#000"
        strokeOpacity="0.14"
        strokeWidth="1.2"
      />
      {model.neckBinding && (
        <path d="M110 70L106.3 354H133.7L130 70" fill="none" stroke="#efe4c4" strokeWidth="1.8" />
      )}
      <Inlays kind={model.inlay} />
      {Array.from({ length: 22 }, (_, i) => {
        const y = fretY(i + 1);
        const half = 10 + ((y - NUT_Y) / 270) * 3.5;
        return (
          <g key={i}>
            <line
              x1={120 - half}
              x2={120 + half}
              y1={y + 0.7}
              y2={y + 0.7}
              stroke="#000"
              strokeOpacity="0.35"
            />
            <line
              x1={120 - half}
              x2={120 + half}
              y1={y}
              y2={y}
              stroke="#d5d8dc"
              strokeWidth="0.9"
            />
          </g>
        );
      })}
      <rect
        x="109.5"
        y={NUT_Y - 2.5}
        width="21"
        height="3.5"
        rx="0.8"
        fill={floyd ? "#1b1b1d" : "#f1ead6"}
      />
      {floyd && [0, 1, 2].map((i) => <Screw key={i} x={113.5 + i * 6.5} y={NUT_Y - 7} r={2} />)}

      {/* Пластина Telecaster лежит под датчиком, остальные бриджи рисуются после */}
      {model.bridge === "tele" && <Bridge kind="tele" metal={model.metal} />}
      {slots.map(([slot, pickup]) => {
        const used = active.find((item) => item.slot === slot);
        return (
          <PickupArt
            key={slot}
            pickup={pickup}
            slot={slot}
            on={used ? (used.split ? 2 : 1) : 0}
            ring={model.ring}
            cover={model.cover}
            // У Fender бриджевый сингл стоит наискосок
            slant={
              ["telecaster", "stratocaster", "silver-sky"].includes(guitar.id) && slot === "bridge"
            }
          />
        );
      })}
      {model.bridge !== "tele" && <Bridge kind={model.bridge} metal={model.metal} />}

      {/* Струны: от колка через порожек к сёдлам; три басовые с обмоткой */}
      {tuners.map(({ post: [px, py] }, i) => {
        const end =
          model.bridge === "tom"
            ? 474
            : model.bridge === "bigsby"
              ? 478
              : model.bridge === "offset"
                ? 479
                : 462;
        const d = `M${px} ${py}L${stringX(i, NUT_Y)} ${NUT_Y}L${stringX(i, 452)} 452L${stringX(i, 452)} ${end}`;
        const width = [1.25, 1.05, 0.9, 0.65, 0.55, 0.45][i];
        return (
          <g key={i} fill="none">
            <path
              d={d}
              stroke="#000"
              strokeOpacity="0.3"
              strokeWidth={width}
              transform="translate(1.2 0.8)"
            />
            <path d={d} stroke="#e8e6df" strokeWidth={width} />
            {i < 3 && <path d={d} stroke="#8a6f45" strokeWidth={width} strokeDasharray="0.7 0.7" />}
          </g>
        );
      })}

      {model.knobs.map(([[x, y], what]) => (
        <GuitarKnob
          key={`${x}-${y}`}
          x={x}
          y={y}
          r={model.knobStyle === "dome" ? 8.5 : 9}
          value={what === "volume" ? volume : tone}
          style={model.knobStyle}
          metal={model.metal}
        />
      ))}
      {model.switch.kind === "toggle" ? (
        // Вверх (к неку) — отрицательный наклон
        <Toggle
          x={model.switch.at[0]}
          y={model.switch.at[1]}
          tilt={1 - turn * 2}
          ring={model.switch.ring}
        />
      ) : (
        <Blade
          x={model.switch.at[0]}
          y={model.switch.at[1]}
          angle={model.switch.angle}
          t={turn}
          tip={model.switch.tip}
        />
      )}
    </svg>
  );
}
