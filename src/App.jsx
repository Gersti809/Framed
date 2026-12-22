import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ChevronDown,
  Zap,
  ZapOff,
  Sun,
  MoreHorizontal,
  RefreshCw,
  Timer,
  User,
  Sparkles,
  Grid3x3,
  Camera,
  X,
  Download,
  Trash2,
  RotateCcw,
  Check,
  Image as ImageIcon,
  SlidersHorizontal,
  Crop,
  Layers,
  Share2
} from 'lucide-react';

// Seitenverhältnisse mit Anzeige-Label und numerischem Verhältnis (Breite / Höhe)
const ASPECT_RATIOS = [
  { id: '3:4', label: '3:4', ratio: 3 / 4 },
  { id: '4:5', label: '4:5', ratio: 4 / 5 },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '16:9', label: '16:9', ratio: 9 / 16 }, // Vertikal 9:16 im Mobile-Sucher, Label 16:9
];

// Zoom-Stufen mit CSS-Skalierungsfaktor
const ZOOM_LEVELS = [
  { label: '.5x', value: 0.5, scale: 1.0 },
  { label: '1x', value: 1, scale: 1.15 },
  { label: '2x', value: 2, scale: 1.55 },
  { label: '4x', value: 4, scale: 2.25 },
  { label: '8x', value: 8, scale: 3.1 },
];

// Posen-Overlay-Modi
const POSE_MODES = [
  { id: 'off', label: 'Off' },
  { id: 'portrait', label: 'Portrait' },
  { id: 'fullbody', label: 'Full Body' },
  { id: 'street', label: 'Street' },
];

// Framed POSES: Kategorien & Sub-Filter
const POSE_CATEGORIES = ['Her', 'Him', 'Couples', 'Friends'];
const POSE_SUBFILTERS = ['All', 'Standing', 'Sitting', 'Walking', 'Close-ups'];

// 24 vordefinierte Posen im minimalistischen 3D-Mannequin-Look (ViewBox 200×260)
const POSES_LIBRARY = [
  // ================= HER =================
  {
    id: 'casual-lean',
    name: 'Casual lean',
    category: 'Her',
    sub: 'Standing',
    figures: [
      {
        type: 'fem',
        head: [104, 42, 13],
        shoulders: [84, 68, 118, 72],
        waist: [97, 112],
        hips: [83, 134, 114, 136],
        leftArm: [[84, 68], [68, 102], [79, 132]],
        rightArm: [[118, 72], [134, 102], [122, 130]],
        leftLeg: [[88, 135], [84, 188], [80, 240]],
        rightLeg: [[109, 136], [116, 188], [98, 240]],
      },
    ],
  },
  {
    id: 'over-shoulder',
    name: 'Over shoulder',
    category: 'Her',
    sub: 'Close-ups',
    scale: 'closeup',
    figures: [
      {
        type: 'fem',
        head: [108, 82, 23],
        shoulders: [62, 134, 134, 146],
        waist: [92, 218],
        hips: [68, 255, 126, 255],
        leftArm: [[62, 134], [52, 194], [64, 246]],
        rightArm: [[134, 146], [148, 200], [132, 246]],
      },
    ],
  },
  {
    id: 'selfie-her',
    name: 'Selfie',
    category: 'Her',
    sub: 'Close-ups',
    scale: 'closeup',
    figures: [
      {
        type: 'fem',
        head: [94, 86, 22],
        shoulders: [62, 140, 126, 134],
        waist: [95, 220],
        hips: [68, 255, 126, 255],
        leftArm: [[62, 140], [50, 198], [72, 240]],
        rightArm: [[126, 134], [154, 104], [146, 62]],
        phone: [148, 52, -16],
      },
    ],
  },
  {
    id: 'editorial-sit',
    name: 'Editorial sit',
    category: 'Her',
    sub: 'Sitting',
    figures: [
      {
        type: 'fem',
        head: [96, 58, 13],
        shoulders: [78, 86, 114, 88],
        waist: [95, 126],
        hips: [80, 148, 114, 150],
        leftArm: [[78, 86], [64, 124], [80, 154]],
        rightArm: [[114, 88], [128, 124], [116, 154]],
        leftLeg: [[86, 150], [72, 194], [92, 238]],
        rightLeg: [[109, 150], [132, 184], [118, 238]],
      },
    ],
  },
  {
    id: 'city-stride',
    name: 'City stride',
    category: 'Her',
    sub: 'Walking',
    figures: [
      {
        type: 'fem',
        head: [102, 42, 13],
        shoulders: [84, 68, 118, 70],
        waist: [100, 112],
        hips: [86, 134, 114, 134],
        leftArm: [[84, 68], [66, 100], [56, 128]],
        rightArm: [[118, 70], [130, 102], [144, 128]],
        leftLeg: [[91, 134], [76, 186], [62, 238]],
        rightLeg: [[109, 134], [120, 186], [138, 238]],
      },
    ],
  },
  {
    id: 'hair-toss',
    name: 'Hair toss',
    category: 'Her',
    sub: 'Standing',
    figures: [
      {
        type: 'fem',
        head: [94, 44, 13],
        shoulders: [82, 70, 116, 68],
        waist: [101, 114],
        hips: [86, 136, 118, 134],
        leftArm: [[82, 70], [66, 108], [76, 140]],
        rightArm: [[116, 68], [136, 48], [110, 36]],
        leftLeg: [[91, 136], [86, 188], [84, 240]],
        rightLeg: [[112, 135], [122, 186], [116, 240]],
      },
    ],
  },

  // ================= HIM =================
  {
    id: 'hands-pockets',
    name: 'Hands in pockets',
    category: 'Him',
    sub: 'Standing',
    figures: [
      {
        type: 'masc',
        head: [100, 40, 13.5],
        shoulders: [76, 68, 124, 68],
        waist: [100, 116],
        hips: [83, 138, 117, 138],
        leftArm: [[76, 68], [65, 106], [84, 138]],
        rightArm: [[124, 68], [135, 106], [116, 138]],
        leftLeg: [[90, 138], [86, 190], [82, 242]],
        rightLeg: [[110, 138], [115, 190], [118, 242]],
      },
    ],
  },
  {
    id: 'jacket-sling',
    name: 'Jacket slung',
    category: 'Him',
    sub: 'Walking',
    figures: [
      {
        type: 'masc',
        head: [98, 40, 13.5],
        shoulders: [76, 68, 122, 66],
        waist: [100, 116],
        hips: [84, 136, 116, 136],
        leftArm: [[76, 68], [62, 102], [58, 136]],
        rightArm: [[122, 66], [138, 46], [118, 60]],
        leftLeg: [[90, 136], [76, 188], [64, 240]],
        rightLeg: [[110, 136], [124, 186], [138, 240]],
      },
    ],
  },
  {
    id: 'steps-sit',
    name: 'Steps sit',
    category: 'Him',
    sub: 'Sitting',
    figures: [
      {
        type: 'masc',
        head: [100, 56, 13.5],
        shoulders: [76, 84, 124, 84],
        waist: [100, 126],
        hips: [82, 148, 118, 148],
        leftArm: [[76, 84], [64, 126], [82, 166]],
        rightArm: [[124, 84], [136, 126], [118, 166]],
        leftLeg: [[88, 148], [72, 186], [76, 238]],
        rightLeg: [[112, 148], [132, 186], [122, 238]],
      },
    ],
  },
  {
    id: 'side-gaze',
    name: 'Side gaze',
    category: 'Him',
    sub: 'Close-ups',
    scale: 'closeup',
    figures: [
      {
        type: 'masc',
        head: [106, 80, 23],
        shoulders: [56, 138, 140, 134],
        waist: [98, 222],
        hips: [68, 256, 132, 256],
        leftArm: [[56, 138], [48, 200], [64, 248]],
        rightArm: [[140, 134], [150, 198], [134, 248]],
      },
    ],
  },
  {
    id: 'wall-lean',
    name: 'Wall lean',
    category: 'Him',
    sub: 'Standing',
    figures: [
      {
        type: 'masc',
        head: [92, 42, 13.5],
        shoulders: [72, 70, 118, 72],
        waist: [98, 116],
        hips: [84, 138, 118, 138],
        leftArm: [[72, 70], [66, 108], [86, 136]],
        rightArm: [[118, 72], [132, 106], [114, 134]],
        leftLeg: [[90, 138], [94, 190], [92, 242]],
        rightLeg: [[112, 138], [126, 184], [108, 232]],
      },
    ],
  },

  // ================= COUPLES =================
  {
    id: 'cheek-kiss',
    name: 'Cheek kiss',
    category: 'Couples',
    sub: 'Close-ups',
    scale: 'closeup',
    figures: [
      {
        type: 'masc',
        tone: 'back',
        head: [78, 80, 21],
        shoulders: [38, 136, 108, 134],
        waist: [74, 222],
        hips: [46, 256, 102, 256],
        leftArm: [[38, 136], [34, 198], [52, 248]],
        rightArm: [[108, 134], [134, 168], [148, 154]],
      },
      {
        type: 'fem',
        head: [118, 92, 20],
        shoulders: [88, 144, 156, 144],
        waist: [122, 224],
        hips: [96, 256, 148, 256],
        leftArm: [[88, 144], [78, 198], [92, 244]],
        rightArm: [[156, 144], [164, 198], [148, 246]],
      },
    ],
  },
  {
    id: 'piggyback',
    name: 'Piggyback',
    category: 'Couples',
    sub: 'Standing',
    figures: [
      {
        type: 'fem',
        tone: 'back',
        head: [110, 42, 11.5],
        shoulders: [96, 66, 128, 68],
        waist: [110, 104],
        hips: [98, 124, 124, 124],
        leftArm: [[96, 66], [82, 74], [86, 84]],
        rightArm: [[128, 68], [116, 84], [96, 86]],
        leftLeg: [[100, 124], [82, 144], [98, 168]],
        rightLeg: [[120, 124], [132, 150], [116, 174]],
      },
      {
        type: 'masc',
        head: [86, 56, 12.5],
        shoulders: [68, 82, 112, 82],
        waist: [90, 124],
        hips: [76, 144, 106, 144],
        leftArm: [[68, 82], [62, 118], [82, 136]],
        rightArm: [[112, 82], [118, 118], [104, 138]],
        leftLeg: [[82, 144], [78, 192], [76, 242]],
        rightLeg: [[100, 144], [106, 192], [110, 242]],
      },
    ],
  },
  {
    id: 'the-twirl',
    name: 'The twirl',
    category: 'Couples',
    sub: 'Walking',
    figures: [
      {
        type: 'masc',
        tone: 'back',
        head: [66, 44, 12.5],
        shoulders: [46, 70, 86, 68],
        waist: [66, 114],
        hips: [52, 136, 80, 136],
        leftArm: [[46, 70], [36, 104], [46, 134]],
        rightArm: [[86, 68], [104, 48], [122, 34]],
        leftLeg: [[58, 136], [52, 188], [48, 240]],
        rightLeg: [[74, 136], [82, 188], [88, 240]],
      },
      {
        type: 'fem',
        head: [130, 52, 12],
        shoulders: [114, 76, 148, 78],
        waist: [130, 118],
        hips: [114, 140, 146, 140],
        leftArm: [[114, 76], [116, 52], [122, 34]],
        rightArm: [[148, 78], [168, 96], [176, 114]],
        leftLeg: [[122, 140], [116, 190], [118, 240]],
        rightLeg: [[138, 140], [156, 186], [148, 232]],
      },
    ],
  },
  {
    id: 'follow-me',
    name: 'Follow me',
    category: 'Couples',
    sub: 'Walking',
    figures: [
      {
        type: 'fem',
        head: [108, 46, 13],
        shoulders: [90, 72, 126, 74],
        waist: [106, 116],
        hips: [92, 138, 122, 138],
        leftArm: [[90, 72], [68, 106], [46, 140]],
        rightArm: [[126, 74], [140, 106], [134, 136]],
        leftLeg: [[98, 138], [94, 190], [88, 242]],
        rightLeg: [[116, 138], [122, 188], [128, 240]],
      },
      {
        type: 'masc',
        tone: 'back',
        head: [34, 196, 9],
        shoulders: [22, 224, 48, 224],
        waist: [35, 254],
        hips: [24, 258, 46, 258],
        leftArm: [[22, 224], [18, 248], [24, 258]],
        rightArm: [[48, 224], [54, 180], [46, 140]],
      },
    ],
  },
  {
    id: 'forehead-touch',
    name: 'Forehead touch',
    category: 'Couples',
    sub: 'Close-ups',
    scale: 'closeup',
    figures: [
      {
        type: 'masc',
        tone: 'back',
        head: [78, 82, 21],
        shoulders: [38, 136, 96, 142],
        waist: [68, 222],
        hips: [42, 256, 94, 256],
        leftArm: [[38, 136], [36, 198], [56, 244]],
        rightArm: [[96, 142], [116, 174], [132, 152]],
      },
      {
        type: 'fem',
        head: [122, 86, 20],
        shoulders: [104, 142, 160, 138],
        waist: [132, 222],
        hips: [106, 256, 156, 256],
        leftArm: [[104, 142], [86, 174], [70, 152]],
        rightArm: [[160, 138], [164, 198], [146, 244]],
      },
    ],
  },
  {
    id: 'back-hug',
    name: 'Back hug',
    category: 'Couples',
    sub: 'Standing',
    figures: [
      {
        type: 'masc',
        tone: 'back',
        head: [86, 38, 13],
        shoulders: [64, 64, 114, 66],
        waist: [88, 114],
        hips: [72, 136, 106, 136],
        leftArm: [[64, 64], [60, 102], [96, 116]],
        rightArm: [[114, 66], [126, 102], [102, 116]],
        leftLeg: [[80, 136], [76, 188], [72, 242]],
        rightLeg: [[98, 136], [100, 188], [98, 242]],
      },
      {
        type: 'fem',
        head: [108, 48, 12],
        shoulders: [90, 74, 124, 74],
        waist: [107, 116],
        hips: [92, 138, 122, 138],
        leftArm: [[90, 74], [84, 108], [98, 118]],
        rightArm: [[124, 74], [130, 108], [112, 118]],
        leftLeg: [[99, 138], [98, 190], [96, 242]],
        rightLeg: [[115, 138], [120, 190], [122, 242]],
      },
    ],
  },
  {
    id: 'hand-in-hand',
    name: 'Hand-in-hand walk',
    category: 'Couples',
    sub: 'Walking',
    figures: [
      {
        type: 'masc',
        tone: 'back',
        head: [64, 42, 12.5],
        shoulders: [44, 68, 86, 68],
        waist: [65, 114],
        hips: [50, 136, 80, 136],
        leftArm: [[44, 68], [32, 102], [28, 132]],
        rightArm: [[86, 68], [96, 102], [100, 132]],
        leftLeg: [[56, 136], [46, 188], [38, 240]],
        rightLeg: [[74, 136], [82, 188], [88, 240]],
      },
      {
        type: 'fem',
        head: [134, 48, 12],
        shoulders: [116, 74, 152, 74],
        waist: [134, 116],
        hips: [118, 138, 150, 138],
        leftArm: [[116, 74], [106, 104], [100, 132]],
        rightArm: [[152, 74], [166, 106], [172, 134]],
        leftLeg: [[126, 138], [118, 188], [112, 240]],
        rightLeg: [[142, 138], [154, 188], [162, 240]],
      },
    ],
  },
  {
    id: 'front-spin',
    name: 'Front spin',
    category: 'Couples',
    sub: 'Standing',
    figures: [
      {
        type: 'masc',
        tone: 'back',
        head: [78, 42, 12.5],
        shoulders: [56, 68, 102, 68],
        waist: [79, 114],
        hips: [64, 136, 94, 136],
        leftArm: [[56, 68], [52, 102], [74, 112]],
        rightArm: [[102, 68], [116, 100], [118, 114]],
        leftLeg: [[70, 136], [64, 188], [60, 242]],
        rightLeg: [[88, 136], [94, 188], [98, 242]],
      },
      {
        type: 'fem',
        head: [118, 38, 12],
        shoulders: [100, 62, 134, 62],
        waist: [118, 102],
        hips: [104, 122, 132, 122],
        leftArm: [[100, 62], [86, 56], [80, 68]],
        rightArm: [[134, 62], [152, 46], [164, 34]],
        leftLeg: [[110, 122], [116, 166], [134, 198]],
        rightLeg: [[126, 122], [148, 160], [166, 190]],
      },
    ],
  },
  {
    id: 'cozy-sit',
    name: 'Cozy sit',
    category: 'Couples',
    sub: 'Sitting',
    figures: [
      {
        type: 'masc',
        tone: 'back',
        head: [76, 56, 12.5],
        shoulders: [54, 84, 98, 84],
        waist: [76, 126],
        hips: [60, 148, 94, 148],
        leftArm: [[54, 84], [46, 122], [62, 152]],
        rightArm: [[98, 84], [118, 92], [132, 92]],
        leftLeg: [[68, 148], [56, 188], [60, 238]],
        rightLeg: [[88, 148], [96, 188], [92, 238]],
      },
      {
        type: 'fem',
        head: [120, 64, 12],
        shoulders: [102, 90, 138, 92],
        waist: [120, 130],
        hips: [104, 152, 136, 152],
        leftArm: [[102, 90], [92, 126], [108, 152]],
        rightArm: [[138, 92], [148, 128], [136, 154]],
        leftLeg: [[112, 152], [116, 192], [108, 238]],
        rightLeg: [[128, 152], [144, 190], [134, 238]],
      },
    ],
  },

  // ================= FRIENDS =================
  {
    id: 'shoulder-lean',
    name: 'Shoulder lean',
    category: 'Friends',
    sub: 'Standing',
    figures: [
      {
        type: 'fem',
        tone: 'back',
        head: [70, 44, 12],
        shoulders: [52, 70, 88, 70],
        waist: [70, 114],
        hips: [56, 136, 86, 136],
        leftArm: [[52, 70], [40, 104], [52, 134]],
        rightArm: [[88, 70], [106, 76], [122, 74]],
        leftLeg: [[64, 136], [58, 188], [56, 240]],
        rightLeg: [[78, 136], [84, 188], [82, 240]],
      },
      {
        type: 'fem',
        head: [126, 46, 12],
        shoulders: [108, 72, 144, 72],
        waist: [126, 114],
        hips: [112, 136, 142, 136],
        leftArm: [[108, 72], [96, 108], [106, 136]],
        rightArm: [[144, 72], [158, 106], [144, 134]],
        leftLeg: [[118, 136], [114, 188], [114, 240]],
        rightLeg: [[134, 136], [142, 188], [146, 240]],
      },
    ],
  },
  {
    id: 'squad-walk',
    name: 'Side-by-side walk',
    category: 'Friends',
    sub: 'Walking',
    figures: [
      {
        type: 'fem',
        tone: 'back',
        head: [66, 44, 12],
        shoulders: [48, 70, 84, 70],
        waist: [66, 114],
        hips: [52, 136, 80, 136],
        leftArm: [[48, 70], [36, 102], [30, 130]],
        rightArm: [[84, 70], [92, 104], [96, 130]],
        leftLeg: [[58, 136], [48, 188], [40, 240]],
        rightLeg: [[74, 136], [82, 188], [88, 240]],
      },
      {
        type: 'masc',
        head: [134, 42, 12.5],
        shoulders: [114, 68, 154, 68],
        waist: [134, 114],
        hips: [118, 136, 150, 136],
        leftArm: [[114, 68], [104, 104], [100, 132]],
        rightArm: [[154, 68], [166, 102], [172, 132]],
        leftLeg: [[124, 136], [116, 188], [110, 240]],
        rightLeg: [[144, 136], [156, 188], [164, 240]],
      },
    ],
  },
  {
    id: 'coffee-sit',
    name: 'Cafe sit',
    category: 'Friends',
    sub: 'Sitting',
    figures: [
      {
        type: 'fem',
        tone: 'back',
        head: [66, 58, 12],
        shoulders: [48, 86, 84, 86],
        waist: [66, 126],
        hips: [52, 148, 82, 148],
        leftArm: [[48, 86], [40, 122], [58, 142]],
        rightArm: [[84, 86], [96, 114], [86, 128]],
        leftLeg: [[58, 148], [52, 190], [56, 238]],
        rightLeg: [[76, 148], [82, 190], [74, 238]],
        cup: [86, 124],
      },
      {
        type: 'fem',
        head: [134, 58, 12],
        shoulders: [116, 86, 152, 86],
        waist: [134, 126],
        hips: [118, 148, 148, 148],
        leftArm: [[116, 86], [106, 114], [116, 128]],
        rightArm: [[152, 86], [160, 122], [144, 146]],
        leftLeg: [[124, 148], [118, 190], [126, 238]],
        rightLeg: [[142, 148], [148, 190], [142, 238]],
        cup: [116, 124],
      },
    ],
  },
  {
    id: 'duo-selfie',
    name: 'Bestie selfie',
    category: 'Friends',
    sub: 'Close-ups',
    scale: 'closeup',
    figures: [
      {
        type: 'fem',
        tone: 'back',
        head: [76, 88, 19],
        shoulders: [40, 140, 102, 142],
        waist: [72, 224],
        hips: [46, 256, 98, 256],
        leftArm: [[40, 140], [34, 196], [52, 244]],
        rightArm: [[102, 142], [112, 196], [102, 244]],
      },
      {
        type: 'fem',
        head: [120, 84, 19],
        shoulders: [96, 138, 154, 136],
        waist: [124, 224],
        hips: [100, 256, 150, 256],
        leftArm: [[96, 138], [88, 194], [100, 244]],
        rightArm: [[154, 136], [174, 104], [166, 62]],
        phone: [168, 52, -16],
      },
    ],
  },
];

// Hilfsfunktion: Nahtlose, organisch verjüngte 3D-Mannequin-Kapsel (Gliedmaßen)
function renderMannequinLimb(x1, y1, r1, x2, y2, r2, fill, key) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const d = `M ${(x1 + nx * r1).toFixed(1)} ${(y1 + ny * r1).toFixed(1)} L ${(x2 + nx * r2).toFixed(1)} ${(y2 + ny * r2).toFixed(1)} L ${(x2 - nx * r2).toFixed(1)} ${(y2 - ny * r2).toFixed(1)} L ${(x1 - nx * r1).toFixed(1)} ${(y1 - ny * r1).toFixed(1)} Z`;

  return (
    <g key={key} fill={fill}>
      <path d={d} />
      <circle cx={x1} cy={y1} r={r1} />
      <circle cx={x2} cy={y2} r={r2} />
    </g>
  );
}

// Stilvolle, minimalistische elfenbein-/sandfarbene 3D-Mannequin-Vektor-Silhouette
function MannequinPoseSvg({ pose, variant = 'card', className = 'w-full h-full' }) {
  const uid = React.useId().replace(/:/g, '');
  const isOverlay = variant === 'overlay';
  const bodyGradId = `ivory-body-${uid}`;
  const backGradId = `ivory-back-${uid}`;
  const headGradId = `ivory-head-${uid}`;
  const shadowId = `ivory-shadow-${uid}`;

  return (
    <svg viewBox="0 0 200 260" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={bodyGradId} gradientUnits="userSpaceOnUse" x1="35" y1="30" x2="170" y2="230">
          <stop offset="0%" stopColor={isOverlay ? '#FFFDF8' : '#FAF4EA'} />
          <stop offset="42%" stopColor={isOverlay ? '#F1E5D3' : '#E7D7C2'} />
          <stop offset="82%" stopColor={isOverlay ? '#D7C3AA' : '#C9B399'} />
          <stop offset="100%" stopColor={isOverlay ? '#BFA88E' : '#B39B7E'} />
        </linearGradient>

        <linearGradient id={backGradId} gradientUnits="userSpaceOnUse" x1="25" y1="30" x2="160" y2="230">
          <stop offset="0%" stopColor={isOverlay ? '#F3E7D6' : '#ECE0CE'} />
          <stop offset="50%" stopColor={isOverlay ? '#D7C4AC' : '#D0BC9F'} />
          <stop offset="100%" stopColor={isOverlay ? '#B59E84' : '#AA9277'} />
        </linearGradient>

        <radialGradient id={headGradId} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="48%" stopColor={isOverlay ? '#EFE2CE' : '#E8D8C3'} />
          <stop offset="100%" stopColor={isOverlay ? '#C0A98E' : '#B69D81'} />
        </radialGradient>

        <filter id={shadowId} x="-15%" y="-10%" width="130%" height="125%">
          <feDropShadow
            dx="0"
            dy={isOverlay ? '2' : '4'}
            stdDeviation={isOverlay ? '3' : '3.5'}
            floodColor={isOverlay ? '#000000' : '#6A5640'}
            floodOpacity={isOverlay ? '0.45' : '0.16'}
          />
        </filter>
      </defs>

      <g filter={`url(#${shadowId})`}>
        {pose.figures.map((fig, fIdx) => {
          const isFem = fig.type === 'fem';
          const isCloseup = pose.scale === 'closeup';
          const fillMain = fig.tone === 'back' ? `url(#${backGradId})` : `url(#${bodyGradId})`;
          const fillHead = fig.tone === 'back' ? `url(#${backGradId})` : `url(#${headGradId})`;
          const [hx, hy, hr] = fig.head;
          const [slx, sly, srx, sry] = fig.shoulders;
          const [wx, wy] = fig.waist;
          const [hlx, hly, hrx, hry] = fig.hips;

          const shoulderMidX = (slx + srx) / 2;
          const shoulderMidY = (sly + sry) / 2;
          const shoulderSpan = Math.hypot(srx - slx, sry - sly);
          const waistHalf = shoulderSpan * (isFem ? 0.31 : 0.39);

          const upperArmR = isCloseup ? 11.5 : isFem ? 5.8 : 6.8;
          const elbowR = isCloseup ? 9.5 : isFem ? 4.8 : 5.6;
          const handR = isCloseup ? 7.5 : isFem ? 4.0 : 4.5;
          const thighR = isFem ? 8.2 : 8.6;
          const kneeR = isFem ? 5.6 : 6.0;
          const footR = isFem ? 4.4 : 5.0;

          const torsoPath = `
            M ${slx} ${sly}
            Q ${shoulderMidX} ${shoulderMidY - (isCloseup ? 6 : 3)} ${srx} ${sry}
            Q ${(wx + waistHalf).toFixed(1)} ${wy} ${hrx} ${hry}
            Q ${((hlx + hrx) / 2).toFixed(1)} ${((hly + hry) / 2 + (isCloseup ? 8 : 9)).toFixed(1)} ${hlx} ${hly}
            Q ${(wx - waistHalf).toFixed(1)} ${wy} ${slx} ${sly}
            Z
          `;

          return (
            <g key={fIdx}>
              {/* Beine */}
              {fig.leftLeg && (
                <>
                  {renderMannequinLimb(
                    fig.leftLeg[0][0], fig.leftLeg[0][1], thighR,
                    fig.leftLeg[1][0], fig.leftLeg[1][1], kneeR,
                    fillMain, `ll1-${fIdx}`
                  )}
                  {renderMannequinLimb(
                    fig.leftLeg[1][0], fig.leftLeg[1][1], kneeR,
                    fig.leftLeg[2][0], fig.leftLeg[2][1], footR,
                    fillMain, `ll2-${fIdx}`
                  )}
                </>
              )}
              {fig.rightLeg && (
                <>
                  {renderMannequinLimb(
                    fig.rightLeg[0][0], fig.rightLeg[0][1], thighR,
                    fig.rightLeg[1][0], fig.rightLeg[1][1], kneeR,
                    fillMain, `rl1-${fIdx}`
                  )}
                  {renderMannequinLimb(
                    fig.rightLeg[1][0], fig.rightLeg[1][1], kneeR,
                    fig.rightLeg[2][0], fig.rightLeg[2][1], footR,
                    fillMain, `rl2-${fIdx}`
                  )}
                </>
              )}

              {/* Torso & Schulter-Kugeln */}
              <path
                d={torsoPath}
                fill={fillMain}
                stroke={isOverlay ? 'rgba(255,253,245,0.45)' : 'rgba(255,255,255,0.5)'}
                strokeWidth="0.9"
              />
              <circle cx={slx} cy={sly} r={upperArmR} fill={fillMain} />
              <circle cx={srx} cy={sry} r={upperArmR} fill={fillMain} />

              {/* Hals */}
              {renderMannequinLimb(
                hx, hy + hr * 0.72, hr * 0.34,
                shoulderMidX, shoulderMidY, hr * 0.38,
                fillMain, `neck-${fIdx}`
              )}

              {/* Arme */}
              {fig.leftArm && (
                <>
                  {renderMannequinLimb(
                    fig.leftArm[0][0], fig.leftArm[0][1], upperArmR,
                    fig.leftArm[1][0], fig.leftArm[1][1], elbowR,
                    fillMain, `la1-${fIdx}`
                  )}
                  {renderMannequinLimb(
                    fig.leftArm[1][0], fig.leftArm[1][1], elbowR,
                    fig.leftArm[2][0], fig.leftArm[2][1], handR,
                    fillMain, `la2-${fIdx}`
                  )}
                </>
              )}
              {fig.rightArm && (
                <>
                  {renderMannequinLimb(
                    fig.rightArm[0][0], fig.rightArm[0][1], upperArmR,
                    fig.rightArm[1][0], fig.rightArm[1][1], elbowR,
                    fillMain, `ra1-${fIdx}`
                  )}
                  {renderMannequinLimb(
                    fig.rightArm[1][0], fig.rightArm[1][1], elbowR,
                    fig.rightArm[2][0], fig.rightArm[2][1], handR,
                    fillMain, `ra2-${fIdx}`
                  )}
                </>
              )}

              {/* Kopf (3D-Mannequin-Oval mit sanftem Glanz) */}
              <ellipse
                cx={hx}
                cy={hy}
                rx={hr * 0.88}
                ry={hr * 1.04}
                fill={fillHead}
                stroke={isOverlay ? 'rgba(255,253,245,0.55)' : 'rgba(255,255,255,0.55)'}
                strokeWidth="0.9"
              />

              {/* Optionale minimale Requisiten (Smartphone für Selfie / Tasse für Cafe) */}
              {fig.phone && (
                <rect
                  x={fig.phone[0] - 5}
                  y={fig.phone[1] - 9}
                  width="10"
                  height="18"
                  rx="2.5"
                  transform={`rotate(${fig.phone[2]} ${fig.phone[0]} ${fig.phone[1]})`}
                  fill="#B69F84"
                  stroke="#FFFDF9"
                  strokeWidth="1"
                />
              )}
              {fig.cup && (
                <rect
                  x={fig.cup[0] - 4}
                  y={fig.cup[1] - 5}
                  width="8"
                  height="10"
                  rx="2"
                  fill="#C4AE94"
                  stroke="#FFFDF9"
                  strokeWidth="0.8"
                />
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

// Extrahiert per Canvas-Kontrast- & Sobel-Kantenfilter automatisch eine halbtransparente Silhouette aus einem Upload-Foto
function extractPoseSilhouetteFromImage(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 400;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(48, Math.round(img.width * scale));
        const h = Math.max(48, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Canvas unavailable');

        ctx.drawImage(img, 0, 0, w, h);
        const src = ctx.getImageData(0, 0, w, h);
        const data = src.data;

        // Graustufen-Puffer & durchschnittliche Rand-Hintergrundfarbe ermitteln
        const gray = new Float32Array(w * h);
        let bgR = 0;
        let bgG = 0;
        let bgB = 0;
        let bgCount = 0;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const p = (y * w + x) * 4;
            const r = data[p];
            const g = data[p + 1];
            const b = data[p + 2];
            gray[y * w + x] = 0.299 * r + 0.587 * g + 0.114 * b;
            if (x < 6 || x >= w - 6 || y < 6 || y >= h - 6) {
              bgR += r;
              bgG += g;
              bgB += b;
              bgCount += 1;
            }
          }
        }
        bgR /= Math.max(1, bgCount);
        bgG /= Math.max(1, bgCount);
        bgB /= Math.max(1, bgCount);

        const out = ctx.createImageData(w, h);
        const od = out.data;

        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            const sx =
              -gray[idx - w - 1] + gray[idx - w + 1] -
              2 * gray[idx - 1] + 2 * gray[idx + 1] -
              gray[idx + w - 1] + gray[idx + w + 1];
            const sy =
              -gray[idx - w - 1] - 2 * gray[idx - w] - gray[idx - w + 1] +
              gray[idx + w - 1] + 2 * gray[idx + w] + gray[idx + w + 1];
            const edge = Math.min(255, Math.hypot(sx, sy) * 0.72);

            const p = idx * 4;
            const colorDist = Math.hypot(data[p] - bgR, data[p + 1] - bgG, data[p + 2] - bgB);
            const nx = (x / w - 0.5) * 2;
            const ny = (y / h - 0.5) * 2;
            const centerWeight = Math.max(0.22, 1 - (nx * nx * 0.5 + ny * ny * 0.35));

            const fgAlpha = colorDist > 40 ? Math.min(135, (colorDist - 40) * 1.15 * centerWeight) : 0;
            const edgeAlpha = edge > 32 ? Math.min(245, (edge - 22) * 1.8) : 0;
            const alpha = Math.max(fgAlpha, edgeAlpha);

            if (alpha > 14) {
              const isContour = edgeAlpha > fgAlpha + 18;
              od[p] = isContour ? 255 : 238;
              od[p + 1] = isContour ? 250 : 226;
              od[p + 2] = isContour ? 236 : 206;
              od[p + 3] = Math.round(alpha);
            }
          }
        }

        ctx.putImageData(out, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode image'));
    };
    img.src = objectUrl;
  });
}

// Demo-Szenen für interaktives Testing ohne Kamera
const DEMO_SCENES = [
  { id: 'mediterranean', label: 'Mediterranean' },
  { id: 'modernist', label: 'Modernist' },
];

// Pro Controls: Verschlusszeiten, ISO-Stufen und EV-Skala (-2.0 bis +2.0 in 0.1-Schritten)
const SHUTTER_STEPS = [
  { label: '1/30', denom: 30, major: true },
  { label: '1/60', denom: 60, major: true },
  { label: '1/125', denom: 125, major: true },
  { label: '1/250', denom: 250, major: true },
  { label: '1/500', denom: 500, major: true },
  { label: '1/1000', denom: 1000, major: true },
  { label: '1/2000', denom: 2000, major: true },
];
const DEFAULT_SHUTTER_INDEX = 2; // 1/125

const ISO_STEPS = [
  { label: '50', value: 50, major: true },
  { label: '100', value: 100, major: true },
  { label: '200', value: 200, major: true },
  { label: '400', value: 400, major: true },
  { label: '800', value: 800, major: true },
  { label: '1600', value: 1600, major: true },
  { label: '3200', value: 3200, major: true },
];
const DEFAULT_ISO_INDEX = 3; // ISO 400

const EV_STEPS = Array.from({ length: 41 }, (_, i) => {
  const val = Number((-2.0 + i * 0.1).toFixed(1));
  const major = i % 5 === 0;
  return {
    value: val,
    label: val > 0 ? `+${val.toFixed(1)}` : val.toFixed(1),
    major,
  };
});
const DEFAULT_EV_INDEX = 20; // EV 0.0

// Erzeugt eine kachelbare Film-/Sensor-Rausch-Textur für ISO 1600/3200
function createNoiseCanvas(size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const imgData = ctx.createImageData(size, size);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.floor(Math.random() * 256);
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

// Horizont-Wasserwaage im Sucher-Zentrum (leuchtet bei exakt 0° hell auf)
function HorizonLevel({ angle }) {
  const isLevel = Math.abs(angle) <= 1.2;
  const clampedAngle = Math.max(-45, Math.min(45, angle));

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center">
      <div className="relative w-44 h-8 flex items-center justify-center">
        {/* Linker & rechter Referenz-Strich (fest, waagerecht) */}
        <span
          className={`absolute left-0 h-[1.5px] w-7 rounded-full transition-all duration-200 ${
            isLevel
              ? 'bg-[#E8C547] shadow-[0_0_10px_rgba(232,197,71,0.95)] opacity-100'
              : 'bg-white/45 opacity-75'
          }`}
        />
        <span
          className={`absolute right-0 h-[1.5px] w-7 rounded-full transition-all duration-200 ${
            isLevel
              ? 'bg-[#E8C547] shadow-[0_0_10px_rgba(232,197,71,0.95)] opacity-100'
              : 'bg-white/45 opacity-75'
          }`}
        />

        {/* Rotierender mittlerer Neigungs-Balken */}
        <div
          style={{ transform: `rotate(${-clampedAngle}deg)` }}
          className="relative flex items-center justify-center transition-transform duration-75 ease-out"
        >
          <span
            className={`block rounded-full transition-all duration-200 ${
              isLevel
                ? 'w-24 h-[2px] bg-[#E8C547] shadow-[0_0_14px_rgba(232,197,71,1)]'
                : 'w-20 h-[1.5px] bg-[#E8C547]/75'
            }`}
          />
          <span
            className={`absolute w-1.5 h-1.5 rounded-full transition-all duration-200 ${
              isLevel
                ? 'bg-[#FFF5C0] shadow-[0_0_8px_rgba(232,197,71,1)] scale-110'
                : 'bg-[#E8C547]/80 scale-90'
            }`}
          />
        </div>

        {/* Dezente Grad-Anzeige bei Neigung */}
        {!isLevel && (
          <span className="absolute -bottom-3 font-mono text-[9px] text-[#E8C547]/85 tracking-wider">
            {clampedAngle > 0 ? `+${Math.round(clampedAngle)}°` : `${Math.round(clampedAngle)}°`}
          </span>
        )}
      </div>
    </div>
  );
}

// Interaktives horizontales Skalen-Lineal (Touch-Drag, Maus-Drag, Scrollrad & Klick)
function ProRulerDial({ steps, selectedIndex, onChangeIndex, stepWidth = 48, subTicks = 3, isAuto = false }) {
  const [dragOffset, setDragOffset] = useState(0);
  const dragStateRef = useRef({ active: false, startX: 0, startIndex: 0 });
  const wheelAccumRef = useRef(0);

  const handlePointerDown = (e) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startIndex: selectedIndex,
    };
    setDragOffset(0);
  };

  const handlePointerMove = (e) => {
    e.stopPropagation();
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const rawIndex = dragStateRef.current.startIndex - dx / stepWidth;
    const clamped = Math.max(0, Math.min(steps.length - 1, rawIndex));
    const rounded = Math.round(clamped);
    setDragOffset(clamped - rounded);
    if (rounded !== selectedIndex) {
      onChangeIndex(rounded);
    }
  };

  const handlePointerUp = (e) => {
    e.stopPropagation();
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setDragOffset(0);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Capture bereits freigegeben
    }
  };

  const handleWheel = (e) => {
    e.stopPropagation();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    wheelAccumRef.current += delta;
    if (Math.abs(wheelAccumRef.current) >= 24) {
      const dir = wheelAccumRef.current > 0 ? 1 : -1;
      wheelAccumRef.current = 0;
      const next = Math.max(0, Math.min(steps.length - 1, selectedIndex + dir));
      if (next !== selectedIndex) {
        onChangeIndex(next);
      }
    }
  };

  const effectiveIndex = selectedIndex + dragOffset;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      style={{
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 16%, black 84%, transparent 100%)',
        maskImage:
          'linear-gradient(to right, transparent 0%, black 16%, black 84%, transparent 100%)',
      }}
      className={`relative w-full h-11 overflow-hidden cursor-ew-resize select-none touch-none ${
        isAuto ? 'opacity-55' : 'opacity-100'
      } transition-opacity`}
    >
      {/* Fester gelber Indikator-Strich in der Mitte */}
      <div className="absolute left-1/2 top-0.5 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center">
        <span className="w-[2px] h-5 bg-[#E8C547] rounded-full shadow-[0_0_8px_rgba(232,197,71,0.9)]" />
      </div>

      {/* Bewegliche Skalen-Schiene */}
      <div
        style={{
          transform: `translateX(${-effectiveIndex * stepWidth}px)`,
          transition: dragStateRef.current.active ? 'none' : 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="absolute left-1/2 top-0 bottom-0 will-change-transform"
      >
        {steps.map((step, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <div
              key={`${step.label}-${idx}`}
              style={{ left: `${idx * stepWidth}px` }}
              className="absolute top-0 bottom-0 -translate-x-1/2 flex flex-col items-center"
            >
              {/* Haupt- oder Fein-Teilstrich */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex(idx);
                }}
                className="flex flex-col items-center pt-1.5 px-1 focus:outline-none"
                aria-label={step.label}
              >
                <span
                  className={`block w-[1.5px] rounded-full transition-colors ${
                    step.major
                      ? isSelected && !isAuto
                        ? 'h-4 bg-[#E8C547]'
                        : 'h-3.5 bg-white/70'
                      : isSelected && !isAuto
                        ? 'h-3 bg-[#E8C547]'
                        : 'h-2 bg-white/30 mt-1'
                  }`}
                />
                {step.major && (
                  <span
                    className={`mt-1 font-mono text-[10px] leading-none tracking-tight whitespace-nowrap transition-colors ${
                      isSelected && !isAuto
                        ? 'text-[#E8C547] font-semibold'
                        : 'text-white/60'
                    }`}
                  >
                    {step.label}
                  </span>
                )}
              </button>

              {/* Dekorative Zwischen-Teilstriche bei größeren Schrittweiten (ISO & Shutter) */}
              {subTicks > 0 && idx < steps.length - 1 &&
                Array.from({ length: subTicks }, (_, sIdx) => {
                  const subOffset = ((sIdx + 1) / (subTicks + 1)) * stepWidth;
                  return (
                    <span
                      key={sIdx}
                      style={{ left: `calc(50% + ${subOffset}px)` }}
                      className="absolute top-2.5 w-[1px] h-2 bg-white/25 pointer-events-none"
                    />
                  );
                })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Zeichnet eine kontrastreiche, CORS-freie prozedurale Szene direkt auf ein Canvas
function drawDemoScene(ctx, width, height, scene = 'mediterranean', facingMode = 'environment', panX = 0, panY = 0) {
  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // Leichter Overscan + Pan/Tilt-Versatz für interaktives Ausrichten im Demo-Modus
  const ox = panX * width * 0.22;
  const oy = panY * height * 0.22;
  ctx.translate(width / 2 + ox, height / 2 + oy);
  ctx.scale(1.26, 1.26);
  ctx.translate(-width / 2, -height / 2);

  if (facingMode === 'user') {
    // Frontkamera Demo-Modus: Warmes Editorial-Studio-Portrait-Setting
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#2C231D');
    bgGrad.addColorStop(0.5, '#4A3628');
    bgGrad.addColorStop(1, '#1A1411');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const keyLight = ctx.createRadialGradient(width * 0.38, height * 0.32, 20, width * 0.5, height * 0.4, width * 0.65);
    keyLight.addColorStop(0, 'rgba(232, 197, 71, 0.38)');
    keyLight.addColorStop(0.5, 'rgba(217, 155, 102, 0.16)');
    keyLight.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = keyLight;
    ctx.fillRect(0, 0, width, height);

    // Lichtstreifen
    ctx.fillStyle = 'rgba(255, 232, 195, 0.08)';
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(width * (0.15 + i * 0.22), 0);
      ctx.rotate(0.22);
      ctx.fillRect(0, -100, width * 0.08, height * 1.3);
      ctx.restore();
    }

    // Portrait-Silhouette
    ctx.fillStyle = '#14100D';
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height * 0.92, width * 0.34, height * 0.2, 0, Math.PI, 0, false);
    ctx.lineTo(width * 0.84, height);
    ctx.lineTo(width * 0.16, height);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(width * 0.44, height * 0.56, width * 0.12, height * 0.18);
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height * 0.42, width * 0.15, height * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rim-Light Kontur
    ctx.strokeStyle = 'rgba(232, 197, 71, 0.65)';
    ctx.lineWidth = Math.max(3, width * 0.005);
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.42, width * 0.155, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (scene === 'modernist') {
    // Szene 2: Minimalistische Beton- & Glas-Architektur mit harten geometrischen Schatten
    const sky = ctx.createLinearGradient(0, 0, 0, height * 0.7);
    sky.addColorStop(0, '#0F2537');
    sky.addColorStop(0.55, '#2E5B7D');
    sky.addColorStop(1, '#E6B98A');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Haupt-Betonbauwerk rechts
    ctx.fillStyle = '#D6D1C9';
    ctx.fillRect(width * 0.44, height * 0.18, width * 0.56, height * 0.68);
    // Harter Schlagschatten
    ctx.fillStyle = '#53585E';
    ctx.beginPath();
    ctx.moveTo(width * 0.44, height * 0.18);
    ctx.lineTo(width * 0.58, height * 0.28);
    ctx.lineTo(width * 0.58, height * 0.86);
    ctx.lineTo(width * 0.44, height * 0.86);
    ctx.closePath();
    ctx.fill();

    // Glasfassade mit Reflexionen
    const glass = ctx.createLinearGradient(width * 0.58, height * 0.26, width * 0.92, height * 0.72);
    glass.addColorStop(0, '#1B384F');
    glass.addColorStop(0.5, '#3E6F94');
    glass.addColorStop(1, '#102230');
    ctx.fillStyle = glass;
    ctx.fillRect(width * 0.62, height * 0.28, width * 0.32, height * 0.44);

    // Fenster-Raster
    ctx.strokeStyle = '#E8C547';
    ctx.lineWidth = Math.max(1.5, width * 0.0025);
    ctx.strokeRect(width * 0.62, height * 0.28, width * 0.32, height * 0.44);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    for (let i = 1; i <= 3; i++) {
      const y = height * (0.28 + i * 0.11);
      ctx.beginPath();
      ctx.moveTo(width * 0.62, y);
      ctx.lineTo(width * 0.94, y);
      ctx.stroke();
    }

    // Minimalistischer Reflexionspool unten
    const pool = ctx.createLinearGradient(0, height * 0.74, 0, height);
    pool.addColorStop(0, '#192C3A');
    pool.addColorStop(1, '#091118');
    ctx.fillStyle = pool;
    ctx.fillRect(0, height * 0.74, width, height * 0.26);

    // Sonnige Beton-Kante links
    ctx.fillStyle = '#E5DDD3';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.34);
    ctx.lineTo(width * 0.28, height * 0.48);
    ctx.lineTo(width * 0.28, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    return;
  }

  // Szene 1 (Standard): Mediterraner Bogen, Küstenvilla, Zypressen, azurblaues Meer & Segelboot
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.62);
  skyGrad.addColorStop(0, '#193B5E');
  skyGrad.addColorStop(0.45, '#4A7CA3');
  skyGrad.addColorStop(0.8, '#DF9D63');
  skyGrad.addColorStop(1, '#F6CE90');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Golden-Hour Sonne
  const sunGrad = ctx.createRadialGradient(width * 0.68, height * 0.36, 8, width * 0.68, height * 0.36, width * 0.3);
  sunGrad.addColorStop(0, 'rgba(255, 246, 218, 0.96)');
  sunGrad.addColorStop(0.32, 'rgba(246, 201, 134, 0.45)');
  sunGrad.addColorStop(1, 'rgba(246, 201, 134, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, width, height * 0.75);

  // Entfernte Küstenlinie
  ctx.fillStyle = '#334B61';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.56);
  ctx.quadraticCurveTo(width * 0.25, height * 0.49, width * 0.52, height * 0.54);
  ctx.quadraticCurveTo(width * 0.78, height * 0.57, width, height * 0.5);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Azurblaues Meer
  const seaGrad = ctx.createLinearGradient(0, height * 0.54, 0, height * 0.74);
  seaGrad.addColorStop(0, '#1C4E73');
  seaGrad.addColorStop(1, '#122E45');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, height * 0.54, width, height * 0.2);

  // Kleines Segelboot auf dem Meer (Kontrast-Hotspot)
  ctx.fillStyle = '#FFF9EE';
  ctx.beginPath();
  ctx.moveTo(width * 0.61, height * 0.59);
  ctx.lineTo(width * 0.61, height * 0.51);
  ctx.lineTo(width * 0.66, height * 0.59);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241B15';
  ctx.fillRect(width * 0.59, height * 0.59, width * 0.08, height * 0.012);

  // Küstenvilla & Zypressen links
  ctx.fillStyle = '#EFE3D1';
  ctx.fillRect(width * 0.23, height * 0.47, width * 0.16, height * 0.12);
  ctx.fillStyle = '#B86A4B';
  ctx.beginPath();
  ctx.moveTo(width * 0.21, height * 0.47);
  ctx.lineTo(width * 0.31, height * 0.42);
  ctx.lineTo(width * 0.41, height * 0.47);
  ctx.closePath();
  ctx.fill();

  // Zypressen
  ctx.fillStyle = '#1E3528';
  [0.2, 0.43, 0.46].forEach((cx, idx) => {
    ctx.beginPath();
    ctx.ellipse(width * cx, height * (0.51 + idx * 0.01), width * 0.018, height * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Travertin-Terrasse
  const floorGrad = ctx.createLinearGradient(0, height * 0.7, 0, height);
  floorGrad.addColorStop(0, '#CCA986');
  floorGrad.addColorStop(0.55, '#9C7A5B');
  floorGrad.addColorStop(1, '#473629');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, height * 0.7, width, height * 0.3);

  // Lichtkegel auf der Terrasse
  ctx.fillStyle = 'rgba(255, 224, 175, 0.22)';
  ctx.beginPath();
  ctx.moveTo(width * 0.25, height * 0.7);
  ctx.lineTo(width * 0.75, height * 0.7);
  ctx.lineTo(width * 0.9, height);
  ctx.lineTo(width * 0.1, height);
  ctx.closePath();
  ctx.fill();

  // Mediterraner Architektur-Bogen im Vordergrund
  ctx.fillStyle = '#DBC4A7';
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.moveTo(width * 0.17, height);
  ctx.lineTo(width * 0.17, height * 0.4);
  ctx.arc(width * 0.5, height * 0.4, width * 0.33, Math.PI, 0, false);
  ctx.lineTo(width * 0.83, height);
  ctx.closePath();
  ctx.fill('evenodd');

  // Innere Schattenkante des Bogens
  ctx.strokeStyle = 'rgba(72, 50, 33, 0.5)';
  ctx.lineWidth = Math.max(12, width * 0.028);
  ctx.beginPath();
  ctx.moveTo(width * 0.184, height);
  ctx.lineTo(width * 0.184, height * 0.4);
  ctx.arc(width * 0.5, height * 0.4, width * 0.316, Math.PI, 0, false);
  ctx.lineTo(width * 0.816, height);
  ctx.stroke();

  ctx.restore();
}

// SVG-Kompositions- und Posen-Guides für den Sucher
function PoseOverlay({ mode }) {
  if (mode === 'off') return null;

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10 transition-opacity duration-300">
      {mode === 'portrait' && (
        <svg viewBox="0 0 300 400" className="w-4/5 h-4/5 opacity-45">
          {/* Kopf-Oval & Schulterlinie */}
          <ellipse
            cx="150"
            cy="138"
            rx="54"
            ry="70"
            fill="none"
            stroke="white"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />
          <line x1="92" y1="132" x2="208" y2="132" stroke="#E8C547" strokeWidth="1" strokeDasharray="3 4" />
          <path
            d="M 42 360 C 48 275, 95 245, 150 245 C 205 245, 252 275, 258 360"
            fill="none"
            stroke="white"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />
        </svg>
      )}

      {mode === 'fullbody' && (
        <svg viewBox="0 0 300 400" className="w-4/5 h-5/6 opacity-45">
          {/* Kopf bis Fuß Kompositions-Silhouette */}
          <circle cx="150" cy="68" r="24" fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="5 5" />
          <path
            d="M 110 112 L 190 112 L 180 225 L 120 225 Z"
            fill="none"
            stroke="white"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />
          <line x1="132" y1="225" x2="118" y2="365" stroke="white" strokeWidth="1.5" strokeDasharray="5 5" />
          <line x1="168" y1="225" x2="182" y2="365" stroke="white" strokeWidth="1.5" strokeDasharray="5 5" />
          <line x1="60" y1="368" x2="240" y2="368" stroke="#E8C547" strokeWidth="1" strokeDasharray="4 4" />
        </svg>
      )}

      {mode === 'street' && (
        <svg viewBox="0 0 300 400" className="w-full h-full opacity-40">
          {/* Street / Candid Fluchtlinien & Subjekt-Rahmen */}
          <line x1="0" y1="210" x2="300" y2="210" stroke="#E8C547" strokeWidth="1" strokeDasharray="4 6" />
          <line x1="100" y1="0" x2="100" y2="400" stroke="white" strokeWidth="1" strokeDasharray="4 6" />
          <line x1="0" y1="400" x2="150" y2="210" stroke="white" strokeWidth="0.9" strokeDasharray="3 5" />
          <line x1="300" y1="400" x2="150" y2="210" stroke="white" strokeWidth="0.9" strokeDasharray="3 5" />
          <circle cx="100" cy="145" r="22" fill="none" stroke="white" strokeWidth="1.3" strokeDasharray="5 5" />
          <path d="M 65 340 C 70 250, 82 215, 100 215 C 118 215, 130 250, 135 340" fill="none" stroke="white" strokeWidth="1.3" strokeDasharray="5 5" />
        </svg>
      )}
    </div>
  );
}

// ================= ANALOG-FILM-EDITOR: PRESETS & CANVAS-ENGINE =================
const GALLERY_STORAGE_KEY = 'framed_analog_gallery_v1';

const DEFAULT_EDITOR_STATE = {
  look: 'original',
  lookIntensity: 100,
  exposure: 0,
  contrast: 0,
  warmth: 0,
  saturation: 0,
  shadows: 0,
  highlights: 0,
  grain: 0,
  lightLeak: 0,
  vignette: 0,
  dateStamp: false,
  frame: 'none',
};

const FILM_LOOKS = [
  {
    id: 'original',
    label: 'ORIGINAL',
    recipe: { exposure: 0, contrast: 0, warmth: 0, saturation: 0, shadows: 0, highlights: 0, fade: 0, tintG: 0, splitShadow: [0, 0, 0], splitHighlight: [0, 0, 0], mono: false },
  },
  {
    id: 'cine',
    label: 'CINE',
    recipe: { exposure: -4, contrast: 18, warmth: -6, saturation: -8, shadows: -6, highlights: -10, fade: 10, tintG: 4, splitShadow: [-12, 8, 18], splitHighlight: [18, 9, -8], mono: false },
  },
  {
    id: 'honey',
    label: 'HONEY',
    recipe: { exposure: 8, contrast: 6, warmth: 28, saturation: 12, shadows: 12, highlights: -6, fade: 8, tintG: 4, splitShadow: [10, 4, -8], splitHighlight: [22, 14, -10], mono: false },
  },
  {
    id: 'sienna',
    label: 'SIENNA',
    recipe: { exposure: 2, contrast: 14, warmth: 24, saturation: -6, shadows: 6, highlights: -12, fade: 12, tintG: -4, splitShadow: [14, -2, -6], splitHighlight: [20, 8, -12], mono: false },
  },
  {
    id: 'archive',
    label: 'ARCHIVE',
    recipe: { exposure: -2, contrast: -10, warmth: 10, saturation: -26, shadows: 16, highlights: -14, fade: 22, tintG: 6, splitShadow: [6, 8, 4], splitHighlight: [14, 10, -4], mono: false },
  },
  {
    id: 'kodak',
    label: 'KODAK',
    recipe: { exposure: 5, contrast: 12, warmth: 16, saturation: 16, shadows: 8, highlights: -8, fade: 6, tintG: 3, splitShadow: [-4, 6, 8], splitHighlight: [20, 12, -8], mono: false },
  },
  {
    id: 'mono',
    label: 'MONO',
    recipe: { exposure: 2, contrast: 28, warmth: 0, saturation: -100, shadows: -8, highlights: 10, fade: 8, tintG: 0, splitShadow: [0, 0, 0], splitHighlight: [0, 0, 0], mono: true },
  },
];

const FRAME_OPTIONS = [
  { id: 'none', label: 'None' },
  { id: 'thin-white', label: 'Thin White' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'film-strip', label: 'Film Strip' },
];

const ADJUST_CONTROLS = [
  { key: 'exposure', label: 'Exposure' },
  { key: 'contrast', label: 'Contrast' },
  { key: 'warmth', label: 'Warmth' },
  { key: 'saturation', label: 'Saturation' },
  { key: 'shadows', label: 'Shadows' },
  { key: 'highlights', label: 'Highlights' },
];

// Dezente Haptik mit sicherem Fallback (z. B. für iOS Safari)
function triggerHaptic(duration = 10) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(duration);
    }
  } catch {
    // Fallback bei nicht unterstützter Vibration API
  }
}

// Formatiert das Datum im klassischen Analog-Stempel-Format (z. B. "22 12 26")
function formatAnalogDate(dateObj = new Date()) {
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const yy = String(dateObj.getFullYear()).slice(-2);
  return `${dd} ${mm} ${yy}`;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

// Rendert das Foto inkl. Look, Adjust-Reglern, Film-Effekten, Datumsstempel und Rahmen auf ein HTML5-Canvas
function renderAnalogFilmToCanvas(targetCanvas, sourceImg, editState, dateStr, grainCanvas, maxEdge = 760) {
  if (!targetCanvas || !sourceImg) return;
  const ctx = targetCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  const naturalW = sourceImg.naturalWidth || sourceImg.width || 900;
  const naturalH = sourceImg.naturalHeight || sourceImg.height || 1200;
  const scale = Math.min(1, maxEdge / Math.max(naturalW, naturalH));
  const imgW = Math.max(32, Math.round(naturalW * scale));
  const imgH = Math.max(32, Math.round(naturalH * scale));

  // Rahmen-Geometrie berechnen
  const shortSide = Math.min(imgW, imgH);
  let padTop = 0;
  let padBottom = 0;
  let padLeft = 0;
  let padRight = 0;

  if (editState.frame === 'thin-white') {
    const border = Math.max(4, Math.round(shortSide * 0.036));
    padTop = border;
    padBottom = border;
    padLeft = border;
    padRight = border;
  } else if (editState.frame === 'polaroid') {
    const side = Math.max(6, Math.round(shortSide * 0.062));
    padTop = side;
    padLeft = side;
    padRight = side;
    padBottom = Math.max(20, Math.round(shortSide * 0.235));
  } else if (editState.frame === 'film-strip') {
    const rail = Math.max(10, Math.round(shortSide * 0.115));
    const vPad = Math.max(6, Math.round(shortSide * 0.045));
    padLeft = rail;
    padRight = rail;
    padTop = vPad;
    padBottom = vPad;
  }

  const totalW = imgW + padLeft + padRight;
  const totalH = imgH + padTop + padBottom;
  targetCanvas.width = totalW;
  targetCanvas.height = totalH;

  // Hintergrund je nach Rahmen zeichnen
  if (editState.frame === 'thin-white') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, totalW, totalH);
  } else if (editState.frame === 'polaroid') {
    ctx.fillStyle = '#FAF8F4';
    ctx.fillRect(0, 0, totalW, totalH);
  } else if (editState.frame === 'film-strip') {
    ctx.fillStyle = '#0B0B0C';
    ctx.fillRect(0, 0, totalW, totalH);
  } else {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, totalW, totalH);
  }

  // Arbeits-Canvas für pixelgenaue Film- & Adjust-Entwicklung
  const workCanvas = document.createElement('canvas');
  workCanvas.width = imgW;
  workCanvas.height = imgH;
  const wCtx = workCanvas.getContext('2d', { willReadFrequently: true });
  if (!wCtx) return;

  wCtx.drawImage(sourceImg, 0, 0, imgW, imgH);

  // Look-Rezept + Intensität + manuelle Adjust-Werte kombinieren
  const activeLook = FILM_LOOKS.find((l) => l.id === editState.look) || FILM_LOOKS[0];
  const strength = activeLook.id === 'original' ? 0 : (editState.lookIntensity ?? 100) / 100;
  const rcp = activeLook.recipe;

  const totalExposure = editState.exposure + rcp.exposure * strength;
  const totalContrast = editState.contrast + rcp.contrast * strength;
  const totalWarmth = editState.warmth + rcp.warmth * strength;
  const totalSaturation = editState.saturation + rcp.saturation * strength;
  const totalShadows = editState.shadows + rcp.shadows * strength;
  const totalHighlights = editState.highlights + rcp.highlights * strength;
  const totalFade = rcp.fade * strength;
  const totalTintG = rcp.tintG * strength;
  const monoBlend = rcp.mono ? strength : 0;

  const needsPixelPass =
    totalExposure !== 0 ||
    totalContrast !== 0 ||
    totalWarmth !== 0 ||
    totalSaturation !== 0 ||
    totalShadows !== 0 ||
    totalHighlights !== 0 ||
    totalFade !== 0 ||
    totalTintG !== 0 ||
    monoBlend > 0 ||
    strength > 0;

  if (needsPixelPass) {
    const imgData = wCtx.getImageData(0, 0, imgW, imgH);
    const d = imgData.data;

    const expMult = Math.pow(2, totalExposure / 48);
    const contrastFactor = 1 + totalContrast / 72;
    const satFactor = Math.max(0, 1 + totalSaturation / 65);
    const warmShift = totalWarmth * 0.72;
    const greenShift = totalTintG * 0.55;
    const shadowShift = totalShadows * 0.95;
    const highlightShift = totalHighlights * 0.95;
    const fadeLift = totalFade * 1.15;

    const shR = rcp.splitShadow[0] * strength;
    const shG = rcp.splitShadow[1] * strength;
    const shB = rcp.splitShadow[2] * strength;
    const hiR = rcp.splitHighlight[0] * strength;
    const hiG = rcp.splitHighlight[1] * strength;
    const hiB = rcp.splitHighlight[2] * strength;

    for (let i = 0; i < d.length; i += 4) {
      let r = d[i] * expMult;
      let g = d[i + 1] * expMult;
      let b = d[i + 2] * expMult;

      // Kontrast um den Mittelpunkt 128
      r = (r - 128) * contrastFactor + 128;
      g = (g - 128) * contrastFactor + 128;
      b = (b - 128) * contrastFactor + 128;

      // Luminanz für Shadows / Highlights / Split-Toning
      const lum = (0.299 * clampByte(r) + 0.587 * clampByte(g) + 0.114 * clampByte(b)) / 255;
      const shadowWeight = (1 - lum) * (1 - lum);
      const highlightWeight = lum * lum;

      if (shadowShift !== 0) {
        const sDelta = shadowShift * shadowWeight;
        r += sDelta;
        g += sDelta;
        b += sDelta;
      }
      if (highlightShift !== 0) {
        const hDelta = highlightShift * highlightWeight;
        r += hDelta;
        g += hDelta;
        b += hDelta;
      }

      // Wärme & leichte Film-Grün-Tönung
      r += warmShift;
      g += warmShift * 0.14 + greenShift;
      b -= warmShift * 0.88;

      // Split-Toning (Schatten / Lichter)
      r += shR * shadowWeight + hiR * highlightWeight;
      g += shG * shadowWeight + hiG * highlightWeight;
      b += shB * shadowWeight + hiB * highlightWeight;

      // Sättigung & Schwarzweiß-Mischung
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      r = gray + (r - gray) * satFactor;
      g = gray + (g - gray) * satFactor;
      b = gray + (b - gray) * satFactor;

      if (monoBlend > 0) {
        const bw = 0.34 * r + 0.54 * g + 0.12 * b;
        r = r + (bw - r) * monoBlend;
        g = g + (bw - g) * monoBlend;
        b = b + (bw - b) * monoBlend;
      }

      // Sanfter Analog-Matte-Fade (Schwarzwert anheben)
      if (fadeLift > 0) {
        r = r * (1 - fadeLift / 340) + fadeLift;
        g = g * (1 - fadeLift / 340) + fadeLift;
        b = b * (1 - fadeLift / 340) + fadeLift;
      }

      d[i] = clampByte(r);
      d[i + 1] = clampByte(g);
      d[i + 2] = clampByte(b);
    }

    wCtx.putImageData(imgData, 0, 0);
  }

  // Light Leak (warmer seitlicher Analog-Lichteinfall)
  if (editState.lightLeak > 0) {
    const alpha = editState.lightLeak / 100;
    wCtx.save();
    wCtx.globalCompositeOperation = 'screen';

    const leakRight = wCtx.createLinearGradient(imgW, imgH * 0.2, imgW * 0.35, imgH * 0.65);
    leakRight.addColorStop(0, `rgba(255, 62, 24, ${(0.82 * alpha).toFixed(3)})`);
    leakRight.addColorStop(0.28, `rgba(255, 134, 34, ${(0.58 * alpha).toFixed(3)})`);
    leakRight.addColorStop(0.62, `rgba(255, 206, 86, ${(0.22 * alpha).toFixed(3)})`);
    leakRight.addColorStop(1, 'rgba(255, 120, 20, 0)');
    wCtx.fillStyle = leakRight;
    wCtx.fillRect(0, 0, imgW, imgH);

    const leakEdge = wCtx.createRadialGradient(imgW * 0.96, imgH * 0.72, imgW * 0.02, imgW * 0.92, imgH * 0.72, imgW * 0.58);
    leakEdge.addColorStop(0, `rgba(255, 224, 120, ${(0.68 * alpha).toFixed(3)})`);
    leakEdge.addColorStop(0.4, `rgba(255, 86, 28, ${(0.42 * alpha).toFixed(3)})`);
    leakEdge.addColorStop(1, 'rgba(255, 60, 20, 0)');
    wCtx.fillStyle = leakEdge;
    wCtx.fillRect(0, 0, imgW, imgH);
    wCtx.restore();
  }

  // Vignette
  if (editState.vignette > 0) {
    const vAlpha = (editState.vignette / 100) * 0.78;
    wCtx.save();
    const vig = wCtx.createRadialGradient(
      imgW * 0.5,
      imgH * 0.5,
      shortSide * 0.28,
      imgW * 0.5,
      imgH * 0.5,
      Math.hypot(imgW, imgH) * 0.54
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.62, `rgba(0,0,0,${(vAlpha * 0.25).toFixed(3)})`);
    vig.addColorStop(1, `rgba(0,0,0,${vAlpha.toFixed(3)})`);
    wCtx.fillStyle = vig;
    wCtx.fillRect(0, 0, imgW, imgH);
    wCtx.restore();
  }

  // Echtes prozedurales Film-Grain (Canvas-Korn)
  if (editState.grain > 0 && grainCanvas) {
    wCtx.save();
    wCtx.globalAlpha = (editState.grain / 100) * 0.42;
    wCtx.globalCompositeOperation = 'overlay';
    const pattern = wCtx.createPattern(grainCanvas, 'repeat');
    if (pattern) {
      wCtx.fillStyle = pattern;
      wCtx.fillRect(0, 0, imgW, imgH);
    }
    wCtx.restore();
  }

  // Klassischer analoger oranger Datumsstempel unten rechts im Bild ("22 12 26" mit Glow #FF6B2B)
  if (editState.dateStamp) {
    wCtx.save();
    const fontSize = Math.max(11, Math.round(shortSide * 0.044));
    const marginX = Math.max(10, Math.round(shortSide * 0.052));
    const marginY = Math.max(10, Math.round(shortSide * 0.046));
    wCtx.font = `700 ${fontSize}px "Courier New", ui-monospace, SFMono-Regular, Menlo, monospace`;
    wCtx.textAlign = 'right';
    wCtx.textBaseline = 'bottom';

    // Warmer analoger Röhren-Glow
    wCtx.shadowColor = '#FF6B2B';
    wCtx.shadowBlur = Math.max(6, Math.round(fontSize * 0.48));
    wCtx.fillStyle = 'rgba(255, 107, 43, 0.92)';
    wCtx.fillText(dateStr, imgW - marginX, imgH - marginY);

    // Hellerer oranger Kern für authentische LED-Optik
    wCtx.shadowBlur = Math.max(2, Math.round(fontSize * 0.16));
    wCtx.fillStyle = '#FF8A47';
    wCtx.fillText(dateStr, imgW - marginX, imgH - marginY);
    wCtx.restore();
  }

  // Fertiges Bild in den Rahmen setzen
  ctx.drawImage(workCanvas, padLeft, padTop, imgW, imgH);

  // Zusätzliche authentische Rahmen-Details (Polaroid-Schatten / 35mm Film-Strip-Perforation)
  if (editState.frame === 'polaroid') {
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.09)';
    ctx.lineWidth = Math.max(1, Math.round(shortSide * 0.002));
    ctx.strokeRect(padLeft + 0.5, padTop + 0.5, imgW - 1, imgH - 1);
    ctx.restore();
  } else if (editState.frame === 'film-strip') {
    ctx.save();
    // Dünne helle Trennlinie um das Negativ
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = Math.max(1, Math.round(shortSide * 0.0025));
    ctx.strokeRect(padLeft - 0.5, padTop - 0.5, imgW + 1, imgH + 1);

    // 35mm Sprocket-Löcher links & rechts
    const holeW = Math.max(4, Math.round(padLeft * 0.42));
    const holeH = Math.max(6, Math.round(holeW * 1.38));
    const pitch = Math.max(holeH + 6, Math.round(holeH * 1.95));
    const startY = Math.round((totalH % pitch) / 2) + 4;
    const leftX = Math.round((padLeft - holeW) / 2);
    const rightX = totalW - padRight + Math.round((padRight - holeW) / 2);
    const r = Math.max(1.5, holeW * 0.22);

    ctx.fillStyle = '#F2EFEA';
    const drawHole = (x, y) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + holeW - r, y);
      ctx.quadraticCurveTo(x + holeW, y, x + holeW, y + r);
      ctx.lineTo(x + holeW, y + holeH - r);
      ctx.quadraticCurveTo(x + holeW, y + holeH, x + holeW - r, y + holeH);
      ctx.lineTo(x + r, y + holeH);
      ctx.quadraticCurveTo(x, y + holeH, x, y + holeH - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();
    };

    for (let y = startY; y + holeH < totalH - 4; y += pitch) {
      drawHole(leftX, y);
      drawHole(rightX, y);
    }

    // Dezenter Analog-Film-Randaufdruck oben/unten
    const codeSize = Math.max(7, Math.round(padTop * 0.46));
    ctx.font = `600 ${codeSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillStyle = 'rgba(232, 197, 71, 0.72)';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('FRAMED 400', padLeft + 2, padTop * 0.5);
    ctx.textAlign = 'right';
    ctx.fillText('22A', padLeft + imgW - 2, totalH - padBottom * 0.5);
    ctx.restore();
  }
}

// ================= ANALOG-FILM-EDITOR KOMPONENTE =================
function AnalogFilmEditor({ photo, onClose, onSave }) {
  const [editState, setEditState] = useState(() => ({
    ...DEFAULT_EDITOR_STATE,
    ...(photo.editState || {}),
  }));
  const [activeTab, setActiveTab] = useState('looks'); // 'looks' | 'adjust' | 'effects' | 'frames'
  const [showLookIntensity, setShowLookIntensity] = useState(false);
  const [loadedImg, setLoadedImg] = useState(null);
  const [thumbnails, setThumbnails] = useState({});
  const [comparingOriginal, setComparingOriginal] = useState(false);
  const [actionToast, setActionToast] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const previewCanvasRef = useRef(null);
  const grainCanvasRef = useRef(null);
  const toastTimerRef = useRef(null);

  const dateStampStr = photo.dateStampStr || formatAnalogDate(new Date());

  // Prozedurales Film-Grain-Canvas einmalig erzeugen
  useEffect(() => {
    grainCanvasRef.current = createNoiseCanvas(160);
  }, []);

  // Toast-Hilfsfunktion
  const showToast = useCallback((msg) => {
    setActionToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setActionToast(null), 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Quellbild laden (non-destruktiv über originalUrl)
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setLoadedImg(img);
    };
    img.src = photo.originalUrl || photo.url;
    return () => {
      cancelled = true;
    };
  }, [photo.originalUrl, photo.url]);

  // Quadratische Live-Thumbnails für alle 7 Looks generieren
  useEffect(() => {
    if (!loadedImg) return;
    const thumbSize = 96;
    const sqCanvas = document.createElement('canvas');
    sqCanvas.width = thumbSize;
    sqCanvas.height = thumbSize;
    const sqCtx = sqCanvas.getContext('2d');
    if (!sqCtx) return;

    const nw = loadedImg.naturalWidth || loadedImg.width;
    const nh = loadedImg.naturalHeight || loadedImg.height;
    const cropSize = Math.min(nw, nh);
    const sx = (nw - cropSize) / 2;
    const sy = (nh - cropSize) / 2;
    sqCtx.drawImage(loadedImg, sx, sy, cropSize, cropSize, 0, 0, thumbSize, thumbSize);

    const workThumb = document.createElement('canvas');
    const nextThumbs = {};

    FILM_LOOKS.forEach((look) => {
      renderAnalogFilmToCanvas(
        workThumb,
        sqCanvas,
        { ...DEFAULT_EDITOR_STATE, look: look.id, lookIntensity: 100 },
        dateStampStr,
        grainCanvasRef.current,
        thumbSize
      );
      nextThumbs[look.id] = workThumb.toDataURL('image/jpeg', 0.82);
    });

    setThumbnails(nextThumbs);
  }, [loadedImg, dateStampStr]);

  // Live-Vorschau auf dem Haupt-HTML5-Canvas aktualisieren
  useEffect(() => {
    if (!loadedImg || !previewCanvasRef.current) return;
    const stateToRender = comparingOriginal ? DEFAULT_EDITOR_STATE : editState;
    renderAnalogFilmToCanvas(
      previewCanvasRef.current,
      loadedImg,
      stateToRender,
      dateStampStr,
      grainCanvasRef.current,
      720
    );
  }, [loadedImg, editState, comparingOriginal, dateStampStr]);

  // Hochauflösenden Export auf einem Offscreen-Canvas rendern
  const renderHighResExport = useCallback(() => {
    if (!loadedImg) return null;
    const exportCanvas = document.createElement('canvas');
    const maxRes = photo.isRaw ? 2200 : 1440;
    renderAnalogFilmToCanvas(
      exportCanvas,
      loadedImg,
      editState,
      dateStampStr,
      grainCanvasRef.current,
      maxRes
    );
    return exportCanvas;
  }, [loadedImg, editState, dateStampStr, photo.isRaw]);

  // Tab-Dirty-Indikatoren (winziger gelber Punkt über dem Tab)
  const tabChanged = {
    looks: editState.look !== 'original',
    adjust: ADJUST_CONTROLS.some((c) => editState[c.key] !== 0),
    effects:
      editState.grain > 0 ||
      editState.lightLeak > 0 ||
      editState.vignette > 0 ||
      editState.dateStamp,
    frames: editState.frame !== 'none',
  };

  // Look auswählen oder bei erneutem Tippen den Intensitäts-Slider öffnen
  const handleLookClick = (lookId) => {
    if (editState.look === lookId) {
      if (lookId !== 'original') {
        setShowLookIntensity((prev) => !prev);
      }
      return;
    }
    setEditState((prev) => ({
      ...prev,
      look: lookId,
      lookIntensity: lookId === 'original' ? 100 : prev.lookIntensity || 100,
    }));
    if (lookId === 'original') {
      setShowLookIntensity(false);
    }
  };

  // Share (Web Share API) oder direkter PNG-Download
  const handleShareOrDownload = async () => {
    if (isProcessing || !loadedImg) return;
    setIsProcessing(true);
    try {
      const exportCanvas = renderHighResExport();
      if (!exportCanvas) return;

      const filename = `Framed_${photo.id}_${editState.look}.png`;
      const blob = await new Promise((resolve) => exportCanvas.toBlob(resolve, 'image/png'));

      if (blob && typeof navigator !== 'undefined' && navigator.share) {
        try {
          const file = new File([blob], filename, { type: 'image/png' });
          if (!navigator.canShare || navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: 'Framed Analog Photo',
              files: [file],
            });
            showToast('Shared');
            setIsProcessing(false);
            return;
          }
        } catch (shareErr) {
          if (shareErr?.name === 'AbortError') {
            setIsProcessing(false);
            return;
          }
        }
      }

      // Fallback: Direkter PNG-Download
      const pngUrl = exportCanvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('PNG Downloaded');
    } catch {
      showToast('Export failed');
    } finally {
      setIsProcessing(false);
    }
  };

  // Bearbeitetes Bild in App-Galerie & localStorage speichern
  const handleSave = () => {
    if (isProcessing || !loadedImg) return;
    setIsProcessing(true);
    try {
      const exportCanvas = renderHighResExport();
      if (!exportCanvas) return;

      const mime = photo.isRaw ? 'image/png' : 'image/jpeg';
      const exportedUrl = exportCanvas.toDataURL(mime, 0.92);
      onSave({
        ...photo,
        url: exportedUrl,
        originalUrl: photo.originalUrl || photo.url,
        editState: { ...editState },
        dateStampStr,
        isEdited: Object.values(tabChanged).some(Boolean),
        resolution: `${exportCanvas.width}×${exportCanvas.height}`,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="absolute inset-0 z-[60] bg-black text-white flex flex-col select-none touch-none overflow-hidden">
      {/* 1. Foto-Vorschau oben (zentriert auf HTML5-Canvas) */}
      <div className="relative flex-1 min-h-0 px-4 pt-4 pb-3 flex items-center justify-center overflow-hidden">
        <div
          onPointerDown={() => setComparingOriginal(true)}
          onPointerUp={() => setComparingOriginal(false)}
          onPointerLeave={() => setComparingOriginal(false)}
          onPointerCancel={() => setComparingOriginal(false)}
          className="relative max-w-full max-h-full flex items-center justify-center"
        >
          <canvas
            ref={previewCanvasRef}
            className="max-w-full max-h-full w-auto h-auto object-contain rounded-[4px] shadow-[0_12px_40px_rgba(0,0,0,0.85)]"
            style={{ maxHeight: 'calc(100dvh - 300px)' }}
          />
        </div>

        {/* Vorher/Nachher-Hinweis beim Gedrückthalten */}
        {comparingOriginal && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#1C1C1E]/90 backdrop-blur-md border border-white/10 text-[10px] font-semibold tracking-widest uppercase text-[#E8C547]">
            Original
          </div>
        )}

        {/* Kurze Status-Bestätigung (z. B. PNG Downloaded) */}
        {actionToast && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#1C1C1E]/90 backdrop-blur-md border border-[#E8C547]/40 text-[11px] font-medium text-[#E8C547] shadow-lg">
            {actionToast}
          </div>
        )}
      </div>

      {/* 2. 4 Editor-Tabs direkt unter dem Foto */}
      <div className="shrink-0 px-4 pb-2.5 flex items-center justify-center gap-1.5">
        {[
          { id: 'looks', label: 'Looks' },
          { id: 'adjust', label: 'Adjust' },
          { id: 'effects', label: 'Effects' },
          { id: 'frames', label: 'Frames' },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          const isDirty = tabChanged[tab.id];
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-4 py-1.5 rounded-full text-[12px] font-medium transition-all ${
                isActive
                  ? 'bg-[#2C2C2E] text-white shadow-sm'
                  : 'text-[#8E8E93] hover:text-white/90'
              }`}
            >
              {/* Winziger gelber Punkt über dem Tab, sobald Werte verändert wurden */}
              {isDirty && (
                <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#E8C547] shadow-[0_0_6px_rgba(232,197,71,0.8)]" />
              )}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 3. Tab-Inhalte */}
      <div className="shrink-0 h-[162px] px-4 py-2 flex flex-col justify-center overflow-hidden">
        {/* TAB: LOOKS */}
        {activeTab === 'looks' && (
          <div className="w-full flex flex-col gap-2.5">
            {/* Optionaler Intensitäts-Slider (0–100%) bei erneutem Tippen auf aktives Preset */}
            {showLookIntensity && editState.look !== 'original' && (
              <div className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-[#1C1C1E]/90 border border-white/10">
                <span className="text-[10px] font-semibold tracking-wider uppercase text-[#E8C547] shrink-0">
                  Intensity
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={editState.lookIntensity}
                  onChange={(e) =>
                    setEditState((prev) => ({
                      ...prev,
                      lookIntensity: parseInt(e.target.value, 10),
                    }))
                  }
                  className="flex-1 accent-[#E8C547] h-1 bg-white/20 rounded-lg appearance-none cursor-pointer touch-auto"
                />
                <span className="font-mono text-[11px] text-white/90 w-9 text-right">
                  {editState.lookIntensity}%
                </span>
              </div>
            )}

            {/* Horizontales Karussell quadratischer Live-Thumbnails */}
            <div className="flex items-start gap-2.5 overflow-x-auto no-scrollbar touch-pan-x py-1">
              {FILM_LOOKS.map((look) => {
                const isSelected = editState.look === look.id;
                return (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => handleLookClick(look.id)}
                    className="flex flex-col items-center gap-1.5 shrink-0 focus:outline-none active:scale-95 transition-transform"
                  >
                    <div
                      className={`relative w-[68px] h-[68px] rounded-xl overflow-hidden bg-[#1C1C1E] transition-all ${
                        isSelected
                          ? 'ring-2 ring-[#E8C547] ring-offset-1 ring-offset-black'
                          : 'border border-white/10 opacity-85 hover:opacity-100'
                      }`}
                    >
                      {thumbnails[look.id] ? (
                        <img
                          src={thumbnails[look.id]}
                          alt={look.label}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#1C1C1E]" />
                      )}

                      {/* Kleines Slider-Icon in der Mitte des aktiven Presets */}
                      {isSelected && (
                        <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                          <span className="w-7 h-7 rounded-full bg-black/65 backdrop-blur-sm border border-[#E8C547]/60 flex items-center justify-center text-[#E8C547]">
                            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={2} />
                          </span>
                        </div>
                      )}
                    </div>
                    <span
                      className={`text-[10px] font-semibold tracking-wider uppercase ${
                        isSelected ? 'text-[#E8C547]' : 'text-[#8E8E93]'
                      }`}
                    >
                      {look.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB: ADJUST */}
        {activeTab === 'adjust' && (
          <div className="w-full h-full overflow-y-auto no-scrollbar touch-pan-y pr-0.5 space-y-2">
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {ADJUST_CONTROLS.map((ctrl) => {
                const val = editState[ctrl.key];
                return (
                  <div key={ctrl.key} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className={val !== 0 ? 'text-white font-medium' : 'text-[#8E8E93]'}>
                        {ctrl.label}
                      </span>
                      <span
                        className={`font-mono text-[10px] ${
                          val !== 0 ? 'text-[#E8C547]' : 'text-[#8E8E93]'
                        }`}
                      >
                        {val > 0 ? `+${val}` : val}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-50"
                      max="50"
                      step="1"
                      value={val}
                      onChange={(e) =>
                        setEditState((prev) => ({
                          ...prev,
                          [ctrl.key]: parseInt(e.target.value, 10),
                        }))
                      }
                      className="w-full accent-[#E8C547] h-1 bg-white/15 rounded-lg appearance-none cursor-pointer touch-auto"
                    />
                  </div>
                );
              })}
            </div>

            {tabChanged.adjust && (
              <div className="flex justify-end pt-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setEditState((prev) => ({
                      ...prev,
                      exposure: 0,
                      contrast: 0,
                      warmth: 0,
                      saturation: 0,
                      shadows: 0,
                      highlights: 0,
                    }))
                  }
                  className="flex items-center gap-1 text-[10px] font-medium text-[#E8C547] hover:opacity-80"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset Adjust
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB: EFFECTS */}
        {activeTab === 'effects' && (
          <div className="w-full h-full overflow-y-auto no-scrollbar touch-pan-y space-y-2.5 px-0.5">
            {[
              { key: 'grain', label: 'Film Grain' },
              { key: 'lightLeak', label: 'Light Leak' },
              { key: 'vignette', label: 'Vignette' },
            ].map((fx) => {
              const val = editState[fx.key];
              return (
                <div key={fx.key} className="flex items-center gap-3">
                  <span
                    className={`w-20 text-[11px] shrink-0 ${
                      val > 0 ? 'text-white font-medium' : 'text-[#8E8E93]'
                    }`}
                  >
                    {fx.label}
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={val}
                    onChange={(e) =>
                      setEditState((prev) => ({
                        ...prev,
                        [fx.key]: parseInt(e.target.value, 10),
                      }))
                    }
                    className="flex-1 accent-[#E8C547] h-1 bg-white/15 rounded-lg appearance-none cursor-pointer touch-auto"
                  />
                  <span
                    className={`w-8 text-right font-mono text-[10px] ${
                      val > 0 ? 'text-[#E8C547]' : 'text-[#8E8E93]'
                    }`}
                  >
                    {val}%
                  </span>
                </div>
              );
            })}

            {/* Date Stamp Toggle */}
            <div className="flex items-center justify-between pt-1 border-t border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-white/90 font-medium">Date Stamp</span>
                <span className="font-mono text-[10px] tracking-wider text-[#FF6B2B] drop-shadow-[0_0_6px_rgba(255,107,43,0.75)]">
                  {dateStampStr}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditState((prev) => ({ ...prev, dateStamp: !prev.dateStamp }))
                }
                className={`w-10 h-5 rounded-full p-0.5 flex items-center transition-colors ${
                  editState.dateStamp ? 'bg-[#E8C547] justify-end' : 'bg-white/20 justify-start'
                }`}
                aria-label="Toggle Date Stamp"
              >
                <span className="w-4 h-4 rounded-full bg-black shadow-sm" />
              </button>
            </div>
          </div>
        )}

        {/* TAB: FRAMES */}
        {activeTab === 'frames' && (
          <div className="grid grid-cols-4 gap-2.5 w-full">
            {FRAME_OPTIONS.map((opt) => {
              const isSelected = editState.frame === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setEditState((prev) => ({ ...prev, frame: opt.id }))}
                  className={`flex flex-col items-center gap-2 py-2.5 px-1.5 rounded-2xl border transition-all active:scale-95 ${
                    isSelected
                      ? 'bg-[#1C1C1E] border-[#E8C547] text-[#E8C547]'
                      : 'bg-[#1C1C1E]/55 border-white/10 text-[#8E8E93] hover:text-white'
                  }`}
                >
                  {/* Miniatur-Vorschau des jeweiligen Rahmen-Stils */}
                  <div className="w-10 h-12 flex items-center justify-center">
                    {opt.id === 'none' && (
                      <div className="w-8 h-10 rounded-[3px] bg-white/15 border border-dashed border-white/30" />
                    )}
                    {opt.id === 'thin-white' && (
                      <div className="w-8 h-10 bg-white p-[2.5px] rounded-[2px] flex">
                        <div className="w-full h-full bg-[#2C2C2E]" />
                      </div>
                    )}
                    {opt.id === 'polaroid' && (
                      <div className="w-8 h-10 bg-[#FAF8F4] pt-[3px] px-[3px] pb-[9px] rounded-[2px] flex">
                        <div className="w-full h-full bg-[#2C2C2E]" />
                      </div>
                    )}
                    {opt.id === 'film-strip' && (
                      <div className="w-9 h-10 bg-[#111111] border border-white/25 rounded-[2px] px-[5px] py-[2px] flex items-center justify-between relative">
                        <div className="flex flex-col justify-between h-full py-0.5">
                          <span className="w-1 h-1.5 bg-white/80 rounded-[0.5px]" />
                          <span className="w-1 h-1.5 bg-white/80 rounded-[0.5px]" />
                          <span className="w-1 h-1.5 bg-white/80 rounded-[0.5px]" />
                        </div>
                        <div className="w-4 h-8 bg-[#3A3A3C] border border-white/20" />
                        <div className="flex flex-col justify-between h-full py-0.5">
                          <span className="w-1 h-1.5 bg-white/80 rounded-[0.5px]" />
                          <span className="w-1 h-1.5 bg-white/80 rounded-[0.5px]" />
                          <span className="w-1 h-1.5 bg-white/80 rounded-[0.5px]" />
                        </div>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-medium whitespace-nowrap">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Bottom Action Bar */}
      <div className="shrink-0 px-5 pt-2 pb-safe flex items-center justify-between border-t border-white/10 bg-black">
        {/* Links: Schließen (×) & Share/Download */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full bg-[#1C1C1E] border border-white/10 flex items-center justify-center text-white/90 hover:text-white active:scale-95 transition-all"
            aria-label="Close Editor"
          >
            <X className="w-5 h-5" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={handleShareOrDownload}
            disabled={isProcessing}
            className="w-11 h-11 rounded-full bg-[#1C1C1E] border border-white/10 flex items-center justify-center text-white/90 hover:text-[#E8C547] active:scale-95 transition-all disabled:opacity-50"
            aria-label="Share or Download PNG"
            title="Share / Download PNG"
          >
            <Share2 className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </button>
        </div>

        {/* Rechts: Prominenter gelber Pill-Button ("✓ Save") */}
        <button
          type="button"
          onClick={handleSave}
          disabled={isProcessing}
          className="h-11 px-6 rounded-full bg-[#E8C547] text-black text-[13px] font-semibold flex items-center gap-1.5 shadow-[0_4px_20px_rgba(232,197,71,0.35)] hover:brightness-105 active:scale-95 transition-all duration-200 disabled:opacity-60"
        >
          <Check className="w-4 h-4" strokeWidth={2.5} />
          <span>Save</span>
        </button>
      </div>
    </div>
  );
}

// Hilfsfunktion: Lädt eine Bild-URL asynchron für den Kontaktbogen-Canvas-Export
function loadImageAsync(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// Rendert alle Fotos als analogen 35mm-Kontaktbogen auf einem HTML5-Canvas zum PNG-Download
async function exportContactSheetPng(rollPhotos) {
  if (!rollPhotos || rollPhotos.length === 0) return false;

  const loadedImages = await Promise.all(rollPhotos.map((p) => loadImageAsync(p.url)));

  const pairs = [];
  for (let i = 0; i < rollPhotos.length; i += 2) {
    pairs.push([
      { photo: rollPhotos[i], img: loadedImages[i], num: i + 1 },
      rollPhotos[i + 1]
        ? { photo: rollPhotos[i + 1], img: loadedImages[i + 1], num: i + 2 }
        : null,
    ]);
  }

  const sheetW = 1240;
  const sideMargin = 56;
  const headerH = 148;
  const footerH = 72;
  const stripGap = 36;
  const railH = 54;
  const cellGap = 28;
  const cellW = Math.floor((sheetW - sideMargin * 2 - cellGap) / 2);
  const cellH = Math.round(cellW * (4 / 3));
  const stripH = railH * 2 + cellH + 24;
  const sheetH = headerH + pairs.length * stripH + Math.max(0, pairs.length - 1) * stripGap + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = sheetW;
  canvas.height = sheetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Tiefdunkler Dunkelkammer-Hintergrund
  ctx.fillStyle = '#0B0B0B';
  ctx.fillRect(0, 0, sheetW, sheetH);

  // Header-Typografie
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '400 44px "Instrument Serif", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Framed', sideMargin, 66);

  ctx.fillStyle = '#E8A838';
  ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(
    `CONTACT SHEET  •  FRAMED 400  •  ${String(rollPhotos.length).padStart(2, '0')} EXP`,
    sideMargin,
    108
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#8E8E93';
  ctx.font = '500 16px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(formatAnalogDate(new Date()), sheetW - sideMargin, 108);

  // Feine Trennlinie
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(sideMargin, headerH - 18, sheetW - sideMargin * 2, 1.5);

  const drawSprocketRow = (yCenter) => {
    const holeW = 28;
    const holeH = 17;
    const pitch = 62;
    const r = 4;
    ctx.fillStyle = '#1E1E20';
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let x = sideMargin; x + holeW <= sheetW - sideMargin; x += pitch) {
      const y = yCenter - holeH / 2;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + holeW - r, y);
      ctx.quadraticCurveTo(x + holeW, y, x + holeW, y + r);
      ctx.lineTo(x + holeW, y + holeH - r);
      ctx.quadraticCurveTo(x + holeW, y + holeH, x + holeW - r, y + holeH);
      ctx.lineTo(x + r, y + holeH);
      ctx.quadraticCurveTo(x, y + holeH, x, y + holeH - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  };

  pairs.forEach((pair, rowIdx) => {
    const stripY = headerH + rowIdx * (stripH + stripGap);

    // Filmstreifen-Band
    ctx.fillStyle = '#111112';
    ctx.fillRect(sideMargin - 16, stripY, sheetW - (sideMargin - 16) * 2, stripH);

    // Obere & untere Perforation
    drawSprocketRow(stripY + 20);
    drawSprocketRow(stripY + stripH - 20);

    // Paar-Einträge zeichnen
    pair.forEach((entry, colIdx) => {
      if (!entry) return;
      const cellX = sideMargin + colIdx * (cellW + cellGap);
      const cellY = stripY + railH + 12;
      const frameLabel = String(entry.num).padStart(2, '0');

      // Oranger/Goldener Filmrand-Text über jedem Bild
      ctx.save();
      ctx.font = '700 16px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = '#E8A838';
      ctx.shadowColor = 'rgba(255, 138, 61, 0.55)';
      ctx.shadowBlur = 8;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('FRAMED 400', cellX + 4, stripY + railH - 8);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#FF9F43';
      ctx.fillText(`• ${frameLabel}`, cellX + cellW - 4, stripY + railH - 8);
      ctx.restore();

      // Negativ-Rahmen
      ctx.fillStyle = '#060606';
      ctx.fillRect(cellX, cellY, cellW, cellH);

      if (entry.img) {
        const iw = entry.img.naturalWidth || entry.img.width;
        const ih = entry.img.naturalHeight || entry.img.height;
        const scale = Math.min((cellW - 12) / iw, (cellH - 12) / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = cellX + (cellW - dw) / 2;
        const dy = cellY + (cellH - dh) / 2;
        ctx.drawImage(entry.img, dx, dy, dw, dh);
      }

      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cellX, cellY, cellW, cellH);

      // Untere Filmrand-Markierung
      ctx.fillStyle = 'rgba(232, 168, 56, 0.72)';
      ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`${frameLabel}A`, cellX + 4, cellY + cellH + 18);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillText(entry.photo.isRaw ? 'RAW' : entry.photo.aspect || '3:4', cellX + cellW - 4, cellY + cellH + 18);
    });
  });

  // Dezente Fußzeile
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.font = '500 14px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('FRAMED ANALOG LAB  •  35MM CONTACT SHEET', sheetW / 2, sheetH - 30);

  const pngUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = pngUrl;
  link.download = `Framed_ContactSheet_${Date.now()}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

// ================= ANALOGE KONTAKT-BOGEN-GALERIE ("CONTACT SHEET") =================
function ContactSheetGallery({ photos, onClose, onSelectPhoto, onDeletePhoto, onDownloadPhoto }) {
  const [isExporting, setIsExporting] = useState(false);
  const [sheetToast, setSheetToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Chronologische Reihenfolge für fortlaufende Filmrollen-Nummern (01, 02, 03, ...)
  const rollPhotos = [...photos].reverse();
  const photoPairs = [];
  for (let i = 0; i < rollPhotos.length; i += 2) {
    photoPairs.push([
      { photo: rollPhotos[i], num: i + 1 },
      rollPhotos[i + 1] ? { photo: rollPhotos[i + 1], num: i + 2 } : null,
    ]);
  }

  const handleExportSheet = async () => {
    if (isExporting || rollPhotos.length === 0) return;
    triggerHaptic(10);
    setIsExporting(true);
    try {
      const ok = await exportContactSheetPng(rollPhotos);
      setSheetToast(ok ? 'Contact Sheet downloaded' : 'Export failed');
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setSheetToast(null), 2000);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="absolute inset-0 z-50 bg-[#0B0B0B] text-white flex flex-col overflow-hidden select-none touch-none transition-all duration-200">
      {/* Header mit iOS Safe-Area */}
      <div className="shrink-0 pt-safe bg-[#0B0B0B]/95 backdrop-blur-md border-b border-white/[0.08]">
        <div className="h-14 px-4 flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <span className="font-serif-framed text-[22px] leading-none text-white">
                Framed
              </span>
              <span className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#E8A838]">
                CONTACT SHEET
              </span>
            </div>
            <span className="font-mono text-[10px] text-[#8E8E93] mt-0.5">
              FRAMED 400 · {String(rollPhotos.length).padStart(2, '0')} EXP
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#1C1C1E] border border-white/10 flex items-center justify-center text-white/90 hover:text-white active:scale-95 transition-all duration-200"
            aria-label="Close Contact Sheet"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Scrollbarer 35mm-Filmstreifen-Kontaktbogen (2-Spalten-Grid) */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar touch-pan-y px-3 py-4 space-y-5">
        {photoPairs.map((pair, pairIdx) => (
          <div
            key={`strip-${pair[0].photo.id}-${pairIdx}`}
            className="rounded-xl bg-[#111112] border border-white/[0.07] overflow-hidden shadow-[0_8px_28px_rgba(0,0,0,0.6)]"
          >
            {/* Obere 35mm-Sprocket-Leiste */}
            <div className="px-2.5 pt-2 pb-1 flex items-center justify-between gap-1.5 opacity-75">
              {Array.from({ length: 12 }, (_, idx) => (
                <span
                  key={idx}
                  className="h-2 flex-1 rounded-[2px] bg-[#060606] border border-white/[0.09]"
                />
              ))}
            </div>

            {/* Oranger/Goldener Filmrand-Header über jedem Foto-Paar */}
            <div className="grid grid-cols-2 gap-2.5 px-2.5 pt-1 pb-1.5">
              {pair.map((entry, colIdx) =>
                entry ? (
                  <div
                    key={`edge-${entry.photo.id}`}
                    className="flex items-center justify-between font-mono text-[10px] tracking-wider leading-none"
                  >
                    <span className="font-semibold text-[#E8A838] drop-shadow-[0_0_6px_rgba(255,138,61,0.45)]">
                      FRAMED 400
                    </span>
                    <span className="font-bold text-[#FF9F43] drop-shadow-[0_0_6px_rgba(255,107,43,0.55)]">
                      • {String(entry.num).padStart(2, '0')}
                    </span>
                  </div>
                ) : (
                  <div key={`empty-edge-${colIdx}`} />
                )
              )}
            </div>

            {/* 2-Spalten Foto-Paar */}
            <div className="grid grid-cols-2 gap-2.5 px-2.5 pb-2">
              {pair.map((entry, colIdx) => {
                if (!entry) {
                  return (
                    <div
                      key={`empty-cell-${colIdx}`}
                      className="aspect-[3/4] rounded-md bg-[#080809] border border-dashed border-white/[0.08] flex flex-col items-center justify-center gap-1 text-[#8E8E93]/40"
                    >
                      <span className="font-mono text-[9px] tracking-widest uppercase">
                        UNEXPOSED
                      </span>
                    </div>
                  );
                }

                const { photo, num } = entry;
                return (
                  <div
                    key={photo.id}
                    className="group relative aspect-[3/4] rounded-md bg-[#050505] border border-white/10 overflow-hidden transition-all duration-200 hover:border-[#E8C547]/60"
                  >
                    {/* Tippen auf das Foto öffnet direkt wieder den Analog-Film-Editor */}
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        onSelectPhoto(photo);
                      }}
                      className="w-full h-full block focus:outline-none active:scale-[0.98] transition-transform duration-200"
                      aria-label={`Edit frame ${num}`}
                    >
                      <img
                        src={photo.url}
                        alt={`Frame ${num}`}
                        className="w-full h-full object-cover"
                      />
                    </button>

                    {/* Kompakte Aktionen oben rechts (Download & Löschen) */}
                    <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerHaptic(10);
                          onDownloadPhoto(photo);
                        }}
                        className="w-7 h-7 rounded-full bg-black/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-white/85 hover:text-[#E8C547] active:scale-90 transition-all duration-200"
                        aria-label={`Download frame ${num}`}
                        title="Download"
                      >
                        <Download className="w-3.5 h-3.5" strokeWidth={1.9} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerHaptic(10);
                          onDeletePhoto(photo.id);
                        }}
                        className="w-7 h-7 rounded-full bg-black/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-red-400 hover:text-red-300 active:scale-90 transition-all duration-200"
                        aria-label={`Delete frame ${num}`}
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.9} />
                      </button>
                    </div>

                    {/* Dezente Badges unten links */}
                    <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between pointer-events-none">
                      <div className="flex items-center gap-1">
                        {photo.isRaw && (
                          <span className="px-1.5 py-0.5 rounded bg-black/75 border border-[#E8C547]/40 text-[8px] font-mono font-semibold text-[#E8C547]">
                            RAW
                          </span>
                        )}
                        {photo.isEdited && (
                          <span className="px-1.5 py-0.5 rounded bg-black/75 border border-white/15 text-[8px] font-mono text-white/85">
                            FILM
                          </span>
                        )}
                      </div>
                      <span className="px-1.5 py-0.5 rounded bg-black/70 text-[8px] font-mono text-white/75">
                        Edit
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Untere Filmrand-Codes & Perforation */}
            <div className="grid grid-cols-2 gap-2.5 px-2.5 pb-1 font-mono text-[9px] text-[#E8A838]/65">
              {pair.map((entry, colIdx) =>
                entry ? (
                  <div key={`bot-${entry.photo.id}`} className="flex items-center justify-between">
                    <span>{String(entry.num).padStart(2, '0')}A</span>
                    <span className="text-white/35 truncate max-w-[105px]">
                      {entry.photo.exif || entry.photo.aspect}
                    </span>
                  </div>
                ) : (
                  <div key={`bot-empty-${colIdx}`} />
                )
              )}
            </div>

            <div className="px-2.5 pb-2 pt-0.5 flex items-center justify-between gap-1.5 opacity-75">
              {Array.from({ length: 12 }, (_, idx) => (
                <span
                  key={idx}
                  className="h-2 flex-1 rounded-[2px] bg-[#060606] border border-white/[0.09]"
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Status-Toast bei Kontaktbogen-Export */}
      {sheetToast && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#1C1C1E]/95 backdrop-blur-md border border-[#E8C547]/40 text-[11px] font-medium text-[#E8C547] shadow-xl">
          {sheetToast}
        </div>
      )}

      {/* Bottom Action Bar mit "Export Contact Sheet" & iOS Safe-Area */}
      <div className="shrink-0 px-4 pt-3 pb-safe bg-[#0B0B0B]/95 backdrop-blur-md border-t border-white/[0.08] flex items-center justify-between gap-3">
        <span className="text-[11px] text-[#8E8E93] leading-tight">
          Tap any frame to edit in Analog Lab
        </span>
        <button
          type="button"
          onClick={handleExportSheet}
          disabled={isExporting}
          className="shrink-0 h-10 px-4 rounded-full bg-[#E8C547] text-black text-[12px] font-semibold flex items-center gap-1.5 shadow-[0_4px_18px_rgba(232,197,71,0.3)] hover:brightness-105 active:scale-95 transition-all duration-200 disabled:opacity-60"
        >
          <Download className="w-3.5 h-3.5" strokeWidth={2.2} />
          <span>{isExporting ? 'Rendering…' : 'Export Contact Sheet'}</span>
        </button>
      </div>
    </div>
  );
}

export default function App() {
  // Kamera- & Medien-States
  const [facingMode, setFacingMode] = useState('environment');
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoScene, setDemoScene] = useState('mediterranean');
  const [cameraError, setCameraError] = useState(null);
  const [needsCameraActivation, setNeedsCameraActivation] = useState(false);

  // Kamera-Einstellungen
  const [aspectIndex, setAspectIndex] = useState(0); // Standard: 3:4
  const [isRaw, setIsRaw] = useState(true);
  const [flashMode, setFlashMode] = useState('off'); // 'off' | 'on' | 'auto'
  const [zoomIndex, setZoomIndex] = useState(1); // Standard: 1x
  const [showGrid, setShowGrid] = useState(true);
  const [timerSeconds, setTimerSeconds] = useState(0); // 0 | 3 | 10
  const [poseIndex, setPoseIndex] = useState(0); // 0 = off

  // Pro-Controls (Belichtung, Kontrast, Wärme)
  const [exposure, setExposure] = useState(0); // -2.0 bis +2.0
  const [contrast, setContrast] = useState(0); // -50 bis +50
  const [warmth, setWarmth] = useState(0); // -50 bis +50

  // Pro-Controls Panel (Shutter, ISO, EV, AUTO & Horizont-Wasserwaage)
  const [proControlsOpen, setProControlsOpen] = useState(false);
  const [activeProParam, setActiveProParam] = useState('auto'); // 'auto' | 'shutter' | 'iso' | 'ev'
  const [isAutoPro, setIsAutoPro] = useState(true);
  const [shutterIndex, setShutterIndex] = useState(DEFAULT_SHUTTER_INDEX);
  const [isoIndex, setIsoIndex] = useState(DEFAULT_ISO_INDEX);
  const [evIndex, setEvIndex] = useState(DEFAULT_EV_INDEX);
  const [horizonAngle, setHorizonAngle] = useState(0);
  const [noiseDataUrl, setNoiseDataUrl] = useState('');

  // KI-Kompositions-Scanner (Sparkle-Modus)
  const [sparkleMode, setSparkleMode] = useState(false);
  const [sparkleAutoCrop, setSparkleAutoCrop] = useState(true);
  const [sparkleLocked, setSparkleLocked] = useState(false);
  const [exifMeta, setExifMeta] = useState({ shutter: '1/125', iso: 400 });

  // UI-Popovers & Modals
  const [openMenu, setOpenMenu] = useState(null); // null | 'aspect' | 'settings'
  const [galleryOpen, setGalleryOpen] = useState(false);

  // Framed POSES Bibliothek & Live-Pose-Overlay
  const [poseModalOpen, setPoseModalOpen] = useState(false);
  const [poseCategory, setPoseCategory] = useState('Couples');
  const [poseSubFilter, setPoseSubFilter] = useState('All');
  const [activePose, setActivePose] = useState(null);
  const [customPose, setCustomPose] = useState(null);
  const [poseOpacity, setPoseOpacity] = useState(0.65);
  const [poseMirrored, setPoseMirrored] = useState(false);
  const [poseMatched, setPoseMatched] = useState(false);
  const [showPoseOpacitySlider, setShowPoseOpacitySlider] = useState(false);
  const [poseUploadLoading, setPoseUploadLoading] = useState(false);

  // Interaktive Effekte
  const [statusMessage, setStatusMessage] = useState('Point your camera and tap the ✨ button');
  const [shutterFlash, setShutterFlash] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [focusPoint, setFocusPoint] = useState(null);
  const [demoPan, setDemoPan] = useState({ x: 0, y: 0 });
  const [photos, setPhotos] = useState(() => {
    try {
      const saved = localStorage.getItem(GALLERY_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [editingPhoto, setEditingPhoto] = useState(null);

  // Refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const canvasRef = useRef(null);
  const viewfinderCanvasRef = useRef(null);
  const demoCanvasRef = useRef(null);
  const analysisCanvasRef = useRef(null);
  const sparkleAnalysisCanvasRef = useRef(null);
  const targetBoxRef = useRef({
    x: 0.14,
    y: 0.14,
    width: 0.72,
    height: 0.72,
    targetX: 0.5,
    targetY: 0.5,
  });
  const currentBoxRef = useRef({
    x: 0.14,
    y: 0.14,
    width: 0.72,
    height: 0.72,
    targetX: 0.5,
    targetY: 0.5,
  });
  const frameRef = useRef(null);
  const crosshairRef = useRef(null);
  const guideLineRef = useRef(null);
  const sparkleStatusDebounceRef = useRef({
    pendingText: '',
    pendingLocked: false,
    since: 0,
    committedText: '',
  });
  const noiseCanvasRef = useRef(null);
  const viewfinderRef = useRef(null);
  const focusTimeoutRef = useRef(null);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const deviceTiltRef = useRef({ beta: null, gamma: null });
  const autoResetTimerRef = useRef(null);
  const poseFileInputRef = useRef(null);
  const zoomScaleRef = useRef(1.15);
  const smoothZoomRef = useRef(1.15);
  const facingModeRef = useRef('environment');

  const currentAspect = ASPECT_RATIOS[aspectIndex];
  const currentZoom = ZOOM_LEVELS[zoomIndex];
  const currentPose = POSE_MODES[poseIndex];
  const currentShutter = SHUTTER_STEPS[shutterIndex];
  const currentIso = ISO_STEPS[isoIndex].value;
  const currentEv = EV_STEPS[evIndex].value;

  // Aktuelle Zoom- & Kamera-Werte für die rAF-Sucher-Schleife synchron halten
  useEffect(() => {
    zoomScaleRef.current = currentZoom.scale;
  }, [currentZoom.scale]);

  useEffect(() => {
    facingModeRef.current = facingMode;
  }, [facingMode]);

  // Sensor-Rausch-Textur einmalig für ISO 1600/3200 erzeugen
  useEffect(() => {
    const nc = createNoiseCanvas(128);
    noiseCanvasRef.current = nc;
    try {
      setNoiseDataUrl(nc.toDataURL('image/png'));
    } catch {
      // Fallback ignorieren
    }
  }, []);

  // Galerie sicher im localStorage persistieren (inkl. Quota-Fallback)
  const persistPhotosToStorage = useCallback((photoList) => {
    try {
      localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(photoList));
    } catch {
      try {
        localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(photoList.slice(0, 6)));
      } catch {
        // localStorage nicht verfügbar oder voll
      }
    }
  }, []);

  // iOS-Video-Attribute zwingend per JavaScript vor srcObject setzen
  const applyIosVideoAttributes = useCallback((video) => {
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', 'true');
    video.setAttribute('webkit-playsinline', 'true');
    video.setAttribute('muted', 'true');
  }, []);

  // Direkter Click-Handler für iOS-Autoplay-Fallback (ruft video.play() direkt in der User-Geste auf)
  const handleActivateCamera = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    applyIosVideoAttributes(video);
    setNeedsCameraActivation(false);
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (video.paused) {
          setNeedsCameraActivation(true);
        }
      });
    }
  }, [applyIosVideoAttributes]);

  // Kamera-Stream starten & sauber aufräumen
  const startCamera = useCallback(async (mode) => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera API unavailable');
      setNeedsCameraActivation(false);
      setIsDemoMode(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1920 },
          height: { ideal: 1440 },
        },
        audio: false,
      });
      streamRef.current = stream;
      const video = videoRef.current;
      if (video) {
        applyIosVideoAttributes(video);
        video.srcObject = stream;
        try {
          const playPromise = video.play();
          if (playPromise !== undefined) {
            await playPromise;
          }
          setNeedsCameraActivation(video.paused);
        } catch {
          setNeedsCameraActivation(true);
        }
      }
      setCameraError(null);
      setIsDemoMode(false);
    } catch (err) {
      setCameraError(err?.message || 'Camera access denied');
      setNeedsCameraActivation(false);
      setIsDemoMode(true);
    }
  }, [applyIosVideoAttributes]);

  // iOS-Safari-Fix: Attribute zwingend im useEffect setzen
  useEffect(() => {
    applyIosVideoAttributes(videoRef.current);
  }, [isDemoMode, applyIosVideoAttributes]);

  useEffect(() => {
    if (!isDemoMode) {
      startCamera(facingMode);
    } else {
      setNeedsCameraActivation(false);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [facingMode, isDemoMode, startCamera]);

  // Live-Video flüssig (object-cover + Zoom + Front-Spiegelung) auf das sichtbare Sucher-<canvas> zeichnen
  useEffect(() => {
    if (isDemoMode) return;

    let rafId = null;
    const renderViewfinder = () => {
      const video = videoRef.current;
      const canvas = viewfinderCanvasRef.current;

      if (video && canvas && video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetW = Math.max(2, Math.round(rect.width * dpr));
        const targetH = Math.max(2, Math.round(rect.height * dpr));

        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          smoothZoomRef.current += (zoomScaleRef.current - smoothZoomRef.current) * 0.22;
          const zoom = smoothZoomRef.current;

          const vw = video.videoWidth;
          const vh = video.videoHeight;
          const videoRatio = vw / vh;
          const canvasRatio = targetW / targetH;

          let cropW = vw;
          let cropH = vh;
          if (videoRatio > canvasRatio) {
            cropW = vh * canvasRatio;
          } else {
            cropH = vw / canvasRatio;
          }

          cropW /= zoom;
          cropH /= zoom;
          const sx = (vw - cropW) / 2;
          const sy = (vh - cropH) / 2;

          ctx.save();
          if (facingModeRef.current === 'user') {
            ctx.translate(targetW, 0);
            ctx.scale(-1, 1);
          }
          ctx.drawImage(video, sx, sy, cropW, cropH, 0, 0, targetW, targetH);
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(renderViewfinder);
    };

    rafId = requestAnimationFrame(renderViewfinder);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [isDemoMode]);

  // Interaktives Demo-Canvas rendern, wenn Demo-Modus aktiv ist
  useEffect(() => {
    if (!isDemoMode) return;
    const canvas = demoCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawDemoScene(ctx, canvas.width, canvas.height, demoScene, facingMode, demoPan.x, demoPan.y);
  }, [isDemoMode, demoScene, facingMode, demoPan]);

  // Geräte-Neigung (DeviceOrientationEvent) für Sparkle-Scanner & Horizont-Wasserwaage
  useEffect(() => {
    if (!sparkleMode && !proControlsOpen) {
      setHorizonAngle(0);
      return;
    }

    const handleOrientation = (e) => {
      const beta = typeof e.beta === 'number' ? e.beta : null;
      const gamma = typeof e.gamma === 'number' ? e.gamma : null;
      deviceTiltRef.current = { beta, gamma };
      if (gamma !== null) {
        setHorizonAngle((prev) => prev + (gamma - prev) * 0.25);
      }
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [sparkleMode, proControlsOpen]);

  // KI-Kompositions-Scanner: Schnelle Offscreen-Analyse (48x64px, alle 90ms) -> schreibt nur in targetBoxRef (kein React-State-Lag)
  useEffect(() => {
    if (!sparkleMode) {
      setSparkleLocked(false);
      sparkleStatusDebounceRef.current = {
        pendingText: '',
        pendingLocked: false,
        since: 0,
        committedText: '',
      };
      return;
    }

    if (!sparkleAnalysisCanvasRef.current) {
      const offscreen = document.createElement('canvas');
      offscreen.width = 48;
      offscreen.height = 64;
      sparkleAnalysisCanvasRef.current = offscreen;
    }

    const DEADZONE = 0.03; // Änderungen unter 3% ignorieren -> kein Zittern bei ruhiger Hand
    const STATUS_DEBOUNCE_MS = 400; // Status-Text 400ms entprellen -> kein Flackern

    const analyzeFrame = () => {
      const sourceEl =
        !isDemoMode && videoRef.current && videoRef.current.readyState >= 2
          ? videoRef.current
          : demoCanvasRef.current;
      if (!sourceEl) return;

      const offscreen = sparkleAnalysisCanvasRef.current;
      const w = offscreen.width;
      const h = offscreen.height;
      const ctx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      try {
        ctx.drawImage(sourceEl, 0, 0, w, h);
        const { data } = ctx.getImageData(0, 0, w, h);

        // Graustufen-Puffer & durchschnittliche Helligkeit für Live-EXIF
        const gray = new Float32Array(w * h);
        let lumSum = 0;
        for (let i = 0; i < w * h; i++) {
          const p = i * 4;
          const lum = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
          gray[i] = lum;
          lumSum += lum;
        }
        const avgLum = lumSum / (w * h);

        // Realistische EXIF-Werte nur bei echter Änderung in den State schreiben
        if (isAutoPro) {
          const shutter =
            avgLum > 165 ? '1/1000' : avgLum > 130 ? '1/500' : avgLum > 95 ? '1/250' : avgLum > 65 ? '1/125' : '1/60';
          const iso = avgLum > 150 ? 100 : avgLum > 110 ? 200 : avgLum > 75 ? 400 : 800;
          setExifMeta((prev) =>
            prev.shutter === shutter && prev.iso === iso ? prev : { shutter, iso }
          );
        }

        // 8x10 Grid auf 48x64px: extrem schnelle Sobel-Kantenenergie pro Zelle
        const cols = 8;
        const rows = 10;
        const cellW = w / cols;
        const cellH = h / rows;
        const energies = new Float32Array(cols * rows);
        let totalEnergy = 0;
        let maxEnergy = 0;

        for (let gy = 0; gy < rows; gy++) {
          for (let gx = 0; gx < cols; gx++) {
            let cellSum = 0;
            const x0 = Math.max(1, Math.floor(gx * cellW));
            const x1 = Math.min(w - 2, Math.floor((gx + 1) * cellW));
            const y0 = Math.max(1, Math.floor(gy * cellH));
            const y1 = Math.min(h - 2, Math.floor((gy + 1) * cellH));

            for (let y = y0; y < y1; y++) {
              for (let x = x0; x < x1; x++) {
                const idx = y * w + x;
                const sx =
                  -gray[idx - w - 1] + gray[idx - w + 1] -
                  2 * gray[idx - 1] + 2 * gray[idx + 1] -
                  gray[idx + w - 1] + gray[idx + w + 1];
                const sy =
                  -gray[idx - w - 1] - 2 * gray[idx - w] - gray[idx - w + 1] +
                  gray[idx + w - 1] + 2 * gray[idx + w] + gray[idx + w + 1];
                cellSum += Math.hypot(sx, sy);
              }
            }
            const val = cellSum / Math.max(1, (x1 - x0) * (y1 - y0));
            energies[gy * cols + gx] = val;
            totalEnergy += val;
            if (val > maxEnergy) maxEnergy = val;
          }
        }

        // Gewichteter Schwerpunkt der stärksten Kontrast-Hotspots
        let weightedX = 0;
        let weightedY = 0;
        let weightSum = 0;
        let activeCells = 0;
        const threshold = maxEnergy * 0.42;

        for (let gy = 0; gy < rows; gy++) {
          for (let gx = 0; gx < cols; gx++) {
            const e = energies[gy * cols + gx];
            if (e >= threshold) {
              const nx = (gx + 0.5) / cols;
              const ny = (gy + 0.5) / rows;
              weightedX += nx * e;
              weightedY += ny * e;
              weightSum += e;
              activeCells += 1;
            }
          }
        }

        const cx = weightSum > 0 ? weightedX / weightSum : 0.5;
        const cy = weightSum > 0 ? weightedY / weightSum : 0.5;
        const areaRatio = activeCells / (cols * rows);

        // Nächster Rule-of-Thirds / Golden-Ratio Zielpunkt
        const anchors = [
          { x: 1 / 3, y: 1 / 3 },
          { x: 2 / 3, y: 1 / 3 },
          { x: 1 / 3, y: 2 / 3 },
          { x: 2 / 3, y: 2 / 3 },
          { x: 0.382, y: 0.382 },
          { x: 0.618, y: 0.382 },
          { x: 0.5, y: 0.5 },
        ];
        let bestAnchor = anchors[6];
        let minDist = Infinity;
        for (const a of anchors) {
          const d = Math.hypot(cx - a.x, cy - a.y);
          if (d < minDist) {
            minDist = d;
            bestAnchor = a;
          }
        }

        // Optimalen Zielrahmen um den Schwerpunkt berechnen
        const nextWidth = Math.min(0.84, Math.max(0.54, 0.58 + areaRatio * 0.45));
        const nextHeight = Math.min(0.84, Math.max(0.54, 0.58 + areaRatio * 0.45));
        const nextTargetX = Math.min(0.82, Math.max(0.18, cx * 0.65 + bestAnchor.x * 0.35));
        const nextTargetY = Math.min(0.82, Math.max(0.18, cy * 0.65 + bestAnchor.y * 0.35));
        const nextX = Math.min(1 - nextWidth - 0.04, Math.max(0.04, nextTargetX - nextWidth / 2));
        const nextY = Math.min(1 - nextHeight - 0.04, Math.max(0.04, nextTargetY - nextHeight / 2));

        // 3%-Deadzone: Zielposition nur aktualisieren, wenn Änderung >= 3% ist
        const prevTarget = targetBoxRef.current;
        const maxBoxDelta = Math.max(
          Math.abs(nextX - prevTarget.x),
          Math.abs(nextY - prevTarget.y),
          Math.abs(nextWidth - prevTarget.width),
          Math.abs(nextHeight - prevTarget.height)
        );
        const maxPointDelta = Math.max(
          Math.abs(nextTargetX - prevTarget.targetX),
          Math.abs(nextTargetY - prevTarget.targetY)
        );

        if (maxBoxDelta >= DEADZONE) {
          prevTarget.x = nextX;
          prevTarget.y = nextY;
          prevTarget.width = nextWidth;
          prevTarget.height = nextHeight;
        }
        if (maxPointDelta >= DEADZONE) {
          prevTarget.targetX = nextTargetX;
          prevTarget.targetY = nextTargetY;
        }

        // Offset zur Sucher-Mitte + optionale Geräte-Neigung auf Basis des stabilisierten Zielpunkts
        const dx = prevTarget.targetX - 0.5;
        const dy = prevTarget.targetY - 0.5;
        const tiltGamma = deviceTiltRef.current.gamma;
        const tiltOff = typeof tiltGamma === 'number' && Math.abs(tiltGamma) > 14 ? tiltGamma : 0;

        let instruction = 'Perfect frame. Shoot.';
        let isLocked = false;

        if (areaRatio > 0.78) {
          instruction = 'Step back a little';
        } else if (areaRatio < 0.08 && totalEnergy > 0) {
          instruction = 'Move a bit closer';
        } else if (Math.abs(dy) > 0.075) {
          instruction = dy < 0 ? 'Move your phone up' : 'Move your phone down';
        } else if (Math.abs(dx) > 0.075 || Math.abs(tiltOff) > 14) {
          instruction = dx > 0 || tiltOff > 14 ? 'Tilt slightly right' : 'Tilt slightly left';
        } else {
          instruction = 'Perfect frame. Shoot.';
          isLocked = true;
        }

        // Status-Text & Lock-Status mit ~400ms Debounce aktualisieren (kein Flackern)
        const now = performance.now();
        const db = sparkleStatusDebounceRef.current;
        if (instruction !== db.pendingText || isLocked !== db.pendingLocked) {
          db.pendingText = instruction;
          db.pendingLocked = isLocked;
          db.since = now;
        } else if (now - db.since >= STATUS_DEBOUNCE_MS) {
          if (db.committedText !== instruction) {
            db.committedText = instruction;
            setStatusMessage(instruction);
          }
          setSparkleLocked((prev) => (prev === isLocked ? prev : isLocked));
        }
      } catch {
        // Fallback bei nicht-lesbarem Frame
      }
    };

    analyzeFrame();
    const timer = setInterval(analyzeFrame, 90);
    return () => clearInterval(timer);
  }, [sparkleMode, isDemoMode, isAutoPro]);

  // 60/120-FPS LERP-Animation & direktes DOM-Update (ohne React Re-Renders)
  useEffect(() => {
    if (!sparkleMode) return;

    let rafId = null;

    const applyBoxToDom = () => {
      const container = viewfinderRef.current;
      if (!container) return;

      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw <= 0 || ch <= 0) return;

      const current = currentBoxRef.current;

      if (frameRef.current) {
        const px = current.x * cw;
        const py = current.y * ch;
        const pw = current.width * cw;
        const ph = current.height * ch;
        frameRef.current.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
        frameRef.current.style.width = `${pw.toFixed(2)}px`;
        frameRef.current.style.height = `${ph.toFixed(2)}px`;
      }

      if (crosshairRef.current) {
        const tx = current.targetX * cw;
        const ty = current.targetY * ch;
        crosshairRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) translate(-50%, -50%)`;
      }

      if (guideLineRef.current) {
        guideLineRef.current.setAttribute('x2', `${(current.targetX * 100).toFixed(2)}%`);
        guideLineRef.current.setAttribute('y2', `${(current.targetY * 100).toFixed(2)}%`);
      }
    };

    // Sofort initial positionieren, damit es beim Öffnen keinen Sprung gibt
    applyBoxToDom();

    const animateFrame = () => {
      const target = targetBoxRef.current;
      const current = currentBoxRef.current;

      // Butterweiches LERP-Gleiten in jedem Display-Frame
      current.x += (target.x - current.x) * 0.12;
      current.y += (target.y - current.y) * 0.12;
      current.width += (target.width - current.width) * 0.12;
      current.height += (target.height - current.height) * 0.12;
      current.targetX += (target.targetX - current.targetX) * 0.12;
      current.targetY += (target.targetY - current.targetY) * 0.12;

      applyBoxToDom();
      rafId = requestAnimationFrame(animateFrame);
    };

    rafId = requestAnimationFrame(animateFrame);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [sparkleMode]);

  // Manuelle EXIF-Werte synchronisieren, sobald Pro Controls geändert werden
  useEffect(() => {
    if (!isAutoPro) {
      setExifMeta({ shutter: currentShutter.label, iso: currentIso });
    }
  }, [isAutoPro, currentShutter, currentIso]);

  // Live-Pose-Matching im Sucher: prüft Kanten-/Subjekt-Ausrichtung im Pose-Rahmen
  useEffect(() => {
    if (!activePose || sparkleMode) {
      setPoseMatched(false);
      return;
    }

    if (!analysisCanvasRef.current) {
      const offscreen = document.createElement('canvas');
      offscreen.width = 96;
      offscreen.height = 128;
      analysisCanvasRef.current = offscreen;
    }

    setStatusMessage('Match the pose');

    const checkPoseAlignment = () => {
      const sourceEl =
        !isDemoMode && videoRef.current && videoRef.current.readyState >= 2
          ? videoRef.current
          : demoCanvasRef.current;
      if (!sourceEl) return;

      const offscreen = analysisCanvasRef.current;
      const w = offscreen.width;
      const h = offscreen.height;
      const ctx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      try {
        ctx.drawImage(sourceEl, 0, 0, w, h);
        const { data } = ctx.getImageData(0, 0, w, h);
        const gray = new Float32Array(w * h);
        for (let i = 0; i < w * h; i++) {
          const p = i * 4;
          gray[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
        }

        // Schwerpunkt der Kontrast-Kanten im Pose-Rahmen bestimmen
        let wx = 0;
        let wy = 0;
        let total = 0;
        const xStart = Math.floor(w * 0.12);
        const xEnd = Math.floor(w * 0.88);
        const yStart = Math.floor(h * 0.1);
        const yEnd = Math.floor(h * 0.88);

        for (let y = yStart; y < yEnd; y += 2) {
          for (let x = xStart; x < xEnd; x += 2) {
            const idx = y * w + x;
            const gx = Math.abs(gray[idx + 1] - gray[idx - 1]);
            const gy = Math.abs(gray[idx + w] - gray[idx - w]);
            const mag = gx + gy;
            if (mag > 26) {
              wx += (x / w) * mag;
              wy += (y / h) * mag;
              total += mag;
            }
          }
        }

        const cx = total > 0 ? wx / total : 0.5;
        const cy = total > 0 ? wy / total : 0.5;
        const distFromCenter = Math.hypot(cx - 0.5, cy - 0.5);
        const isMatched = total > 3200 && distFromCenter < 0.115;

        setPoseMatched(isMatched);
        setStatusMessage(isMatched ? "That's the pose. Shoot." : 'Match the pose');
      } catch {
        // Fallback bei nicht-lesbarem Frame
      }
    };

    const timer = setInterval(checkPoseAlignment, 450);
    return () => clearInterval(timer);
  }, [activePose, sparkleMode, isDemoMode]);

  // Pose aus der Bibliothek auswählen
  const handleSelectPose = (pose) => {
    setActivePose(pose);
    setPoseIndex(0);
    setPoseMatched(false);
    setPoseModalOpen(false);
    setStatusMessage('Match the pose');
  };

  // Aktive Pose entfernen
  const handleClearPose = () => {
    setActivePose(null);
    setPoseIndex(0);
    setPoseMatched(false);
    setShowPoseOpacitySlider(false);
    setPoseModalOpen(false);
    if (!sparkleMode) {
      setStatusMessage('Point your camera and tap the ✨ button');
    }
  };

  // "Copy a pose": Bild hochladen & Silhouette automatisch extrahieren
  const handlePoseFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPoseUploadLoading(true);
    try {
      const silhouetteUrl = await extractPoseSilhouetteFromImage(file);
      const uploadedPose = {
        id: `custom-${Date.now()}`,
        name: 'Custom pose',
        isCustom: true,
        imageUrl: silhouetteUrl,
      };
      setCustomPose(uploadedPose);
      setActivePose(uploadedPose);
      setPoseIndex(0);
      setPoseMatched(false);
      setPoseModalOpen(false);
      setStatusMessage('Match the pose');
    } catch {
      setStatusMessage('Could not extract pose from image');
    } finally {
      setPoseUploadLoading(false);
    }
  };

  // Gefilterte Posen für das 3-Spalten-Raster
  const filteredPoses = POSES_LIBRARY.filter(
    (pose) =>
      pose.category === poseCategory &&
      (poseSubFilter === 'All' || pose.sub === poseSubFilter)
  );

  // CSS-Filter-String aus Pro-Controls (EV, ISO, Shutter, Kontrast, Wärme) berechnen
  const getFilterString = useCallback(() => {
    const isoStops = isAutoPro ? 0 : Math.log2(currentIso / 400);
    const shutterStops = isAutoPro ? 0 : Math.log2(125 / currentShutter.denom);
    const evStops = isAutoPro ? exposure : currentEv;
    const totalStops = evStops + isoStops * 0.32 + shutterStops * 0.26;

    const brightness = Math.max(0.24, Math.min(2.35, 1 + totalStops * 0.26)).toFixed(2);
    const isoContrastLift = !isAutoPro && currentIso >= 1600 ? 0.06 : 0;
    const contrastVal = Math.max(0.5, 1 + contrast * 0.008 + isoContrastLift).toFixed(2);
    const sepia = warmth > 0 ? (warmth * 0.007).toFixed(2) : 0;
    const hueRotate = warmth < 0 ? `${Math.round(warmth * 0.45)}deg` : '0deg';
    const saturate = (1 + Math.abs(warmth) * 0.003).toFixed(2);
    return `brightness(${brightness}) contrast(${contrastVal}) sepia(${sepia}) hue-rotate(${hueRotate}) saturate(${saturate})`;
  }, [isAutoPro, currentIso, currentShutter, currentEv, exposure, contrast, warmth]);

  // Pro Controls Panel ein-/ausklappen (inkl. iOS DeviceOrientation Permission)
  const toggleProControls = async () => {
    setOpenMenu(null);
    if (
      !proControlsOpen &&
      typeof window !== 'undefined' &&
      typeof window.DeviceOrientationEvent !== 'undefined' &&
      typeof window.DeviceOrientationEvent.requestPermission === 'function'
    ) {
      try {
        await window.DeviceOrientationEvent.requestPermission();
      } catch {
        // Auf Desktop oder bei Ablehnung ruhig waagerecht bleiben
      }
    }
    setProControlsOpen((prev) => !prev);
  };

  // Alle Pro-Werte sanft auf AUTO zurücksetzen
  const resetProToAuto = useCallback(() => {
    if (autoResetTimerRef.current) clearInterval(autoResetTimerRef.current);
    setActiveProParam('auto');
    setIsAutoPro(true);
    setExposure(0);
    setContrast(0);
    setWarmth(0);
    setStatusMessage('Pro Controls: AUTO');

    autoResetTimerRef.current = setInterval(() => {
      let done = true;
      setShutterIndex((prev) => {
        if (prev === DEFAULT_SHUTTER_INDEX) return prev;
        done = false;
        return prev + (prev < DEFAULT_SHUTTER_INDEX ? 1 : -1);
      });
      setIsoIndex((prev) => {
        if (prev === DEFAULT_ISO_INDEX) return prev;
        done = false;
        return prev + (prev < DEFAULT_ISO_INDEX ? 1 : -1);
      });
      setEvIndex((prev) => {
        if (prev === DEFAULT_EV_INDEX) return prev;
        done = false;
        const diff = DEFAULT_EV_INDEX - prev;
        return prev + Math.sign(diff) * Math.min(Math.abs(diff), 3);
      });
      if (done) {
        clearInterval(autoResetTimerRef.current);
        autoResetTimerRef.current = null;
      }
    }, 35);
  }, []);

  useEffect(() => {
    return () => {
      if (autoResetTimerRef.current) clearInterval(autoResetTimerRef.current);
    };
  }, []);

  // Aktuelle Pro-Parameter-Handler für das Scroll-Dial
  const handleProDialChange = useCallback(
    (nextIndex) => {
      triggerHaptic(10);
      if (autoResetTimerRef.current) {
        clearInterval(autoResetTimerRef.current);
        autoResetTimerRef.current = null;
      }
      setIsAutoPro(false);
      if (activeProParam === 'shutter') {
        setShutterIndex(nextIndex);
        setStatusMessage(`Shutter ${SHUTTER_STEPS[nextIndex].label}s`);
      } else if (activeProParam === 'iso') {
        setIsoIndex(nextIndex);
        setStatusMessage(`ISO ${ISO_STEPS[nextIndex].value}`);
      } else {
        // Bei EV oder beim Ziehen im AUTO-Modus direkt in EV wechseln
        if (activeProParam === 'auto') setActiveProParam('ev');
        setEvIndex(nextIndex);
        setExposure(EV_STEPS[nextIndex].value);
        setStatusMessage(`Exposure EV ${EV_STEPS[nextIndex].label}`);
      }
    },
    [activeProParam]
  );

  // Foto aufnehmen auf verstecktem Canvas (RAW = unkomprimiertes Max-Res PNG)
  const capturePhoto = useCallback(() => {
    triggerHaptic(10);
    setShutterFlash(true);
    setTimeout(() => setShutterFlash(false), 160);

    const canvas = canvasRef.current;
    if (!canvas) return;

    const sourceEl =
      !isDemoMode && videoRef.current && videoRef.current.readyState >= 2
        ? videoRef.current
        : demoCanvasRef.current;

    const srcW = sourceEl?.videoWidth || sourceEl?.width || 900;
    const srcH = sourceEl?.videoHeight || sourceEl?.height || 1200;

    const useAiCrop = sparkleMode && sparkleAutoCrop;
    const activeSparkleBox = currentBoxRef.current;
    // RAW speichert in maximaler Auflösung als unkomprimiertes PNG
    const baseWidth = isRaw ? Math.min(2400, Math.max(1920, srcW)) : 1080;
    const baseHeight = Math.round(baseWidth / currentAspect.ratio);

    const targetWidth = useAiCrop ? Math.round(baseWidth * activeSparkleBox.width) : baseWidth;
    const targetHeight = useAiCrop ? Math.round(baseHeight * activeSparkleBox.height) : baseHeight;
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.filter = getFilterString();

    if (sourceEl) {
      // Berechne Cover-Crop unter Berücksichtigung von Seitenverhältnis & Zoom
      const viewRatio = baseWidth / baseHeight;
      const srcRatio = srcW / srcH;

      let cropW = srcW;
      let cropH = srcH;
      if (srcRatio > viewRatio) {
        cropW = srcH * viewRatio;
      } else {
        cropH = srcW / viewRatio;
      }

      // Zoom anwenden
      const zoomFactor = currentZoom.scale;
      cropW = cropW / zoomFactor;
      cropH = cropH / zoomFactor;

      let sx = (srcW - cropW) / 2;
      let sy = (srcH - cropH) / 2;

      // Falls Sparkle Auto-Crop aktiv ist, präzise auf den gelben Rahmen zuschneiden
      if (useAiCrop) {
        sx += cropW * activeSparkleBox.x;
        sy += cropH * activeSparkleBox.y;
        cropW *= activeSparkleBox.width;
        cropH *= activeSparkleBox.height;
      }

      // Frontkamera spiegeln
      if (facingMode === 'user') {
        ctx.translate(targetWidth, 0);
        ctx.scale(-1, 1);
      }

      ctx.drawImage(sourceEl, sx, sy, cropW, cropH, 0, 0, targetWidth, targetHeight);
    }
    ctx.restore();

    // Realistisches ISO-Sensorrauschen ab ISO 1600 direkt ins gespeicherte Foto einrechnen
    const effectiveIso = isAutoPro ? exifMeta.iso : currentIso;
    if (effectiveIso >= 1600 && noiseCanvasRef.current) {
      ctx.save();
      ctx.globalAlpha = effectiveIso >= 3200 ? 0.28 : 0.15;
      ctx.globalCompositeOperation = 'overlay';
      const pattern = ctx.createPattern(noiseCanvasRef.current, 'repeat');
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, targetWidth, targetHeight);
      }
      ctx.restore();
    }

    const dataUrl = isRaw ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.9);
    const activeShutterLabel = isAutoPro ? exifMeta.shutter : currentShutter.label;
    const evTag = !isAutoPro && currentEv !== 0 ? ` · EV ${EV_STEPS[evIndex].label}` : '';
    const newPhoto = {
      id: Date.now(),
      url: dataUrl,
      originalUrl: dataUrl,
      editState: { ...DEFAULT_EDITOR_STATE },
      dateStampStr: formatAnalogDate(new Date()),
      aspect: currentAspect.label,
      zoom: currentZoom.label,
      isRaw,
      resolution: `${targetWidth}×${targetHeight}`,
      isAiCropped: useAiCrop,
      exif: `${activeShutterLabel} · ISO ${effectiveIso}${evTag}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setPhotos((prev) => {
      const next = [newPhoto, ...prev];
      persistPhotosToStorage(next);
      return next;
    });
    if (!sparkleMode) {
      setStatusMessage(
        `Captured ${currentAspect.label} ${isRaw ? 'RAW PNG' : 'JPG'} • ${targetWidth}×${targetHeight}`
      );
    }

    // Analog-Film-Editor automatisch direkt nach dem Shutter-Flash öffnen
    setTimeout(() => {
      setEditingPhoto(newPhoto);
    }, 150);
  }, [
    currentAspect,
    currentEv,
    currentIso,
    currentShutter,
    currentZoom,
    evIndex,
    exifMeta,
    facingMode,
    getFilterString,
    isAutoPro,
    isDemoMode,
    isRaw,
    persistPhotosToStorage,
    sparkleAutoCrop,
    sparkleMode,
  ]);

  // Bearbeitetes Foto aus dem Analog-Film-Editor in der Galerie & im localStorage sichern
  const handleSaveEditedPhoto = useCallback(
    (updatedPhoto) => {
      setPhotos((prev) => {
        const exists = prev.some((p) => p.id === updatedPhoto.id);
        const next = exists
          ? prev.map((p) => (p.id === updatedPhoto.id ? updatedPhoto : p))
          : [updatedPhoto, ...prev];
        persistPhotosToStorage(next);
        return next;
      });
      setEditingPhoto(null);
      setStatusMessage('Saved edited film photo to gallery');
    },
    [persistPhotosToStorage]
  );

  // Auslöser-Handler (inkl. optionalem 3s/10s Timer)
  const handleShutter = () => {
    if (countdown !== null) return;
    setOpenMenu(null);

    if (timerSeconds === 0) {
      capturePhoto();
      return;
    }

    let remaining = timerSeconds;
    setCountdown(remaining);
    setStatusMessage(`Timer active — ${remaining}s`);

    const interval = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        setCountdown(remaining);
        setStatusMessage(`Timer active — ${remaining}s`);
      } else {
        clearInterval(interval);
        setCountdown(null);
        capturePhoto();
      }
    }, 1000);
  };

  // KI-Kompositions-Scanner (Sparkle-Modus) ein- oder ausschalten
  const toggleSparkleMode = () => {
    setOpenMenu(null);
    setSparkleMode((prev) => {
      const next = !prev;
      if (!next) {
        setStatusMessage('Point your camera and tap the ✨ button');
      } else {
        setStatusMessage('Scanning scene for optimal framing...');
      }
      return next;
    });
  };

  // Tap-to-Focus im Sucher
  const handleViewfinderTap = (e) => {
    if (openMenu) {
      setOpenMenu(null);
      return;
    }
    const rect = viewfinderRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setFocusPoint({ x, y, id: Date.now() });
    if (focusTimeoutRef.current) clearTimeout(focusTimeoutRef.current);
    focusTimeoutRef.current = setTimeout(() => setFocusPoint(null), 1200);
  };

  // Interaktives Pan/Tilt & Dragging für den Demo-Modus
  const handlePointerDown = (e) => {
    if (!isDemoMode) return;
    isDraggingRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: demoPan.x, panY: demoPan.y };
  };

  const handlePointerMove = (e) => {
    if (!isDemoMode) return;
    const rect = viewfinderRef.current?.getBoundingClientRect();
    if (!rect) return;

    if (isDraggingRef.current) {
      const dx = (e.clientX - dragStartRef.current.x) / (rect.width * 0.45);
      const dy = (e.clientY - dragStartRef.current.y) / (rect.height * 0.45);
      setDemoPan({
        x: Math.max(-1, Math.min(1, dragStartRef.current.panX + dx)),
        y: Math.max(-1, Math.min(1, dragStartRef.current.panY + dy)),
      });
    } else if (e.pointerType === 'mouse') {
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 1.1;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 1.1;
      setDemoPan({ x: -nx, y: -ny });
    }
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  // Blitz zyklisch umschalten
  const cycleFlash = () => {
    const order = ['off', 'on', 'auto'];
    const next = order[(order.indexOf(flashMode) + 1) % order.length];
    setFlashMode(next);
    setStatusMessage(`Flash: ${next.toUpperCase()}`);
  };

  // Timer zyklisch umschalten
  const cycleTimer = () => {
    const order = [0, 3, 10];
    const next = order[(order.indexOf(timerSeconds) + 1) % order.length];
    setTimerSeconds(next);
    setStatusMessage(next === 0 ? 'Timer off' : `Timer set to ${next}s`);
  };

  // Kamera wechseln (Front / Rück)
  const toggleCamera = (e) => {
    e.stopPropagation();
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Foto herunterladen (RAW = unkomprimiertes PNG, Standard = JPG)
  const downloadPhoto = (photo) => {
    const link = document.createElement('a');
    link.href = photo.url;
    link.download = photo.isRaw ? `Framed_${photo.id}_RAW.png` : `Framed_${photo.id}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Foto löschen
  const deletePhoto = (id) => {
    setPhotos((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      persistPhotosToStorage(updated);
      if (updated.length === 0) {
        setGalleryOpen(false);
      }
      return updated;
    });
  };
  const hasProAdjustments = !isAutoPro || contrast !== 0 || warmth !== 0;
  const liveIsoNoiseOpacity = !isAutoPro && currentIso >= 3200 ? 0.3 : !isAutoPro && currentIso >= 1600 ? 0.16 : 0;

  return (
    <div
      onClick={needsCameraActivation ? handleActivateCamera : undefined}
      className="w-full h-[100dvh] bg-black text-white overflow-hidden select-none touch-none flex items-center justify-center"
    >
      {/* Google Fonts & Custom Keyframes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&display=swap');
        .font-serif-framed { font-family: 'Instrument Serif', Georgia, serif; }
        .font-sans-ui { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
        @keyframes lockPulse {
          0%, 100% { box-shadow: 0 0 18px rgba(74, 222, 128, 0.55); border-color: #4ADE80; }
          50% { box-shadow: 0 0 28px rgba(232, 197, 71, 0.75); border-color: #E8C547; }
        }
        .animate-lock-pulse {
          animation: lockPulse 1.1s ease-in-out infinite;
        }
        @keyframes focusPulse {
          0% { transform: translate(-50%, -50%) scale(1.35); opacity: 0; }
          25% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
          85% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(0.95); opacity: 0; }
        }
        .animate-focus {
          animation: focusPulse 1.2s ease-out forwards;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .pt-safe {
          padding-top: env(safe-area-inset-top, 0px);
        }
        .pb-safe {
          padding-bottom: max(env(safe-area-inset-bottom, 0px), 1.25rem);
        }
      `}</style>

      {/* Verstecktes Canvas für Foto-Capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Komplett verstecktes <video>-Element (kein display:none, kein nativer iOS-Play-Button) */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        controls={false}
        onPlay={() => setNeedsCameraActivation(false)}
        onPlaying={() => setNeedsCameraActivation(false)}
        className="fixed opacity-0 pointer-events-none w-[1px] h-[1px] -z-50"
      />

      {/* Versteckter File-Input für "Copy a pose" */}
      <input
        ref={poseFileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePoseFileUpload}
        className="hidden"
      />

      {/* Mobile-First iPhone Frame */}
      <div className="relative w-full max-w-[430px] h-[100dvh] mx-auto bg-black flex flex-col font-sans-ui sm:border-x sm:border-white/10 overflow-hidden">
        {/* ================= TOP BAR (48px + Safe-Area) ================= */}
        <header className="relative z-30 pt-safe min-h-12 shrink-0 px-4 flex items-center justify-between bg-black transition-all duration-200">
          {/* Links: Aspect Ratio + RAW Badge */}
          <div className="flex flex-col items-start justify-center">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'aspect' ? null : 'aspect')}
              className="flex items-center gap-1.5 text-xs font-medium text-white/95 hover:text-[#E8C547] transition-colors py-0.5"
              aria-label="Aspect Ratio"
            >
              <span className="inline-block w-3 h-3.5 rounded-[2px] border border-current opacity-85" />
              <span>{currentAspect.label}</span>
              <ChevronDown
                className={`w-3 h-3 text-[#8E8E93] transition-transform duration-200 ${
                  openMenu === 'aspect' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isRaw && (
              <button
                type="button"
                onClick={() => {
                  setIsRaw(false);
                  setStatusMessage('RAW PNG disabled');
                }}
                className="text-[9px] font-semibold tracking-widest uppercase leading-none mt-0.5 text-[#E8C547] transition-colors"
              >
                RAW
              </button>
            )}
          </div>

          {/* Mitte: Framed Logo */}
          <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none">
            <h1 className="font-serif-framed text-[21px] tracking-tight text-white/95 leading-none">
              Framed
            </h1>
          </div>

          {/* Rechts: Flash, Pro-Controls, Settings */}
          <div className="flex items-center gap-3">
            {/* Blitz-Toggle */}
            <button
              type="button"
              onClick={cycleFlash}
              className={`relative p-1.5 rounded-full transition-colors ${
                flashMode !== 'off' ? 'text-[#E8C547]' : 'text-white/80 hover:text-white'
              }`}
              aria-label="Toggle Flash"
            >
              {flashMode === 'off' ? (
                <ZapOff className="w-[18px] h-[18px]" strokeWidth={1.8} />
              ) : (
                <Zap className="w-[18px] h-[18px]" strokeWidth={1.8} />
              )}
              {flashMode === 'auto' && (
                <span className="absolute -bottom-0.5 -right-0.5 text-[8px] font-bold text-[#E8C547]">
                  A
                </span>
              )}
            </button>

            {/* Pro-Controls Toggle */}
            <button
              type="button"
              onClick={toggleProControls}
              className={`flex items-center gap-0.5 p-1.5 rounded-full transition-colors ${
                proControlsOpen || hasProAdjustments
                  ? 'text-[#E8C547]'
                  : 'text-white/80 hover:text-white'
              }`}
              aria-label="Pro Controls"
            >
              <Sun className="w-[18px] h-[18px]" strokeWidth={1.8} />
              <ChevronDown
                className={`w-3 h-3 opacity-80 transition-transform duration-200 ${
                  proControlsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Einstellungen (...) */}
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'settings' ? null : 'settings')}
              className={`p-1.5 rounded-full transition-colors ${
                openMenu === 'settings' ? 'text-[#E8C547]' : 'text-white/80 hover:text-white'
              }`}
              aria-label="Settings"
            >
              <MoreHorizontal className="w-[18px] h-[18px]" strokeWidth={1.8} />
            </button>
          </div>
          {/* Dropdown: Aspect Ratio + RAW Toggle */}
          {openMenu === 'aspect' && (
            <div className="absolute top-12 left-4 z-40 w-40 rounded-2xl bg-[#1C1C1E]/90 backdrop-blur-md border border-white/10 p-1.5 shadow-2xl">
              {ASPECT_RATIOS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAspectIndex(idx);
                    setOpenMenu(null);
                    setStatusMessage(`Aspect ratio ${item.label}`);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                    aspectIndex === idx
                      ? 'bg-white/10 text-[#E8C547]'
                      : 'text-white/85 hover:bg-white/5'
                  }`}
                >
                  <span>{item.label}</span>
                  {aspectIndex === idx && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}

              <div className="h-px bg-white/10 my-1" />

              {/* RAW-Badge Toggle (speichert unkomprimiertes Max-Res PNG) */}
              <button
                type="button"
                onClick={() => {
                  const next = !isRaw;
                  setIsRaw(next);
                  setStatusMessage(next ? 'RAW enabled (Max-Res PNG)' : 'RAW disabled (Standard JPG)');
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-white/90 hover:bg-white/5 transition-colors"
              >
                <span className="flex flex-col items-start">
                  <span className="tracking-wider text-[11px] font-semibold">RAW</span>
                  <span className="text-[9px] text-[#8E8E93] font-normal">Max PNG</span>
                </span>
                <span
                  className={`w-7 h-4 rounded-full p-0.5 flex items-center transition-colors ${
                    isRaw ? 'bg-[#E8C547] justify-end' : 'bg-white/20 justify-start'
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-black shadow-sm" />
                </span>
              </button>
            </div>
          )}

          {/* Popover: Settings (...) */}
          {openMenu === 'settings' && (
            <div className="absolute top-12 right-4 z-40 w-56 rounded-2xl bg-[#1C1C1E]/90 backdrop-blur-md border border-white/10 p-2 shadow-2xl space-y-1">
              <button
                type="button"
                onClick={() => setShowGrid((prev) => !prev)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-white/90 hover:bg-white/5"
              >
                <span className="flex items-center gap-2">
                  <Grid3x3 className="w-3.5 h-3.5 text-[#8E8E93]" />
                  3×3 Rule of Thirds
                </span>
                <span className={showGrid ? 'text-[#E8C547] font-medium' : 'text-[#8E8E93]'}>
                  {showGrid ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setIsRaw((prev) => !prev)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-white/90 hover:bg-white/5"
              >
                <span>RAW Format (Max PNG)</span>
                <span className={isRaw ? 'text-[#E8C547] font-medium' : 'text-[#8E8E93]'}>
                  {isRaw ? 'ON' : 'OFF'}
                </span>
              </button>

              {/* Kontrast & Wärme Feinabstimmung */}
              <div className="px-3 py-1.5 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 text-[#8E8E93]">
                    <SlidersHorizontal className="w-3 h-3" />
                    Tone
                  </span>
                  {(contrast !== 0 || warmth !== 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        setContrast(0);
                        setWarmth(0);
                      }}
                      className="flex items-center gap-1 text-[10px] text-[#E8C547]"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                      Reset
                    </button>
                  )}
                </div>
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px] text-[#8E8E93]">
                    <span>Contrast</span>
                    <span className="font-mono text-white/80">{contrast}</span>
                  </div>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    step="1"
                    value={contrast}
                    onChange={(e) => setContrast(parseInt(e.target.value, 10))}
                    className="w-full accent-[#E8C547] h-1 bg-white/15 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px] text-[#8E8E93]">
                    <span>Warmth</span>
                    <span className="font-mono text-white/80">{warmth}</span>
                  </div>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    step="1"
                    value={warmth}
                    onChange={(e) => setWarmth(parseInt(e.target.value, 10))}
                    className="w-full accent-[#E8C547] h-1 bg-white/15 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>

              <div className="px-3 py-2">
                <div className="text-[11px] text-[#8E8E93] mb-1.5">Timer</div>
                <div className="grid grid-cols-3 gap-1">
                  {[0, 3, 10].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setTimerSeconds(sec)}
                      className={`py-1 rounded-lg text-[11px] font-medium transition-colors ${
                        timerSeconds === sec
                          ? 'bg-[#E8C547] text-black'
                          : 'bg-white/5 text-white/80 hover:bg-white/10'
                      }`}
                    >
                      {sec === 0 ? 'Off' : `${sec}s`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-px bg-white/10 my-1" />

              <button
                type="button"
                onClick={() => setSparkleAutoCrop((prev) => !prev)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-white/90 hover:bg-white/5"
              >
                <span className="flex items-center gap-2">
                  <Crop className="w-3.5 h-3.5 text-[#8E8E93]" />
                  Sparkle Auto-Crop
                </span>
                <span className={sparkleAutoCrop ? 'text-[#E8C547] font-medium' : 'text-[#8E8E93]'}>
                  {sparkleAutoCrop ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsDemoMode((prev) => !prev);
                  setOpenMenu(null);
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-white/90 hover:bg-white/5"
              >
                <span className="flex items-center gap-2">
                  <Camera className="w-3.5 h-3.5 text-[#8E8E93]" />
                  Demo Mode
                </span>
                <span className={isDemoMode ? 'text-[#E8C547] font-medium' : 'text-[#8E8E93]'}>
                  {isDemoMode ? 'ON' : 'OFF'}
                </span>
              </button>

              {isDemoMode && (
                <div className="px-3 py-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#8E8E93] mb-1.5">
                    <Layers className="w-3 h-3" />
                    Demo Scene
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {DEMO_SCENES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setDemoScene(s.id)}
                        className={`py-1 rounded-lg text-[10px] font-medium transition-colors ${
                          demoScene === s.id
                            ? 'bg-[#E8C547] text-black'
                            : 'bg-white/5 text-white/80 hover:bg-white/10'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </header>

        {/* ================= VIEWFINDER (MITTE) ================= */}
        <main className="flex-1 min-h-0 px-2 flex items-center justify-center overflow-hidden">
          <div
            ref={viewfinderRef}
            onClick={handleViewfinderTap}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{
              aspectRatio: `${currentAspect.ratio}`,
              width: currentAspect.id === '16:9' ? 'auto' : '100%',
              height: currentAspect.id === '16:9' ? '100%' : 'auto',
            }}
            className="relative max-w-full max-h-full bg-[#111111] rounded-2xl overflow-hidden shadow-2xl border border-white/10 transition-all duration-300"
          >
            {/* Live-Kamera als sichtbares <canvas> (ersetzt <video>, 100% ohne iOS-Play-Button) */}
            {!isDemoMode && (
              <canvas
                ref={viewfinderCanvasRef}
                style={{
                  filter: getFilterString(),
                }}
                className="w-full h-full object-cover pointer-events-none"
              />
            )}

            {/* iOS-Autoplay-Fallback Button (ohne Play-Symbol) */}
            {!isDemoMode && needsCameraActivation && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  handleActivateCamera();
                }}
                className="absolute inset-0 z-30 flex items-center justify-center bg-black/45 backdrop-blur-[2px] cursor-pointer"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleActivateCamera();
                  }}
                  className="px-5 py-2.5 rounded-full bg-black/90 border border-white/20 text-white text-xs font-medium tracking-wide shadow-xl active:scale-95 transition-all duration-200"
                >
                  Kamera aktivieren
                </button>
              </div>
            )}

            {/* Hochwertiger interaktiver Demo-Modus (HTML5 Canvas, CORS-frei) */}
            {isDemoMode && (
              <canvas
                ref={demoCanvasRef}
                width={720}
                height={960}
                style={{
                  filter: getFilterString(),
                  transform: `scale(${currentZoom.scale})`,
                }}
                className="w-full h-full object-cover transition-transform duration-300 ease-out cursor-grab active:cursor-grabbing"
              />
            )}

            {/* Echtzeit-ISO-Rauschen im Sucher ab ISO 1600 */}
            {liveIsoNoiseOpacity > 0 && noiseDataUrl && (
              <div
                style={{
                  backgroundImage: `url(${noiseDataUrl})`,
                  backgroundRepeat: 'repeat',
                  backgroundSize: '128px 128px',
                  opacity: liveIsoNoiseOpacity,
                }}
                className="absolute inset-0 pointer-events-none z-10 mix-blend-overlay transition-opacity duration-200"
              />
            )}

            {/* 3x3 Drittelregel-Raster */}
            {showGrid && (
              <div className="absolute inset-0 pointer-events-none z-10">
                <div className="absolute top-1/3 left-0 right-0 h-px bg-white/20" />
                <div className="absolute top-2/3 left-0 right-0 h-px bg-white/20" />
                <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/20" />
                <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/20" />
              </div>
            )}

            {/* Posen-Overlay */}
            <PoseOverlay mode={currentPose.id} />

            {/* Live Pose Overlay aus "Framed POSES" (wird NICHT ins gespeicherte Foto gerendert) */}
            {activePose && (
              <>
                <div className="absolute inset-0 z-[15] pointer-events-none flex items-center justify-center">
                  {/* Gelber Kompositions-Rahmen um die Pose */}
                  <div
                    className={`relative w-[84%] h-[78%] -mt-3 border-2 rounded-xl flex items-center justify-center p-2 transition-all duration-300 ${
                      poseMatched
                        ? 'animate-lock-pulse border-[#4ADE80]'
                        : 'border-[#E8C547] shadow-[0_0_18px_rgba(232,197,71,0.45)]'
                    }`}
                  >
                    {/* Eck-Akzente */}
                    <span className="absolute -top-0.5 -left-0.5 w-3 h-3 border-t-2 border-l-2 border-white/85 rounded-tl-md" />
                    <span className="absolute -top-0.5 -right-0.5 w-3 h-3 border-t-2 border-r-2 border-white/85 rounded-tr-md" />
                    <span className="absolute -bottom-0.5 -left-0.5 w-3 h-3 border-b-2 border-l-2 border-white/85 rounded-bl-md" />
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 border-b-2 border-r-2 border-white/85 rounded-br-md" />

                    {poseMatched && (
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#4ADE80]/20 border border-[#4ADE80]/60 backdrop-blur-md">
                        <Check className="w-2.5 h-2.5 text-[#4ADE80]" strokeWidth={2.5} />
                        <span className="text-[9px] font-semibold tracking-widest uppercase text-[#4ADE80]">
                          MATCHED
                        </span>
                      </div>
                    )}

                    {/* Halbtransparente Pose (3D-Mannequin SVG oder extrahierte Foto-Silhouette) */}
                    <div
                      style={{
                        opacity: poseOpacity,
                        transform: poseMirrored ? 'scaleX(-1)' : 'scaleX(1)',
                      }}
                      className="w-full h-full flex items-center justify-center transition-transform duration-200"
                    >
                      {activePose.isCustom ? (
                        <img
                          src={activePose.imageUrl}
                          alt={activePose.name}
                          className="max-w-full max-h-full object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
                        />
                      ) : (
                        <MannequinPoseSvg
                          pose={activePose}
                          variant="overlay"
                          className="w-full h-full max-h-full object-contain"
                        />
                      )}
                    </div>
                  </div>
                </div>

                {/* Kompakte Pose-Steuerung (Spiegeln, Opacity-Slider, Entfernen) */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={(e) => e.stopPropagation()}
                  className={`absolute right-3 z-20 flex flex-col items-end gap-1.5 pointer-events-auto ${
                    sparkleMode ? 'top-12' : 'top-3'
                  }`}
                >
                  <div className="flex items-center gap-1 px-1.5 py-1 rounded-full bg-[#1C1C1E]/80 backdrop-blur-md border border-white/10">
                    <span className="pl-1.5 pr-1 text-[10px] font-medium text-[#E8C547] max-w-[92px] truncate">
                      {activePose.name}
                    </span>

                    {/* Spiegeln */}
                    <button
                      type="button"
                      onClick={() => setPoseMirrored((prev) => !prev)}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                        poseMirrored
                          ? 'bg-[#E8C547] text-black'
                          : 'text-white/85 hover:bg-white/10'
                      }`}
                      aria-label="Mirror Pose"
                      title="Mirror Pose"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 3v18" />
                        <path d="m8 7-5 5 5 5V7z" />
                        <path d="m16 7 5 5-5 5V7z" />
                      </svg>
                    </button>

                    {/* Opacity-Slider Toggle */}
                    <button
                      type="button"
                      onClick={() => setShowPoseOpacitySlider((prev) => !prev)}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                        showPoseOpacitySlider
                          ? 'bg-[#E8C547] text-black'
                          : 'text-white/85 hover:bg-white/10'
                      }`}
                      aria-label="Pose Opacity"
                      title="Pose Opacity"
                    >
                      <SlidersHorizontal className="w-3 h-3" />
                    </button>

                    {/* Pose entfernen */}
                    <button
                      type="button"
                      onClick={handleClearPose}
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors"
                      aria-label="Clear Pose"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Ausklappbarer Opacity-Slider */}
                  {showPoseOpacitySlider && (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1C1C1E]/90 backdrop-blur-md border border-white/10 shadow-lg touch-auto">
                      <span className="text-[10px] font-mono text-[#8E8E93]">
                        {Math.round(poseOpacity * 100)}%
                      </span>
                      <input
                        type="range"
                        min="0.2"
                        max="0.95"
                        step="0.05"
                        value={poseOpacity}
                        onChange={(e) => setPoseOpacity(parseFloat(e.target.value))}
                        className="w-24 accent-[#E8C547] h-1 bg-white/20 rounded-lg appearance-none cursor-pointer touch-auto"
                        aria-label="Pose Overlay Opacity"
                      />
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Horizont-Wasserwaage (nur aktiv bei geöffneten Pro Controls) */}
            {proControlsOpen && <HorizonLevel angle={horizonAngle} />}

            {/* Sparkle-Modus: Top HUD (EXIF Metadaten + Crop Toggle) */}
            {sparkleMode && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-auto"
              >
                <div className="px-2.5 py-1 rounded-full bg-[#1C1C1E]/80 backdrop-blur-md border border-white/10 font-mono text-[11px] tracking-wider text-white/85">
                  {exifMeta.shutter}&nbsp;&nbsp;ISO {exifMeta.iso}
                </div>
                <button
                  type="button"
                  onClick={() => setSparkleAutoCrop((prev) => !prev)}
                  className={`px-2.5 py-1 rounded-full bg-[#1C1C1E]/80 backdrop-blur-md border text-[10px] font-semibold tracking-wide transition-colors ${
                    sparkleAutoCrop
                      ? 'border-[#E8C547]/60 text-[#E8C547]'
                      : 'border-white/10 text-[#8E8E93]'
                  }`}
                >
                  Crop: {sparkleAutoCrop ? 'ON' : 'OFF'}
                </button>
              </div>
            )}

            {/* Demo-Indikator Pill (nur wenn Sparkle-HUD nicht oben links liegt) */}
            {isDemoMode && !sparkleMode && (
              <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1C1C1E]/80 backdrop-blur-md border border-white/10">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E8C547]" />
                <span className="text-[10px] font-medium tracking-wider uppercase text-white/90">
                  Demo
                </span>
                {cameraError && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsDemoMode(false);
                      startCamera(facingMode);
                    }}
                    className="ml-1 text-[10px] text-[#E8C547] hover:underline"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}

            {/* KI-Kompositions-Scanner: Gelber Rahmen, Führungslinie & Fadenkreuz (60–120 FPS Direct DOM) */}
            {sparkleMode && (
              <div className="absolute inset-0 z-20 pointer-events-none">
                {/* Gestrichelte Führungslinie von Sucher-Mitte zum optimalen Zielpunkt */}
                <svg className="w-full h-full">
                  <line
                    ref={guideLineRef}
                    x1="50%"
                    y1="50%"
                    x2="50%"
                    y2="50%"
                    stroke={sparkleLocked ? '#4ADE80' : '#E8C547'}
                    strokeWidth="1.25"
                    strokeDasharray="4 4"
                    strokeOpacity="0.85"
                  />
                </svg>

                {/* Gelbes Fadenkreuz (+) am optimalen Zielpunkt — direkt über Ref animiert */}
                <div
                  ref={crosshairRef}
                  className="absolute top-0 left-0 will-change-transform"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16">
                    <line
                      x1="1"
                      y1="8"
                      x2="15"
                      y2="8"
                      stroke={sparkleLocked ? '#4ADE80' : '#E8C547'}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <line
                      x1="8"
                      y1="1"
                      x2="8"
                      y2="15"
                      stroke={sparkleLocked ? '#4ADE80' : '#E8C547'}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Gelber Kompositions-Rahmen — direkt über Ref (translate3d, width, height) animiert */}
                <div
                  ref={frameRef}
                  className={`absolute top-0 left-0 border-2 rounded-xl will-change-transform transition-colors duration-200 ${
                    sparkleLocked
                      ? 'animate-lock-pulse border-[#4ADE80]'
                      : 'border-[#E8C547] shadow-[0_0_18px_rgba(232,197,71,0.45)]'
                  }`}
                >
                  {/* Dezente Eck-Akzente */}
                  <span className="absolute -top-0.5 -left-0.5 w-3 h-3 border-t-2 border-l-2 border-white/80 rounded-tl-md" />
                  <span className="absolute -top-0.5 -right-0.5 w-3 h-3 border-t-2 border-r-2 border-white/80 rounded-tr-md" />
                  <span className="absolute -bottom-0.5 -left-0.5 w-3 h-3 border-b-2 border-l-2 border-white/80 rounded-bl-md" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 border-b-2 border-r-2 border-white/80 rounded-br-md" />

                  {sparkleLocked && (
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#4ADE80]/20 border border-[#4ADE80]/60 backdrop-blur-md">
                      <Check className="w-2.5 h-2.5 text-[#4ADE80]" strokeWidth={2.5} />
                      <span className="text-[9px] font-semibold tracking-widest uppercase text-[#4ADE80]">
                        LOCKED
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tap-to-Focus Indikator */}
            {focusPoint && (
              <div
                key={focusPoint.id}
                style={{ left: focusPoint.x, top: focusPoint.y }}
                className="animate-focus absolute z-20 pointer-events-none w-16 h-16 border border-[#E8C547] rounded-lg flex items-center justify-center"
              >
                <div className="w-1 h-1 rounded-full bg-[#E8C547]" />
                <Sun className="w-3.5 h-3.5 text-[#E8C547] absolute -right-5 top-1/2 -translate-y-1/2" />
              </div>
            )}

            {/* Timer Countdown Overlay */}
            {countdown !== null && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/25 backdrop-blur-[1px]">
                <span className="font-serif-framed text-8xl text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
                  {countdown}
                </span>
              </div>
            )}

            {/* Shutter Flash */}
            {shutterFlash && (
              <div className="absolute inset-0 z-40 bg-white pointer-events-none transition-opacity duration-150" />
            )}

            {/* Unten IM Sucher schwebend: Zoom-Pill + Kamera-Wechsel (weicht sanft nach oben aus, wenn Pro Controls offen) */}
            <div
              onClick={(e) => e.stopPropagation()}
              className={`absolute left-0 right-0 z-20 px-3.5 flex items-center justify-center transition-all duration-300 ease-out ${
                proControlsOpen ? 'bottom-[104px]' : 'bottom-3.5'
              }`}
            >
              <div className="flex items-center gap-0.5 px-1.5 py-1 rounded-full bg-[#1C1C1E]/80 backdrop-blur-md border border-white/10">
                {ZOOM_LEVELS.map((z, idx) => (
                  <button
                    key={z.label}
                    type="button"
                    onClick={() => setZoomIndex(idx)}
                    className={`min-w-[34px] h-7 px-1.5 rounded-full text-[11px] font-medium transition-all ${
                      zoomIndex === idx
                        ? 'bg-white/15 text-[#E8C547] font-semibold'
                        : 'text-white/80 hover:text-white'
                    }`}
                  >
                    {z.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={toggleCamera}
                className="absolute right-3.5 w-9 h-9 rounded-full bg-[#1C1C1E]/80 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/90 hover:text-[#E8C547] active:scale-95 transition-all"
                aria-label="Switch Camera"
              >
                <RefreshCw className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>

            {/* ================= PRO CONTROLS SLIDE-IN PANEL ================= */}
            <div
              onClick={(e) => e.stopPropagation()}
              className={`absolute bottom-0 left-0 right-0 z-30 bg-[#1C1C1E]/82 backdrop-blur-md border-t border-white/10 px-3 pt-2 pb-2.5 transition-all duration-300 ease-out ${
                proControlsOpen
                  ? 'translate-y-0 opacity-100 pointer-events-auto'
                  : 'translate-y-full opacity-0 pointer-events-none'
              }`}
            >
              {/* 4 Parameter-Buttons: AUTO | Shutter | ISO | EV */}
              <div className="grid grid-cols-4 gap-1 mb-1.5">
                {[
                  {
                    id: 'auto',
                    label: 'AUTO',
                    active: activeProParam === 'auto' && isAutoPro,
                    onClick: resetProToAuto,
                  },
                  {
                    id: 'shutter',
                    label: currentShutter.label,
                    active: activeProParam === 'shutter',
                    onClick: () => setActiveProParam('shutter'),
                  },
                  {
                    id: 'iso',
                    label: `ISO ${currentIso}`,
                    active: activeProParam === 'iso',
                    onClick: () => setActiveProParam('iso'),
                  },
                  {
                    id: 'ev',
                    label: `EV ${EV_STEPS[evIndex].label}`,
                    active: activeProParam === 'ev',
                    onClick: () => setActiveProParam('ev'),
                  },
                ].map((param) => (
                  <button
                    key={param.id}
                    type="button"
                    onClick={param.onClick}
                    className={`relative py-1.5 text-[11px] font-mono font-medium tracking-tight transition-colors ${
                      param.active
                        ? 'text-[#E8C547]'
                        : 'text-white/80 hover:text-white'
                    }`}
                  >
                    {param.label}
                    {/* Feine gelbe Unterstreichung für den aktiven Parameter */}
                    <span
                      className={`absolute bottom-0 left-2 right-2 h-[2px] rounded-full transition-all duration-200 ${
                        param.active ? 'bg-[#E8C547] opacity-100' : 'bg-transparent opacity-0'
                      }`}
                    />
                  </button>
                ))}
              </div>

              {/* Interaktives horizontales Skalen-Lineal */}
              {activeProParam === 'shutter' && (
                <ProRulerDial
                  steps={SHUTTER_STEPS}
                  selectedIndex={shutterIndex}
                  onChangeIndex={handleProDialChange}
                  stepWidth={54}
                  subTicks={3}
                />
              )}

              {activeProParam === 'iso' && (
                <ProRulerDial
                  steps={ISO_STEPS}
                  selectedIndex={isoIndex}
                  onChangeIndex={handleProDialChange}
                  stepWidth={52}
                  subTicks={3}
                />
              )}

              {(activeProParam === 'ev' || activeProParam === 'auto') && (
                <ProRulerDial
                  steps={EV_STEPS}
                  selectedIndex={evIndex}
                  onChangeIndex={handleProDialChange}
                  stepWidth={14}
                  subTicks={0}
                  isAuto={activeProParam === 'auto' && isAutoPro}
                />
              )}
            </div>
          </div>
        </main>

        {/* ================= BOTTOM CONTROL BAR ================= */}
        <footer className="shrink-0 px-6 pt-3 pb-safe bg-black flex flex-col items-center gap-3 transition-all duration-200">
          {/* Status-Zeile */}
          <p className="text-[12px] font-medium text-[#E8C547] text-center tracking-tight min-h-[18px] px-2 truncate max-w-full">
            {statusMessage}
          </p>

          {/* Utility-Buttons (Timer & Posen-Männchen) */}
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={cycleTimer}
              className={`relative w-9 h-9 rounded-full bg-[#1C1C1E]/80 backdrop-blur-md border flex items-center justify-center transition-all active:scale-95 ${
                timerSeconds > 0
                  ? 'border-[#E8C547]/60 text-[#E8C547]'
                  : 'border-white/10 text-white/85 hover:text-white'
              }`}
              aria-label="Timer"
            >
              <Timer className="w-4 h-4" strokeWidth={1.8} />
              {timerSeconds > 0 && (
                <span className="absolute -top-1 -right-1 px-1 py-0.5 rounded-full bg-[#E8C547] text-black text-[8px] font-bold leading-none">
                  {timerSeconds}s
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setPoseModalOpen(true);
              }}
              className={`relative w-9 h-9 rounded-full bg-[#1C1C1E]/80 backdrop-blur-md border flex items-center justify-center transition-all active:scale-95 ${
                activePose || poseIndex > 0
                  ? 'border-[#E8C547]/60 text-[#E8C547]'
                  : 'border-white/10 text-white/85 hover:text-white'
              }`}
              aria-label="Framed Poses"
            >
              <User className="w-4 h-4" strokeWidth={1.8} />
              {activePose && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#E8C547] ring-2 ring-black" />
              )}
            </button>
          </div>

          {/* Haupt-Auslöser-Reihe (3 Spalten) */}
          <div className="w-full grid grid-cols-3 items-center pt-1">
            {/* Links: Galerie-Vorschau (44x44px) */}
            <div className="flex justify-start">
              <button
                type="button"
                onClick={() => {
                  if (photos.length > 0) {
                    triggerHaptic(10);
                    setGalleryOpen(true);
                  } else {
                    setStatusMessage('Take a photo first to view Contact Sheet');
                  }
                }}
                className="relative w-[44px] h-[44px] rounded-xl bg-[#1C1C1E]/80 border border-white/20 overflow-hidden flex items-center justify-center active:scale-95 transition-all duration-200"
                aria-label="Open Contact Sheet Gallery"
              >
                {photos.length > 0 ? (
                  <>
                    <img
                      src={photos[0].url}
                      alt="Last captured"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/70 text-[9px] font-semibold text-white">
                      {photos.length}
                    </span>
                  </>
                ) : (
                  <ImageIcon className="w-4 h-4 text-[#8E8E93]" strokeWidth={1.8} />
                )}
              </button>
            </div>

            {/* Mitte: Großer weißer runder Auslöser (68px) mit 3px weißem Außenring und 3px schwarzem Abstand */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleShutter}
                disabled={countdown !== null}
                className="w-[68px] h-[68px] rounded-full border-[3px] border-white p-[3px] flex items-center justify-center active:scale-95 transition-transform disabled:opacity-60"
                aria-label="Take Photo"
              >
                <span className="w-full h-full rounded-full bg-white block transition-transform active:scale-90" />
              </button>
            </div>

            {/* Rechts: Runder dunkler Button (44px) mit gelbem Sparkle-Icon bzw. "×" zum Beenden */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={toggleSparkleMode}
                className={`w-[44px] h-[44px] rounded-full backdrop-blur-md border flex items-center justify-center active:scale-95 transition-all ${
                  sparkleMode
                    ? 'bg-[#1C1C1E]/90 border-white/15 text-white hover:bg-white/15'
                    : 'bg-[#1C1C1E]/80 border-white/10 hover:border-[#E8C547]/50'
                }`}
                aria-label={sparkleMode ? 'Exit AI Composition Scanner' : 'Start AI Composition Scanner'}
              >
                {sparkleMode ? (
                  <X className="w-5 h-5 text-white" strokeWidth={2} />
                ) : (
                  <Sparkles className="w-5 h-5 text-[#E8C547]" strokeWidth={1.8} />
                )}
              </button>
            </div>
          </div>
        </footer>

        {/* ================= ANALOGE KONTAKT-BOGEN-GALERIE ("CONTACT SHEET") ================= */}
        {galleryOpen && photos.length > 0 && (
          <ContactSheetGallery
            photos={photos}
            onClose={() => setGalleryOpen(false)}
            onSelectPhoto={(photo) => setEditingPhoto(photo)}
            onDeletePhoto={deletePhoto}
            onDownloadPhoto={downloadPhoto}
          />
        )}

        {/* ================= FRAMED POSES BOTTOM-SHEET MODAL (HELL) ================= */}
        <div
          className={`absolute inset-0 z-50 transition-opacity duration-300 ${
            poseModalOpen
              ? 'opacity-100 pointer-events-auto'
              : 'opacity-0 pointer-events-none'
          }`}
        >
          {/* Dunkler Backdrop */}
          <div
            onClick={() => setPoseModalOpen(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
          />

          {/* Helles Editorial Bottom-Sheet */}
          <div
            onClick={(e) => e.stopPropagation()}
            className={`absolute inset-x-0 bottom-0 h-[84%] bg-[#F7F7F7] text-[#111111] rounded-t-3xl shadow-[0_-12px_40px_rgba(0,0,0,0.45)] flex flex-col overflow-hidden touch-auto transition-transform duration-300 ease-out ${
              poseModalOpen ? 'translate-y-0' : 'translate-y-full'
            }`}
          >
            {/* Drag Handle */}
            <div className="w-full flex justify-center pt-2.5 pb-1 bg-[#FFFFFF] shrink-0">
              <span className="w-10 h-1 rounded-full bg-black/15" />
            </div>

            {/* Header: Clear | Framed POSES | × */}
            <div className="px-5 pt-1 pb-3 bg-[#FFFFFF] flex items-center justify-between border-b border-black/[0.06] shrink-0">
              <button
                type="button"
                onClick={handleClearPose}
                className={`text-[13px] font-medium transition-colors py-1 px-1 ${
                  activePose
                    ? 'text-[#111111] hover:text-black'
                    : 'text-[#8E8E93] hover:text-[#3A3A3C]'
                }`}
              >
                Clear
              </button>

              <div className="flex flex-col items-center">
                <span className="font-serif-framed text-[24px] leading-none text-[#111111] tracking-tight">
                  Framed
                </span>
                <span className="text-[9px] font-semibold tracking-[0.26em] uppercase text-[#8E8E93] mt-0.5">
                  POSES
                </span>
              </div>

              <button
                type="button"
                onClick={() => setPoseModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F2F2F7] flex items-center justify-center text-[#111111] hover:bg-[#E5E5EA] active:scale-95 transition-all"
                aria-label="Close Poses"
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>

            {/* Haupt-Kategorien (4 Tabs: Her, Him, Couples, Friends) */}
            <div className="grid grid-cols-4 bg-[#FFFFFF] px-3 border-b border-black/[0.06] shrink-0">
              {POSE_CATEGORIES.map((cat) => {
                const isActive = poseCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPoseCategory(cat)}
                    className={`relative py-2.5 text-[13px] transition-colors ${
                      isActive
                        ? 'font-semibold text-[#111111]'
                        : 'font-medium text-[#8E8E93] hover:text-[#3A3A3C]'
                    }`}
                  >
                    {cat}
                    <span
                      className={`absolute bottom-0 left-3 right-3 h-[2px] rounded-full transition-all duration-200 ${
                        isActive ? 'bg-[#111111] opacity-100' : 'bg-transparent opacity-0'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Sub-Filter-Pills (horizontal scrollbar) */}
            <div className="flex items-center gap-2 px-4 py-3 overflow-x-auto no-scrollbar bg-[#F7F7F7] shrink-0 touch-pan-x">
              {POSE_SUBFILTERS.map((sub) => {
                const isActive = poseSubFilter === sub;
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setPoseSubFilter(sub)}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap transition-all shrink-0 ${
                      isActive
                        ? 'bg-[#111111] text-white border border-[#111111] shadow-xs'
                        : 'bg-[#FFFFFF] text-[#3A3A3C] border border-[#E5E5EA] hover:border-[#C7C7CC]'
                    }`}
                  >
                    {sub}
                  </button>
                );
              })}
            </div>

            {/* 3-Spalten-Raster (Grid) */}
            <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-safe bg-[#F7F7F7] touch-pan-y">
              <div className="grid grid-cols-3 gap-2.5">
                {/* Erste Kachel immer: "Copy a pose" */}
                <button
                  type="button"
                  onClick={() => poseFileInputRef.current?.click()}
                  disabled={poseUploadLoading}
                  className="aspect-[3/4] rounded-2xl bg-[#FFFFFF] border border-dashed border-[#C7C7CC] hover:border-[#111111] flex flex-col items-center justify-center p-2.5 gap-2 active:scale-[0.98] transition-all"
                >
                  <div className="w-10 h-10 rounded-full bg-[#F2F2F7] flex items-center justify-center text-[#111111]">
                    <ImageIcon className="w-4 h-4" strokeWidth={1.8} />
                  </div>
                  <span className="text-[11px] font-medium text-[#111111] text-center leading-tight">
                    {poseUploadLoading ? 'Extracting…' : 'Copy a pose'}
                  </span>
                </button>

                {/* Hochgeladene Custom-Pose-Kachel (falls vorhanden) */}
                {customPose && (
                  <button
                    type="button"
                    onClick={() => handleSelectPose(customPose)}
                    className={`aspect-[3/4] rounded-2xl bg-[#FFFFFF] flex flex-col items-center justify-between p-2 transition-all active:scale-[0.98] ${
                      activePose?.id === customPose.id
                        ? 'border-[1.5px] border-[#111111] shadow-sm'
                        : 'border border-black/[0.06] hover:border-black/20'
                    }`}
                  >
                    <div className="w-full flex-1 min-h-0 rounded-xl bg-[#242426] flex items-center justify-center overflow-hidden p-1.5">
                      <img
                        src={customPose.imageUrl}
                        alt={customPose.name}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                    <span className="mt-1.5 text-[11px] font-medium text-[#1C1C1E] truncate w-full text-center">
                      Your pose
                    </span>
                  </button>
                )}

                {/* Vordefinierte 3D-Mannequin-Posen */}
                {filteredPoses.map((pose) => {
                  const isSelected = activePose?.id === pose.id;
                  return (
                    <button
                      key={pose.id}
                      type="button"
                      onClick={() => handleSelectPose(pose)}
                      className={`aspect-[3/4] rounded-2xl bg-[#FFFFFF] flex flex-col items-center justify-between p-2 transition-all active:scale-[0.98] ${
                        isSelected
                          ? 'border-[1.5px] border-[#111111] shadow-sm'
                          : 'border border-black/[0.06] hover:border-black/20'
                      }`}
                    >
                      <div className="w-full flex-1 min-h-0 rounded-xl bg-gradient-to-b from-[#FAF8F5] to-[#F2ECE4] flex items-center justify-center overflow-hidden p-1">
                        <MannequinPoseSvg pose={pose} variant="card" className="w-full h-full" />
                      </div>
                      <span className="mt-1.5 text-[11px] font-medium text-[#1C1C1E] truncate w-full text-center">
                        {pose.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ================= ANALOG-FILM-EDITOR MODAL ================= */}
        {editingPhoto && (
          <AnalogFilmEditor
            photo={editingPhoto}
            onClose={() => setEditingPhoto(null)}
            onSave={handleSaveEditedPhoto}
          />
        )}
      </div>
    </div>
  );
}
