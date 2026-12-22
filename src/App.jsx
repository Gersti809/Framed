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

// 4 Haupt-Zoom-Stufen für die runden Buttons unter dem Sucher (.5x, 1x, 2x, 5x)
const ZOOM_PRESETS = [0.5, 1, 2, 5];

// Formatiert Zoom-Werte (".5x", "1x", "2x", "5x" bzw. dynamische Dezimalwerte wie "2.2x")
function formatZoomLabel(val) {
  if (Math.abs(val - 0.5) < 0.04) return '.5x';
  const roundedInt = Math.round(val);
  if (Math.abs(val - roundedInt) < 0.04) return `${roundedInt}x`;
  return `${val.toFixed(1)}x`;
}

// Findet den nächstgelegenen Preset-Slot für einen dynamischen Zoom-Wert (z. B. 2.2x → Slot 2x)
function getClosestZoomPresetIndex(val) {
  let bestIdx = 1;
  let bestDist = Infinity;
  for (let i = 0; i < ZOOM_PRESETS.length; i++) {
    const d = Math.abs(ZOOM_PRESETS[i] - val);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

// Dynamische Kleinbild-Brennweite aus aktivem Zoom (1x = 24mm, 2.2x = 51mm, 5x = 120mm)
function computeFocalLengthMm(zoomVal) {
  if (Math.abs(zoomVal - 0.5) < 0.05) return 13;
  if (Math.abs(zoomVal - 2.2) < 0.05) return 51;
  return Math.max(13, Math.round(zoomVal * 24));
}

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
          className={`absolute left-0 h-[1.5px] w-7 rounded-full transition-colors duration-150 ${
            isLevel ? 'bg-[#E8C547] opacity-100' : 'bg-white/45 opacity-75'
          }`}
        />
        <span
          className={`absolute right-0 h-[1.5px] w-7 rounded-full transition-colors duration-150 ${
            isLevel ? 'bg-[#E8C547] opacity-100' : 'bg-white/45 opacity-75'
          }`}
        />

        {/* Rotierender mittlerer Neigungs-Balken */}
        <div
          style={{ transform: `translate3d(0, 0, 0) rotate(${-clampedAngle}deg)` }}
          className="relative flex items-center justify-center will-change-transform transition-transform duration-75 ease-out"
        >
          <span
            className={`block rounded-full transition-colors duration-150 ${
              isLevel ? 'w-24 h-[2px] bg-[#E8C547]' : 'w-20 h-[1.5px] bg-[#E8C547]/75'
            }`}
          />
          <span
            className={`absolute w-1.5 h-1.5 rounded-full transition-transform duration-150 ${
              isLevel ? 'bg-[#FFF5C0] scale-110' : 'bg-[#E8C547]/80 scale-90'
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
const DEVICE_MODEL_STORAGE_KEY = 'framed_device_model_v1';
const DEVICE_MODEL_PRESETS = ['iPhone 16 Pro', 'iPhone 17 Pro', 'iPhone 18 Pro'];

// Erkennt das Smartphone-Modell automatisch über User-Agent & Bildschirm-Heuristik
function detectDefaultDeviceModel() {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') {
    return 'iPhone 17 Pro';
  }
  const ua = navigator.userAgent || '';
  const sw = Math.min(window.screen?.width || 393, window.screen?.height || 852);
  const sh = Math.max(window.screen?.width || 393, window.screen?.height || 852);
  const dpr = window.devicePixelRatio || 2;

  if (/iPhone/i.test(ua)) {
    if (sh >= 956 || sw >= 440) return 'iPhone 17 Pro Max';
    if (sh >= 874 || sw >= 402) return 'iPhone 17 Pro';
    if (sh >= 932 || sw >= 430) return 'iPhone 16 Pro Max';
    if (dpr >= 3) return 'iPhone 16 Pro';
    return 'iPhone Pro';
  }
  if (/iPad/i.test(ua)) return 'iPad Pro';
  const pixelMatch = ua.match(/Pixel\s+[0-9a-zA-Z\s]+?(?=[;)])/i);
  if (pixelMatch) return pixelMatch[0].trim();
  if (/Pixel/i.test(ua)) return 'Google Pixel Pro';
  const galaxyMatch = ua.match(/(SM-[A-Z0-9]+|Galaxy\s+[A-Za-z0-9\s]+?(?=[;)]))/i);
  if (galaxyMatch) {
    return galaxyMatch[0].startsWith('SM-') ? 'Samsung Galaxy Ultra' : `Samsung ${galaxyMatch[0].trim()}`;
  }
  if (/Android/i.test(ua)) return 'Android Pro';
  return 'iPhone 17 Pro';
}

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
  { id: 'gallery-exif', label: 'Gallery EXIF' },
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
function renderAnalogFilmToCanvas(
  targetCanvas,
  sourceImg,
  editState,
  dateStr,
  grainCanvas,
  maxEdge = 760,
  exifInfo = null,
  minWidth = 0
) {
  if (!targetCanvas || !sourceImg) return;
  const ctx = targetCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  const naturalW = sourceImg.naturalWidth || sourceImg.width || 900;
  const naturalH = sourceImg.naturalHeight || sourceImg.height || 1200;
  let scale = Math.min(1, maxEdge / Math.max(naturalW, naturalH));
  if (minWidth > 0 && naturalW * scale < minWidth) {
    scale = Math.min(maxEdge / Math.max(naturalW, naturalH), minWidth / naturalW);
  }
  const imgW = Math.max(32, Math.round(naturalW * scale));
  const imgH = Math.max(32, Math.round(naturalH * scale));

  // Rahmen-Geometrie berechnen
  const shortSide = Math.min(imgW, imgH);
  let padTop = 0;
  let padBottom = 0;
  let padLeft = 0;
  let padRight = 0;

  if (editState.frame === 'gallery-exif') {
    const side = Math.max(8, Math.round(shortSide * 0.075));
    padTop = side;
    padLeft = side;
    padRight = side;
    padBottom = Math.max(24, Math.round(shortSide * 0.175));
  } else if (editState.frame === 'thin-white') {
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
  if (editState.frame === 'gallery-exif' || editState.frame === 'thin-white') {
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

  wCtx.imageSmoothingEnabled = true;
  wCtx.imageSmoothingQuality = 'high';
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

  // Fertiges Bild in den Rahmen setzen (höchste Interpolationsqualität)
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(workCanvas, padLeft, padTop, imgW, imgH);

  // Zusätzliche authentische Rahmen-Details (Gallery EXIF / Polaroid / 35mm Film-Strip)
  if (editState.frame === 'gallery-exif') {
    ctx.save();
    // Sehr feine Kante um das Bild
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.lineWidth = Math.max(1, Math.round(shortSide * 0.0015));
    ctx.strokeRect(padLeft + 0.5, padTop + 0.5, imgW - 1, imgH - 1);

    // Zwei dezente, saubere Textzeilen unten mittig im weißen Rand (Inter)
    const centerX = totalW / 2;
    const footerTop = padTop + imgH;
    const line1Size = Math.max(7.5, shortSide * 0.024);
    const line2Size = Math.max(6.2, shortSide * 0.019);
    const line1Y = footerTop + padBottom * 0.42;
    const line2Y = footerTop + padBottom * 0.67;

    const fontFamily = '"Inter", -apple-system, BlinkMacSystemFont, sans-serif';
    const deviceLabel = (exifInfo?.deviceModel || 'iPhone Pro').trim() || 'iPhone Pro';
    const part1 = 'Shot on ';
    const part2 = deviceLabel;
    const part3 = '  Framed';

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    ctx.font = `400 ${line1Size}px ${fontFamily}`;
    const w1 = ctx.measureText(part1).width;
    const w3 = ctx.measureText(part3).width;

    ctx.font = `600 ${line1Size}px ${fontFamily}`;
    const w2 = ctx.measureText(part2).width;

    const startX = centerX - (w1 + w2 + w3) / 2;

    ctx.font = `400 ${line1Size}px ${fontFamily}`;
    ctx.fillStyle = '#9A9AA0';
    ctx.fillText(part1, startX, line1Y);

    ctx.font = `600 ${line1Size}px ${fontFamily}`;
    ctx.fillStyle = '#2C2C2E';
    ctx.fillText(part2, startX + w1, line1Y);

    ctx.font = `400 ${line1Size}px ${fontFamily}`;
    ctx.fillStyle = '#9A9AA0';
    ctx.fillText(part3, startX + w1 + w2, line1Y);

    // Zeile 2: Echte Kamera-Werte (z. B. "51mm   f/1.8   1/125s   ISO400")
    const focalMm = exifInfo?.focalMm || 24;
    const aperture = exifInfo?.aperture || 'f/1.8';
    const rawShutter = exifInfo?.shutter || '1/125';
    const shutterStr = String(rawShutter).endsWith('s') ? rawShutter : `${rawShutter}s`;
    const isoVal = exifInfo?.iso || 400;
    const line2Text = `${focalMm}mm   ${aperture}   ${shutterStr}   ISO${isoVal}`;

    ctx.font = `400 ${line2Size}px ${fontFamily}`;
    ctx.fillStyle = '#AEAEB2';
    ctx.textAlign = 'center';
    ctx.fillText(line2Text, centerX, line2Y);
    ctx.restore();
  } else if (editState.frame === 'polaroid') {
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
function AnalogFilmEditor({ photo, deviceModel, onUpdateDeviceModel, onClose, onSave }) {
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
  const [showDevicePicker, setShowDevicePicker] = useState(false);

  const previewCanvasRef = useRef(null);
  const grainCanvasRef = useRef(null);
  const toastTimerRef = useRef(null);

  const dateStampStr = photo.dateStampStr || formatAnalogDate(new Date());
  const photoExifInfo = React.useMemo(
    () => ({
      focalMm: photo.exifInfo?.focalMm || 24,
      aperture: photo.exifInfo?.aperture || 'f/1.8',
      shutter: photo.exifInfo?.shutter || '1/125',
      iso: photo.exifInfo?.iso || 400,
      deviceModel: deviceModel || photo.exifInfo?.deviceModel || 'iPhone Pro',
    }),
    [photo.exifInfo, deviceModel]
  );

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

  // Live-Vorschau auf dem Haupt-HTML5-Canvas aktualisieren (mit Retina devicePixelRatio-Skalierung)
  useEffect(() => {
    if (!loadedImg || !previewCanvasRef.current) return;
    const stateToRender = comparingOriginal ? DEFAULT_EDITOR_STATE : editState;
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 2, 3) : 2;
    const retinaMaxEdge = Math.round(Math.min(1800, Math.max(960, 560 * dpr)));
    const retinaMinWidth = stateToRender.frame === 'gallery-exif' ? Math.round(Math.min(1440, 420 * dpr)) : 0;
    renderAnalogFilmToCanvas(
      previewCanvasRef.current,
      loadedImg,
      stateToRender,
      dateStampStr,
      grainCanvasRef.current,
      retinaMaxEdge,
      photoExifInfo,
      retinaMinWidth
    );
  }, [loadedImg, editState, comparingOriginal, dateStampStr, photoExifInfo]);

  // Hochauflösenden Export auf einem Offscreen-Canvas rendern (mind. 2400px Breite bzw. volle native 4K-Auflösung)
  const renderHighResExport = useCallback(() => {
    if (!loadedImg) return null;
    const exportCanvas = document.createElement('canvas');
    const naturalMax = Math.max(loadedImg.naturalWidth || 0, loadedImg.naturalHeight || 0);
    const targetMaxEdge = Math.max(2400, Math.min(4096, naturalMax || 3840));
    const minExportWidth = editState.frame === 'gallery-exif' ? 2400 : 0;
    renderAnalogFilmToCanvas(
      exportCanvas,
      loadedImg,
      editState,
      dateStampStr,
      grainCanvasRef.current,
      targetMaxEdge,
      photoExifInfo,
      minExportWidth
    );
    return exportCanvas;
  }, [loadedImg, editState, dateStampStr, photoExifInfo]);

  // Tab-Dirty-Indikatoren (winziger gelber Punkt über dem Tab)
  const tabChanged = {
    looks: editState.look !== 'original',
    adjust:
      editState.exposure !== 0 ||
      editState.contrast !== 0 ||
      editState.warmth !== 0 ||
      editState.saturation !== 0 ||
      editState.shadows !== 0 ||
      editState.highlights !== 0,
    effects:
      editState.grain > 0 ||
      editState.lightLeak > 0 ||
      editState.vignette > 0 ||
      editState.dateStamp,
    frames: editState.frame !== 'none',
  };

  // Look auswählen oder bei erneutem Tippen Intensitäts-Slider ein-/ausblenden
  const handleLookClick = (lookId) => {
    triggerHaptic(10);
    if (lookId === 'original') {
      setEditState((prev) => ({ ...prev, look: 'original', lookIntensity: 100 }));
      setShowLookIntensity(false);
      return;
    }
    if (editState.look === lookId) {
      setShowLookIntensity((prev) => !prev);
    } else {
      setEditState((prev) => ({ ...prev, look: lookId }));
      setShowLookIntensity(false);
    }
  };

  // Share (Web Share API) oder direkter PNG-Download in voller Auflösung
  const handleShareOrDownload = async () => {
    if (isProcessing || !loadedImg) return;
    triggerHaptic(10);
    setIsProcessing(true);
    try {
      const exportCanvas = renderHighResExport();
      if (!exportCanvas) return;

      const blob = await new Promise((resolve) =>
        exportCanvas.toBlob(resolve, 'image/png')
      );
      if (!blob) return;

      const fileName = `Framed_${photo.id}_analog.png`;
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof File !== 'undefined'
      ) {
        const shareFile = new File([blob], fileName, { type: 'image/png' });
        if (!navigator.canShare || navigator.canShare({ files: [shareFile] })) {
          try {
            await navigator.share({
              files: [shareFile],
              title: 'Framed Analog Photo',
            });
            showToast('Shared');
            return;
          } catch (err) {
            if (err?.name === 'AbortError') return;
          }
        }
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('PNG downloaded');
    } finally {
      setIsProcessing(false);
    }
  };

  // Bearbeitetes Bild in App-Galerie & localStorage speichern (verlustfreies PNG bzw. JPEG 0.98 in voller Auflösung)
  const handleSave = () => {
    if (isProcessing || !loadedImg) return;
    setIsProcessing(true);
    try {
      const exportCanvas = renderHighResExport();
      if (!exportCanvas) return;

      const usePng = photo.isRaw || editState.frame === 'gallery-exif';
      const exportedUrl = usePng
        ? exportCanvas.toDataURL('image/png')
        : exportCanvas.toDataURL('image/jpeg', 0.98);
      onSave({
        ...photo,
        url: exportedUrl,
        originalUrl: photo.originalUrl || photo.url,
        editState: { ...editState },
        exifInfo: { ...photoExifInfo },
        dateStampStr,
        isEdited: Object.values(tabChanged).some(Boolean),
        resolution: `${exportCanvas.width}×${exportCanvas.height}`,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="absolute inset-0 z-[60] bg-black text-white flex flex-col select-none touch-none overflow-hidden animate-editor-in">
      {/* 1. Foto-Vorschau oben (zentriert auf Retina-HTML5-Canvas) */}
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

          {/* 1-Tap-Hotspot direkt auf dem weißen EXIF-Text im Gallery-EXIF-Rahmen */}
          {editState.frame === 'gallery-exif' && !comparingOriginal && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                triggerHaptic(10);
                setShowDevicePicker((prev) => !prev);
              }}
              className="absolute bottom-0 inset-x-0 h-[15%] min-h-[28px] cursor-pointer flex items-end justify-end p-1.5 group focus:outline-none"
              aria-label="Edit Device Model in EXIF"
              title="Tap to edit device model"
            >
              <span className="px-1.5 py-0.5 rounded-full bg-black/10 text-[9px] font-medium text-black/45 group-hover:bg-black/20 group-hover:text-black/75 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                Edit device
              </span>
            </button>
          )}
        </div>

        {/* 1-Tap Device Model Picker direkt über dem Editor */}
        {showDevicePicker && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-4 left-4 right-4 z-30 rounded-2xl bg-[#1C1C1E]/95 backdrop-blur-md border border-white/15 p-3 shadow-2xl space-y-2.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-wide text-[#E8C547]">
                EXIF Device Model
              </span>
              <button
                type="button"
                onClick={() => setShowDevicePicker(false)}
                className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:text-white"
                aria-label="Close device picker"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {DEVICE_MODEL_PRESETS.map((preset) => {
                const isSelected = deviceModel === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      onUpdateDeviceModel(preset);
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isSelected
                        ? 'bg-[#E8C547] text-black'
                        : 'bg-white/10 text-white/85 hover:bg-white/15'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={deviceModel}
              onChange={(e) => onUpdateDeviceModel(e.target.value)}
              placeholder="Custom device name..."
              maxLength={32}
              className="w-full px-3 py-1.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#E8C547] select-text touch-auto"
            />
          </div>
        )}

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
              className={`relative px-4 py-1.5 rounded-full text-[12px] font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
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
          <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar touch-pan-x py-1 w-full">
            {FRAME_OPTIONS.map((opt) => {
              const isSelected = editState.frame === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setEditState((prev) => ({ ...prev, frame: opt.id }))}
                  className={`flex flex-col items-center justify-center gap-1.5 py-2 px-2.5 min-w-[74px] flex-1 rounded-2xl border transition-all active:scale-95 shrink-0 ${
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
                    {opt.id === 'gallery-exif' && (
                      <div className="w-9 h-11 bg-white pt-[4px] px-[4px] pb-[9px] rounded-[2px] flex flex-col items-center justify-between">
                        <div className="w-full flex-1 bg-[#2C2C2E]" />
                        <div className="w-5 h-[1.5px] bg-black/35 rounded-full mt-1" />
                        <div className="w-6 h-[1px] bg-black/20 rounded-full mt-[1.5px]" />
                      </div>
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

// ================= SPARKLE "SCAN → LOCK → TRACK → GUIDE" ENGINE =================
const ANALYSIS_W = 64;
const ANALYSIS_H = 85;
const TEMPLATE_SIZE = 16;

// Zeichnet exakt den aktuell sichtbaren Sucher-Ausschnitt (inkl. object-cover, Zoom & Front-Spiegelung) auf das Offscreen-Canvas
function drawViewfinderToAnalysisCanvas(ctx, w, h, sourceEl, aspectRatio, zoomScale, isFront) {
  if (!ctx || !sourceEl) return false;
  const srcW = sourceEl.videoWidth || sourceEl.width || 0;
  const srcH = sourceEl.videoHeight || sourceEl.height || 0;
  if (srcW <= 0 || srcH <= 0) return false;

  const srcRatio = srcW / srcH;
  let cropW = srcW;
  let cropH = srcH;
  if (srcRatio > aspectRatio) {
    cropW = srcH * aspectRatio;
  } else {
    cropH = srcW / aspectRatio;
  }

  const safeZoom = Math.max(1, zoomScale || 1);
  cropW /= safeZoom;
  cropH /= safeZoom;
  const sx = (srcW - cropW) / 2;
  const sy = (srcH - cropH) / 2;

  ctx.save();
  ctx.clearRect(0, 0, w, h);
  if (isFront) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(sourceEl, sx, sy, cropW, cropH, 0, 0, w, h);
  ctx.restore();
  return true;
}

// Erzeugt ein einzelnes, stark komprimiertes JPEG-Standbild (max. 512px Breite, Qualität 0.6) exakt im aktuellen Sucher-Ausschnitt
function captureScanSnapshotJpeg(sourceEl, aspectRatio, zoomScale, isFront) {
  if (!sourceEl) return null;
  const srcW = sourceEl.videoWidth || sourceEl.width || 0;
  const srcH = sourceEl.videoHeight || sourceEl.height || 0;
  if (srcW <= 0 || srcH <= 0) return null;

  const targetW = Math.min(512, srcW);
  const targetH = Math.max(64, Math.round(targetW / Math.max(0.4, aspectRatio)));

  const snapCanvas = document.createElement('canvas');
  snapCanvas.width = targetW;
  snapCanvas.height = targetH;
  const snapCtx = snapCanvas.getContext('2d');
  if (!snapCtx) return null;

  const ok = drawViewfinderToAnalysisCanvas(
    snapCtx,
    targetW,
    targetH,
    sourceEl,
    aspectRatio,
    zoomScale,
    isFront
  );
  if (!ok) return null;

  return snapCanvas.toDataURL('image/jpeg', 0.6);
}

// Parst recommendedZoom aus der Vision-API (z. B. "2x", ".5x", 2) in einen numerischen Faktor
function parseRecommendedZoom(rawZoom, boxWidth, currentZoomVal) {
  if (typeof rawZoom === 'number' && Number.isFinite(rawZoom) && rawZoom > 0) {
    return rawZoom;
  }
  if (typeof rawZoom === 'string') {
    const cleaned = rawZoom.trim().toLowerCase().replace(/x$/, '');
    const parsed = parseFloat(cleaned);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return boxWidth < 0.48 && currentZoomVal < 2 ? 2 : currentZoomVal >= 1 ? currentZoomVal : 1;
}

// Validiert und begrenzt normalisierte Koordinaten (0.0 bis 1.0) aus /api/scan
function sanitizeVisionBox(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const rx = Number(raw.x);
  const ry = Number(raw.y);
  const rw = Number(raw.width);
  const rh = Number(raw.height);
  if (![rx, ry, rw, rh].every(Number.isFinite)) return null;

  const width = Math.min(0.94, Math.max(0.18, rw));
  const height = Math.min(0.94, Math.max(0.18, rh));
  const x = Math.min(0.98 - width, Math.max(0.02, rx));
  const y = Math.min(0.98 - height, Math.max(0.02, ry));
  return { x, y, width, height };
}

// Extrahiert ein 16×16px Graustufen-Template als Tracking-Anker um (cx, cy) auf dem 64×85px Buffer
function extractTemplate16x16(gray, w, h, cx, cy) {
  const half = TEMPLATE_SIZE >> 1;
  const clampedCx = Math.max(half, Math.min(w - half, Math.round(cx)));
  const clampedCy = Math.max(half, Math.min(h - half, Math.round(cy)));
  const data = new Float32Array(TEMPLATE_SIZE * TEMPLATE_SIZE);

  let sum = 0;
  let idx = 0;
  for (let ty = 0; ty < TEMPLATE_SIZE; ty++) {
    const py = clampedCy - half + ty;
    const rowOff = py * w + (clampedCx - half);
    for (let tx = 0; tx < TEMPLATE_SIZE; tx++) {
      const v = gray[rowOff + tx];
      data[idx++] = v;
      sum += v;
    }
  }
  const mean = sum / data.length;
  let varianceSum = 0;
  for (let i = 0; i < data.length; i++) {
    const d = data[i] - mean;
    varianceSum += d * d;
  }
  const std = Math.sqrt(varianceSum / data.length);

  return { data, mean, std, cx: clampedCx, cy: clampedCy };
}

// Einmaliger Scan (64×85px): sucht stärkste Motiv-Konzentration aus Kanten-Dichte, lokalem Kontrast & Farbsättigung (leicht bevorzugt nahe Drittelregel)
function analyzeSingleFrameComposition(ctx, w, h, currentZoomVal) {
  const { data } = ctx.getImageData(0, 0, w, h);
  const totalPixels = w * h;
  const gray = new Float32Array(totalPixels);
  const sat = new Float32Array(totalPixels);
  let lumSum = 0;

  for (let i = 0; i < totalPixels; i++) {
    const p = i * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    gray[i] = lum;
    lumSum += lum;

    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    sat[i] = maxC > 8 ? ((maxC - minC) / maxC) * 255 : 0;
  }

  const avgLum = lumSum / totalPixels;

  // 8×10 Raster für Motiv-Dichte (Kanten + Kontrast + Farbsättigung + sanfte Drittelregel-Gewichtung)
  const cols = 8;
  const rows = 10;
  const cellW = w / cols;
  const cellH = h / rows;
  const scores = new Float32Array(cols * rows);
  const thirdsPoints = [
    [1 / 3, 1 / 3],
    [2 / 3, 1 / 3],
    [1 / 3, 2 / 3],
    [2 / 3, 2 / 3],
  ];

  let maxScore = 0;

  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const x0 = Math.max(1, Math.floor(gx * cellW));
      const x1 = Math.min(w - 1, Math.floor((gx + 1) * cellW));
      const y0 = Math.max(1, Math.floor(gy * cellH));
      const y1 = Math.min(h - 1, Math.floor((gy + 1) * cellH));
      const count = Math.max(1, (x1 - x0) * (y1 - y0));

      let edgeSum = 0;
      let cellLumSum = 0;
      let satSum = 0;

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
          edgeSum += Math.min(255, Math.hypot(sx, sy) * 0.5);
          cellLumSum += gray[idx];
          satSum += sat[idx];
        }
      }

      const cellMeanLum = cellLumSum / count;
      let contrastSum = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          contrastSum += Math.abs(gray[y * w + x] - cellMeanLum);
        }
      }

      const edgeDensity = edgeSum / count;
      const localContrast = (contrastSum / count) * 2.1;
      const colorSat = satSum / count;

      // Leichte Bevorzugung nahe Drittelregel-Schnittpunkten
      const nx = (gx + 0.5) / cols;
      const ny = (gy + 0.5) / rows;
      let minThirdsDist = Infinity;
      for (let k = 0; k < thirdsPoints.length; k++) {
        const d = Math.hypot(nx - thirdsPoints[k][0], ny - thirdsPoints[k][1]);
        if (d < minThirdsDist) minThirdsDist = d;
      }
      const thirdsWeight = 0.78 + 0.34 * Math.exp(-(minThirdsDist * minThirdsDist) / 0.085);

      // Rand-Artefakte leicht abschwächen
      const edgeMarginWeight =
        gx === 0 || gx === cols - 1 || gy === 0 || gy === rows - 1 ? 0.8 : 1.0;

      const score =
        (edgeDensity * 0.5 + localContrast * 0.3 + colorSat * 0.2) *
        thirdsWeight *
        edgeMarginWeight;
      scores[gy * cols + gx] = score;
      if (score > maxScore) maxScore = score;
    }
  }

  // Stärkste Motiv-Cluster-Region & Ausdehnung bestimmen
  const threshold = maxScore * 0.54;
  let weightSum = 0;
  let wx = 0;
  let wy = 0;
  let minGx = cols;
  let maxGx = 0;
  let minGy = rows;
  let maxGy = 0;
  let activeCount = 0;

  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const sc = scores[gy * cols + gx];
      if (sc >= threshold && maxScore > 4) {
        const nx = (gx + 0.5) / cols;
        const ny = (gy + 0.5) / rows;
        wx += nx * sc;
        wy += ny * sc;
        weightSum += sc;
        activeCount++;
        if (gx < minGx) minGx = gx;
        if (gx > maxGx) maxGx = gx;
        if (gy < minGy) minGy = gy;
        if (gy > maxGy) maxGy = gy;
      }
    }
  }

  const cx = weightSum > 0 ? Math.min(0.8, Math.max(0.2, wx / weightSum)) : 0.5;
  const cy = weightSum > 0 ? Math.min(0.8, Math.max(0.2, wy / weightSum)) : 0.5;

  // Feste Rahmengröße im aktuellen Seitenverhältnis (w_norm === h_norm entspricht exakt dem Sucher-Verhältnis)
  const spreadX = activeCount > 0 ? (maxGx - minGx + 1) / cols : 0.5;
  const spreadY = activeCount > 0 ? (maxGy - minGy + 1) / rows : 0.5;
  const rawSize = Math.max(spreadX, spreadY) * 0.92 + 0.18;
  const boxSize = Math.min(0.72, Math.max(0.38, rawSize));

  const x = Math.min(1 - boxSize - 0.04, Math.max(0.04, cx - boxSize / 2));
  const y = Math.min(1 - boxSize - 0.04, Math.max(0.04, cy - boxSize / 2));

  // Empfohlener Zoom-Faktor (z. B. 2x wenn Motiv klein im Bild ist, sonst 1x bzw. aktueller Zoom)
  const recommendedZoom =
    boxSize < 0.48 && currentZoomVal < 2 ? 2 : currentZoomVal >= 1 ? currentZoomVal : 1;

  // 16×16px Tracking-Anker exakt in der Mitte des erkannten Motivs extrahieren
  const template = extractTemplate16x16(
    gray,
    w,
    h,
    (x + boxSize / 2) * w,
    (y + boxSize / 2) * h
  );

  return {
    box: { x, y, width: boxSize, height: boxSize },
    recommendedZoom,
    template,
    avgLum,
  };
}

// Schnelles SAD (Sum of Absolute Differences) Template Matching in der Umgebung der letzten Position
function matchTemplateSAD(gray, w, h, template, searchRadius = 12) {
  const half = TEMPLATE_SIZE >> 1;
  const tplData = template.data;
  const tplMean = template.mean;
  const n = tplData.length;

  const minCx = Math.max(half, Math.round(template.cx - searchRadius));
  const maxCx = Math.min(w - half, Math.round(template.cx + searchRadius));
  const minCy = Math.max(half, Math.round(template.cy - searchRadius));
  const maxCy = Math.min(h - half, Math.round(template.cy + searchRadius));

  const evalCandidate = (candCx, candCy, stride) => {
    let rawSad = 0;
    let patchSum = 0;
    let samples = 0;

    for (let ty = 0; ty < TEMPLATE_SIZE; ty += stride) {
      const rowOff = (candCy - half + ty) * w + (candCx - half);
      const tplOff = ty * TEMPLATE_SIZE;
      for (let tx = 0; tx < TEMPLATE_SIZE; tx += stride) {
        const pv = gray[rowOff + tx];
        const tv = tplData[tplOff + tx];
        rawSad += Math.abs(pv - tv);
        patchSum += pv;
        samples++;
      }
    }

    const avgRaw = rawSad / samples;
    const patchMean = patchSum / samples;

    // Leichte Helligkeits-Kompensation (Zero-Mean Anteil), damit Belichtungsschwankungen nicht irritieren
    let zmSad = 0;
    for (let ty = 0; ty < TEMPLATE_SIZE; ty += stride) {
      const rowOff = (candCy - half + ty) * w + (candCx - half);
      const tplOff = ty * TEMPLATE_SIZE;
      for (let tx = 0; tx < TEMPLATE_SIZE; tx += stride) {
        zmSad += Math.abs((gray[rowOff + tx] - patchMean) - (tplData[tplOff + tx] - tplMean));
      }
    }
    const avgZm = zmSad / samples;
    const dist = Math.hypot(candCx - template.cx, candCy - template.cy);

    return {
      score: avgRaw * 0.65 + avgZm * 0.35 + dist * 0.22,
      avgDiff: avgRaw * 0.65 + avgZm * 0.35,
    };
  };

  // Phase 1: Grobe Suche (Schrittweite 2px)
  let bestCx = template.cx;
  let bestCy = template.cy;
  let bestScore = Infinity;

  for (let cy = minCy; cy <= maxCy; cy += 2) {
    for (let cx = minCx; cx <= maxCx; cx += 2) {
      const { score } = evalCandidate(cx, cy, 2);
      if (score < bestScore) {
        bestScore = score;
        bestCx = cx;
        bestCy = cy;
      }
    }
  }

  // Phase 2: Feinsuche (±2px, exakte 16×16 SAD-Auswertung)
  const fMinCx = Math.max(half, bestCx - 2);
  const fMaxCx = Math.min(w - half, bestCx + 2);
  const fMinCy = Math.max(half, bestCy - 2);
  const fMaxCy = Math.min(h - half, bestCy + 2);

  let finalCx = bestCx;
  let finalCy = bestCy;
  let finalScore = Infinity;
  let finalDiff = Infinity;

  for (let cy = fMinCy; cy <= fMaxCy; cy++) {
    for (let cx = fMinCx; cx <= fMaxCx; cx++) {
      const { score, avgDiff } = evalCandidate(cx, cy, 1);
      if (score < finalScore) {
        finalScore = score;
        finalDiff = avgDiff;
        finalCx = cx;
        finalCy = cy;
      }
    }
  }

  const nearEdge =
    finalCx <= half + 1 ||
    finalCx >= w - half - 1 ||
    finalCy <= half + 1 ||
    finalCy >= h - half - 1;

  // Motiv gilt als verloren bei zu hoher SAD-Abweichung oder wenn es am Bildrand verschwindet
  const isLost = finalDiff > 42 || (nearEdge && finalDiff > 24);

  return { cx: finalCx, cy: finalCy, avgDiff: finalDiff, isLost };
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
  const [zoomValue, setZoomValue] = useState(1); // Standard: 1x (unterstützt .5x, 1x, 2x, 5x & dynamische Werte wie 2.2x)
  const [hwZoomCaps, setHwZoomCaps] = useState(null); // { min, max, step } aus track.getCapabilities()
  const [hwZoomFailed, setHwZoomFailed] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showHorizonLevel, setShowHorizonLevel] = useState(false);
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
  // KI-Kompositions-Scanner (Sparkle-Modus: Scan → Lock → Track → Guide)
  const [sparkleMode, setSparkleMode] = useState(false);
  const [sparklePhase, setSparklePhase] = useState('idle'); // 'idle' | 'scanning' | 'tracking' | 'lost'
  const [sparkleAutoCrop, setSparkleAutoCrop] = useState(true);
  const [sparkleLocked, setSparkleLocked] = useState(false);
  const [recommendedZoom, setRecommendedZoom] = useState(1);
  const [subjectLabel, setSubjectLabel] = useState('');
  const [exifMeta, setExifMeta] = useState({ shutter: '1/125', iso: 400 });

  // Automatisch erkanntes Handy-Modell (dauerhaft in localStorage gespeichert & 1-Tap editierbar)
  const [deviceModel, setDeviceModel] = useState(() => {
    try {
      const saved = localStorage.getItem(DEVICE_MODEL_STORAGE_KEY);
      if (saved && saved.trim().length > 0) return saved.trim();
    } catch {
      // Fallback auf Auto-Erkennung
    }
    return detectDefaultDeviceModel();
  });

  const updateDeviceModel = useCallback((nextModel) => {
    setDeviceModel(nextModel);
    try {
      localStorage.setItem(DEVICE_MODEL_STORAGE_KEY, nextModel);
    } catch {
      // Storage optional
    }
  }, []);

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
  const demoCanvasRef = useRef(null);
  const sparkleAnalysisCanvasRef = useRef(null);
  const targetBoxRef = useRef({
    x: 0.18,
    y: 0.18,
    width: 0.64,
    height: 0.64,
  });
  const currentBoxRef = useRef({
    x: 0.18,
    y: 0.18,
    width: 0.64,
    height: 0.64,
  });
  const frameRef = useRef(null);
  const guideLineRef = useRef(null);
  const frameDotRef = useRef(null);
  const lockedLabelRef = useRef(null);
  const templateRef = useRef(null);
  const lostFramesRef = useRef(0);
  const scanTimeoutRef = useRef(null);
  const scanAbortRef = useRef(null);
  const scanRequestIdRef = useRef(0);
  const aiTipHoldUntilRef = useRef(0);
  const autoZoomAppliedRef = useRef(false);
  const prevZoomScaleRef = useRef(1.15);
  const lastRenderedSizeRef = useRef({ w: 0, h: 0 });
  const sparkleLockedRef = useRef(false);
  const frameInteractionRef = useRef({
    mode: 'none', // 'none' | 'pending' | 'draw' | 'move' | 'resize-nw' | 'resize-ne' | 'resize-sw' | 'resize-se'
    pointerId: null,
    startClientX: 0,
    startClientY: 0,
    startNx: 0,
    startNy: 0,
    startBox: null,
    moved: false,
  });
  const sparkleStatusDebounceRef = useRef({
    pendingText: '',
    pendingLocked: false,
    since: 0,
    committedText: '',
  });
  const noiseCanvasRef = useRef(null);
  const viewfinderRef = useRef(null);
  const focusTimeoutRef = useRef(null);
  const shutterFlashTimeoutRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const cameraRequestIdRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const deviceTiltRef = useRef({ beta: null, gamma: null });
  const autoResetTimerRef = useRef(null);
  const poseFileInputRef = useRef(null);

  const currentAspect = ASPECT_RATIOS[aspectIndex];
  const activeZoomPresetIndex = getClosestZoomPresetIndex(zoomValue);
  const currentZoomLabel = formatZoomLabel(zoomValue);
  const currentPose = POSE_MODES[poseIndex];
  const currentShutter = SHUTTER_STEPS[shutterIndex];
  const currentIso = ISO_STEPS[isoIndex].value;
  const currentEv = EV_STEPS[evIndex].value;

  // Hybrid-Zoom-Berechnung: Hardware-Zoom bis zum Geräte-Maximum, darüber sauberer Digital-Zoom bis 5x+
  const hasHardwareZoom = !isDemoMode && !hwZoomFailed && hwZoomCaps !== null;
  const targetHwZoom = hasHardwareZoom
    ? Math.min(hwZoomCaps.max, Math.max(hwZoomCaps.min, zoomValue))
    : 1;
  const activeDigitalZoom = isDemoMode
    ? zoomValue <= 0.5
      ? 1.0
      : Math.min(4.2, 1.0 + (zoomValue - 0.5) * 0.38)
    : hasHardwareZoom
      ? Math.max(1, zoomValue / targetHwZoom)
      : Math.max(1, zoomValue);
  const effectiveZoomScale = isDemoMode ? activeDigitalZoom : targetHwZoom * activeDigitalZoom;

  // Sensor-Rausch-Textur einmalig für ISO 1600/3200 erzeugen
  useEffect(() => {
    const nc = createNoiseCanvas(128);
    noiseCanvasRef.current = nc;
    try {
      setNoiseDataUrl(nc.toDataURL('image/png'));
    } catch {
      // Fallback falls toDataURL nicht verfügbar ist
    }
  }, []);

  // iOS-Safari-Video-Attribute zwingend vor srcObject setzen
  const applyIosVideoAttributes = useCallback((video) => {
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', 'true');
    video.setAttribute('webkit-playsinline', 'true');
    video.setAttribute('muted', 'true');
  }, []);

  // iOS-Autoplay-Fallback direkt im Nutzer-Klick starten
  const handleActivateCamera = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    applyIosVideoAttributes(video);
    video
      .play()
      .then(() => setNeedsCameraActivation(false))
      .catch(() => setNeedsCameraActivation(true));
  }, [applyIosVideoAttributes]);

  // Fotos sicher im localStorage speichern (mit Quota-Fallback)
  const persistPhotosToStorage = useCallback((list) => {
    try {
      const trimmed = list.slice(0, 18);
      localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      try {
        const minimal = list.slice(0, 6);
        localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(minimal));
      } catch {
        // Speicherlimit erreicht — State bleibt im Arbeitsspeicher erhalten
      }
    }
  }, []);

  // Kamera-Stream starten & sauber aufräumen (4K Maximum für iOS Safari; Sparkle-Offscreen bleibt 64×85px)
  const startCamera = useCallback(async (mode) => {
    const requestId = ++cameraRequestIdRef.current;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera API unavailable');
      setNeedsCameraActivation(false);
      setHwZoomCaps(null);
      setHwZoomFailed(false);
      setIsDemoMode(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 3840 },
          height: { ideal: 2160 },
        },
        audio: false,
      });

      if (requestId !== cameraRequestIdRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      setCameraError(null);
      setIsDemoMode(false);

      // Nativen Hardware-Zoom über track.getCapabilities() auslesen
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
        try {
          const capabilities = videoTrack.getCapabilities();
          if (
            capabilities &&
            capabilities.zoom &&
            typeof capabilities.zoom.min === 'number' &&
            typeof capabilities.zoom.max === 'number' &&
            capabilities.zoom.max > capabilities.zoom.min
          ) {
            setHwZoomCaps({
              min: capabilities.zoom.min,
              max: capabilities.zoom.max,
              step:
                typeof capabilities.zoom.step === 'number' && capabilities.zoom.step > 0
                  ? capabilities.zoom.step
                  : 0.1,
            });
            setHwZoomFailed(false);
          } else {
            setHwZoomCaps(null);
            setHwZoomFailed(false);
          }
        } catch {
          setHwZoomCaps(null);
          setHwZoomFailed(false);
        }
      } else {
        setHwZoomCaps(null);
        setHwZoomFailed(false);
      }

      const video = videoRef.current;
      if (video) {
        applyIosVideoAttributes(video);
        video.srcObject = stream;
        try {
          await video.play();
          setNeedsCameraActivation(video.paused);
        } catch {
          setNeedsCameraActivation(true);
        }
      }
    } catch (err) {
      if (requestId !== cameraRequestIdRef.current) return;
      setCameraError(err?.message || 'Camera access denied');
      setNeedsCameraActivation(false);
      setHwZoomCaps(null);
      setHwZoomFailed(false);
      setIsDemoMode(true);
    }
  }, [applyIosVideoAttributes]);

  // Kamera-Lebenszyklus beim Wechsel von Modus oder Kamera
  useEffect(() => {
    if (!isDemoMode) {
      startCamera(facingMode);
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      setNeedsCameraActivation(false);
      setHwZoomCaps(null);
      setHwZoomFailed(false);
    }

    return () => {
      cameraRequestIdRef.current += 1;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [facingMode, isDemoMode, startCamera]);

  // Echten Hardware-Zoom auf den aktiven Video-Track anwenden (bis capabilities.zoom.max)
  useEffect(() => {
    if (isDemoMode || !hwZoomCaps || hwZoomFailed) return;
    const stream = streamRef.current;
    const track = stream?.getVideoTracks()?.[0];
    if (!track || typeof track.applyConstraints !== 'function') return;

    const clampedZoom = Math.min(hwZoomCaps.max, Math.max(hwZoomCaps.min, zoomValue));
    let cancelled = false;

    track
      .applyConstraints({ advanced: [{ zoom: clampedZoom }] })
      .catch(() => {
        if (!cancelled) {
          setHwZoomFailed(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [zoomValue, hwZoomCaps, hwZoomFailed, isDemoMode]);

  // iOS Safari playsinline-Attribute nach Mount sicherstellen
  useEffect(() => {
    if (!isDemoMode && videoRef.current) {
      applyIosVideoAttributes(videoRef.current);
    }
  }, [isDemoMode, facingMode, applyIosVideoAttributes]);

  // Prozedurales Demo-Canvas bei Szenen-, Kamera- oder Pan-Änderungen neu zeichnen
  useEffect(() => {
    if (!isDemoMode || !demoCanvasRef.current) return;
    const canvas = demoCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawDemoScene(ctx, canvas.width, canvas.height, demoScene, facingMode, demoPan.x, demoPan.y);
  }, [isDemoMode, demoScene, facingMode, demoPan]);

  // Geräte-Neigung (DeviceOrientationEvent) für Horizont-Wasserwaage & Sparkle-Level
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOrientation = (event) => {
      deviceTiltRef.current = { beta: event.beta, gamma: event.gamma };
      if (!proControlsOpen && !showHorizonLevel && !sparkleMode) return;
      if (typeof event.gamma === 'number' && !Number.isNaN(event.gamma)) {
        const nextAngle = Math.max(-45, Math.min(45, event.gamma));
        setHorizonAngle((prev) => (Math.abs(prev - nextAngle) >= 0.4 ? nextAngle : prev));
      }
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [proControlsOpen, showHorizonLevel, sparkleMode]);

  // Offscreen-Analyse-Canvas (64×85px) lazily anlegen
  const getAnalysisContext = useCallback(() => {
    if (!sparkleAnalysisCanvasRef.current) {
      const c = document.createElement('canvas');
      c.width = ANALYSIS_W;
      c.height = ANALYSIS_H;
      sparkleAnalysisCanvasRef.current = c;
    }
    return sparkleAnalysisCanvasRef.current.getContext('2d', { willReadFrequently: true });
  }, []);

  // Extrahiert ein 16×16px Graustufen-Template aus dem aktuellen Frame für den gegebenen Zielrahmen
  const anchorTemplateFromBox = useCallback(
    (box) => {
      const sourceEl =
        !isDemoMode && videoRef.current && videoRef.current.readyState >= 2
          ? videoRef.current
          : demoCanvasRef.current;
      const ctx = getAnalysisContext();
      if (!sourceEl || !ctx || !box) return false;

      const drawn = drawViewfinderToAnalysisCanvas(
        ctx,
        ANALYSIS_W,
        ANALYSIS_H,
        sourceEl,
        currentAspect.ratio,
        activeDigitalZoom,
        facingMode === 'user'
      );
      if (!drawn) return false;

      const { data } = ctx.getImageData(0, 0, ANALYSIS_W, ANALYSIS_H);
      const gray = new Float32Array(ANALYSIS_W * ANALYSIS_H);
      for (let i = 0; i < ANALYSIS_W * ANALYSIS_H; i++) {
        const p = i * 4;
        gray[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
      }

      templateRef.current = extractTemplate16x16(
        gray,
        ANALYSIS_W,
        ANALYSIS_H,
        (box.x + box.width / 2) * ANALYSIS_W,
        (box.y + box.height / 2) * ANALYSIS_H
      );
      lostFramesRef.current = 0;
      return true;
    },
    [activeDigitalZoom, currentAspect.ratio, facingMode, getAnalysisContext, isDemoMode]
  );

  // 1. EINMAL SCANNEN & EINRASTEN (Optional via Vision-KI /api/scan, mit lautlosem lokalem 64×85px Fallback → Lock + 16×16 Template)
  const runSparkleScan = useCallback(() => {
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }
    if (scanAbortRef.current) {
      scanAbortRef.current.abort();
      scanAbortRef.current = null;
    }

    const reqId = ++scanRequestIdRef.current;
    const scanStartedAt = performance.now();

    templateRef.current = null;
    lostFramesRef.current = 0;
    aiTipHoldUntilRef.current = 0;
    autoZoomAppliedRef.current = false;
    sparkleLockedRef.current = false;
    setSparkleLocked(false);
    setSubjectLabel('');
    setSparkleMode(true);
    setSparklePhase('scanning');
    setStatusMessage('Reading light & composition...');
    sparkleStatusDebounceRef.current = {
      pendingText: '',
      pendingLocked: false,
      since: 0,
      committedText: 'Reading light & composition...',
    };

    const getActiveSourceEl = () =>
      !isDemoMode && videoRef.current && videoRef.current.readyState >= 2
        ? videoRef.current
        : demoCanvasRef.current;

    const updateAutoExifFromCurrentFrame = () => {
      if (!isAutoPro) return;
      const sourceEl = getActiveSourceEl();
      const ctx = getAnalysisContext();
      if (
        !sourceEl ||
        !ctx ||
        !drawViewfinderToAnalysisCanvas(
          ctx,
          ANALYSIS_W,
          ANALYSIS_H,
          sourceEl,
          currentAspect.ratio,
          activeDigitalZoom,
          facingMode === 'user'
        )
      ) {
        return;
      }
      const { data } = ctx.getImageData(0, 0, ANALYSIS_W, ANALYSIS_H);
      let lumSum = 0;
      const total = ANALYSIS_W * ANALYSIS_H;
      for (let i = 0; i < total; i++) {
        const p = i * 4;
        lumSum += 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
      }
      const avgLum = lumSum / total;
      const shutter =
        avgLum > 165 ? '1/1000' : avgLum > 130 ? '1/500' : avgLum > 95 ? '1/250' : avgLum > 65 ? '1/125' : '1/60';
      const iso = avgLum > 150 ? 100 : avgLum > 110 ? 200 : avgLum > 75 ? 400 : 800;
      setExifMeta({ shutter, iso });
    };

    // Lokaler Fallback (64×85px Heuristik) — zeigt echten API-Grund kurz an und rendert KEIN Fake-Label
    const runLocalFallback = (fallbackReason = '') => {
      if (reqId !== scanRequestIdRef.current) return;

      const executeLocal = () => {
        if (reqId !== scanRequestIdRef.current) return;
        scanTimeoutRef.current = null;

        const sourceEl = getActiveSourceEl();
        const ctx = getAnalysisContext();

        // Im lokalen Fallback kein generisches Fake-Label einblenden
        setSubjectLabel('');

        if (fallbackReason) {
          setStatusMessage(fallbackReason);
          sparkleStatusDebounceRef.current = {
            pendingText: fallbackReason,
            pendingLocked: false,
            since: performance.now(),
            committedText: fallbackReason,
          };
          aiTipHoldUntilRef.current = performance.now() + 2600;
        }

        if (
          sourceEl &&
          ctx &&
          drawViewfinderToAnalysisCanvas(
            ctx,
            ANALYSIS_W,
            ANALYSIS_H,
            sourceEl,
            currentAspect.ratio,
            activeDigitalZoom,
            facingMode === 'user'
          )
        ) {
          const result = analyzeSingleFrameComposition(ctx, ANALYSIS_W, ANALYSIS_H, zoomValue);
          targetBoxRef.current = { ...result.box };
          const pad = 0.04;
          currentBoxRef.current = {
            x: Math.max(0.02, result.box.x - pad),
            y: Math.max(0.02, result.box.y - pad),
            width: Math.min(0.96, result.box.width + pad * 2),
            height: Math.min(0.96, result.box.height + pad * 2),
          };
          templateRef.current = result.template;
          const fallbackRecZoom = Number(
            Math.min(5.0, Math.max(0.5, result.box.width < 0.56 ? 0.88 / result.box.width : zoomValue)).toFixed(1)
          );
          setRecommendedZoom(fallbackRecZoom);

          if (isAutoPro) {
            const avgLum = result.avgLum;
            const shutter =
              avgLum > 165 ? '1/1000' : avgLum > 130 ? '1/500' : avgLum > 95 ? '1/250' : avgLum > 65 ? '1/125' : '1/60';
            const iso = avgLum > 150 ? 100 : avgLum > 110 ? 200 : avgLum > 75 ? 400 : 800;
            setExifMeta({ shutter, iso });
          }

          triggerHaptic(10);
          setSparklePhase('tracking');
        } else {
          const fallbackBox = { x: 0.18, y: 0.18, width: 0.64, height: 0.64 };
          targetBoxRef.current = { ...fallbackBox };
          currentBoxRef.current = { ...fallbackBox };
          setRecommendedZoom(zoomValue >= 1 ? zoomValue : 1);
          setSparklePhase('tracking');
        }
      };

      // Mindestens 500ms Scan-Animation vollenden, falls /api/scan sofort abgelehnt/404 wurde
      const remaining = Math.max(0, 500 - (performance.now() - scanStartedAt));
      if (remaining > 20) {
        scanTimeoutRef.current = setTimeout(executeLocal, remaining);
      } else {
        executeLocal();
      }
    };

    // Einzelnes stark komprimiertes JPEG (max. 512px Breite, Qualität 0.6) aufnehmen
    const snapshot = captureScanSnapshotJpeg(
      getActiveSourceEl(),
      currentAspect.ratio,
      activeDigitalZoom,
      facingMode === 'user'
    );

    if (!snapshot) {
      runLocalFallback('Lokaler Fallback – kein Videobild verfügbar');
      return;
    }

    const controller = new AbortController();
    scanAbortRef.current = controller;
    const fetchTimeout = setTimeout(() => controller.abort(), 5000);

    fetch('/api/scan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image: snapshot,
        aspectRatio: currentAspect.label,
      }),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) {
          let errReason = `API-Fallback – Fehler ${res.status}`;
          if (res.status === 503) {
            errReason = 'API-Fallback – prüfe GEMINI_API_KEY';
          } else if (res.status === 404) {
            errReason = 'API-Fallback – /api/scan nicht gefunden';
          } else if (res.status === 502) {
            errReason = 'API-Fallback – Gemini Vision Fehler (502)';
          }
          const err = new Error(errReason);
          err.userReason = errReason;
          throw err;
        }
        return res.json();
      })
      .then((payload) => {
        clearTimeout(fetchTimeout);
        if (reqId !== scanRequestIdRef.current) return;
        scanAbortRef.current = null;

        const aiBox = sanitizeVisionBox(payload);
        if (!aiBox) {
          runLocalFallback('API-Fallback – ungültige Koordinaten');
          return;
        }

        const aiZoom = Number(
          Math.min(5.0, Math.max(0.5, parseRecommendedZoom(payload.recommendedZoom, aiBox.width, zoomValue))).toFixed(1)
        );
        const aiLabel =
          typeof payload.subjectLabel === 'string' && payload.subjectLabel.trim().length > 0
            ? payload.subjectLabel.trim().toLowerCase()
            : '';
        const aiTip =
          typeof payload.tip === 'string' && payload.tip.trim().length > 0
            ? payload.tip.trim()
            : null;

        // Exakte Vision-Box & konkretes subjectLabel direkt an das Live-Tracking übergeben
        targetBoxRef.current = { ...aiBox };
        const pad = 0.04;
        currentBoxRef.current = {
          x: Math.max(0.02, aiBox.x - pad),
          y: Math.max(0.02, aiBox.y - pad),
          width: Math.min(0.96, aiBox.width + pad * 2),
          height: Math.min(0.96, aiBox.height + pad * 2),
        };
        setRecommendedZoom(aiZoom);
        setSubjectLabel(aiLabel);
        anchorTemplateFromBox(aiBox);
        updateAutoExifFromCurrentFrame();

        if (aiTip) {
          setStatusMessage(aiTip);
          sparkleStatusDebounceRef.current = {
            pendingText: aiTip,
            pendingLocked: false,
            since: performance.now(),
            committedText: aiTip,
          };
          // Kurzen KI-Tipp kurz anzeigen, bevor kombinierte Richtungsanweisungen übernehmen
          aiTipHoldUntilRef.current = performance.now() + 1800;
        }

        triggerHaptic(10);
        setSparklePhase('tracking');
      })
      .catch((err) => {
        clearTimeout(fetchTimeout);
        if (reqId !== scanRequestIdRef.current) return;
        scanAbortRef.current = null;
        const reason =
          err?.userReason ||
          (err?.name === 'AbortError'
            ? 'API-Fallback – Zeitüberschreitung'
            : 'API-Fallback – /api/scan nicht erreichbar');
        runLocalFallback(reason);
      });
  }, [
    activeDigitalZoom,
    anchorTemplateFromBox,
    currentAspect.label,
    currentAspect.ratio,
    demoScene,
    facingMode,
    getAnalysisContext,
    isAutoPro,
    isDemoMode,
    zoomValue,
  ]);

  // 2. ECHTES LIVE-TRACKING (60ms SAD-Template-Matching) & 3. KOMBINIERTE RICHTUNGEN + GRÜNER LOCK-IN (< 12%)
  useEffect(() => {
    if (!sparkleMode || sparklePhase !== 'tracking') {
      if (sparklePhase !== 'tracking') {
        sparkleLockedRef.current = false;
        setSparkleLocked(false);
      }
      return;
    }

    const STATUS_DEBOUNCE_MS = 220;

    const trackStep = () => {
      // Während der Nutzer den Rahmen manuell zieht/verschiebt/skaliert, Tracking pausieren
      const interMode = frameInteractionRef.current.mode;
      if (interMode !== 'none' && interMode !== 'pending') return;

      const sourceEl =
        !isDemoMode && videoRef.current && videoRef.current.readyState >= 2
          ? videoRef.current
          : demoCanvasRef.current;
      const ctx = getAnalysisContext();
      if (!sourceEl || !ctx) return;

      try {
        const drawn = drawViewfinderToAnalysisCanvas(
          ctx,
          ANALYSIS_W,
          ANALYSIS_H,
          sourceEl,
          currentAspect.ratio,
          activeDigitalZoom,
          facingMode === 'user'
        );
        if (!drawn) return;

        const { data } = ctx.getImageData(0, 0, ANALYSIS_W, ANALYSIS_H);
        const gray = new Float32Array(ANALYSIS_W * ANALYSIS_H);
        for (let i = 0; i < ANALYSIS_W * ANALYSIS_H; i++) {
          const p = i * 4;
          gray[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
        }

        // Falls noch kein Template gespeichert war (z. B. nach Init), jetzt direkt an aktueller Box verankern
        if (!templateRef.current) {
          const b = targetBoxRef.current;
          templateRef.current = extractTemplate16x16(
            gray,
            ANALYSIS_W,
            ANALYSIS_H,
            (b.x + b.width / 2) * ANALYSIS_W,
            (b.y + b.height / 2) * ANALYSIS_H
          );
          lostFramesRef.current = 0;
          return;
        }

        // SAD Template Matching in der Umgebung der letzten Position
        const match = matchTemplateSAD(gray, ANALYSIS_W, ANALYSIS_H, templateRef.current, 12);

        if (match.isLost) {
          lostFramesRef.current += 1;
          if (lostFramesRef.current >= 6) {
            sparkleLockedRef.current = false;
            setSparkleLocked(false);
            setSparklePhase('lost');
            setStatusMessage('Subject lost – tap ✨ to rescan');
            return;
          }
        } else {
          lostFramesRef.current = 0;
          const prevBox = targetBoxRef.current;
          const newCxNorm = match.cx / ANALYSIS_W;
          const newCyNorm = match.cy / ANALYSIS_H;

          // Such-Anker sanft mitführen (Template-Pixel bleiben stabil gegen Drift)
          templateRef.current.cx = match.cx;
          templateRef.current.cy = match.cy;

          const nextX = Math.min(1 - prevBox.width - 0.02, Math.max(0.02, newCxNorm - prevBox.width / 2));
          const nextY = Math.min(1 - prevBox.height - 0.02, Math.max(0.02, newCyNorm - prevBox.height / 2));

          // Winzige Sub-Pixel-Schwankungen (< 1.2%) glätten
          if (Math.abs(nextX - prevBox.x) >= 0.012 || Math.abs(nextY - prevBox.y) >= 0.012) {
            prevBox.x = nextX;
            prevBox.y = nextY;
          }
        }

        // Vektor zwischen Suchermitte (0.5, 0.5) und getrackter Rahmenmitte
        const box = targetBoxRef.current;
        const frameCx = box.x + box.width / 2;
        const frameCy = box.y + box.height / 2;
        const dx = frameCx - 0.5;
        const dy = frameCy - 0.5;
        const dist = Math.hypot(dx, dy);

        let instruction = 'Framing your shot...';
        let isLocked = false;

        // Sobald der getrackte Rahmen nah genug an der Suchermitte liegt (Toleranz < 12%) → Grüner Lock-In
        if (dist < 0.12) {
          instruction = 'Framing your shot...';
          isLocked = true;
        } else {
          // Präzise kombinierte Richtungen (z. B. "Move your phone right & down", "Move your phone left & up")
          const axisThreshold = 0.055;
          const dirs = [];
          if (Math.abs(dx) >= axisThreshold) {
            dirs.push(dx > 0 ? 'right' : 'left');
          }
          if (Math.abs(dy) >= axisThreshold) {
            dirs.push(dy < 0 ? 'up' : 'down');
          }
          if (dirs.length === 0) {
            if (Math.abs(dx) >= Math.abs(dy)) {
              dirs.push(dx > 0 ? 'right' : 'left');
            } else {
              dirs.push(dy < 0 ? 'up' : 'down');
            }
          }
          instruction = `Move your phone ${dirs.join(' & ')}`;
        }

        // Entprelltes Status- & Lock-Update (kein Flackern)
        const now = performance.now();
        const db = sparkleStatusDebounceRef.current;
        if (instruction !== db.pendingText || isLocked !== db.pendingLocked) {
          db.pendingText = instruction;
          db.pendingLocked = isLocked;
          db.since = now;
        } else if (now - db.since >= STATUS_DEBOUNCE_MS) {
          const holdingAiTip = now < aiTipHoldUntilRef.current && !isLocked;
          if (!holdingAiTip && db.committedText !== instruction) {
            db.committedText = instruction;
            setStatusMessage(instruction);
          }
          if (sparkleLockedRef.current !== isLocked) {
            sparkleLockedRef.current = isLocked;
            setSparkleLocked(isLocked);
            if (isLocked) {
              aiTipHoldUntilRef.current = 0;
              triggerHaptic(10);
              // Automatischer dynamischer Zoom auf recommendedZoom (z. B. 2.2x) beim Einrasten
              if (!autoZoomAppliedRef.current && Math.abs(recommendedZoom - zoomValue) >= 0.1) {
                autoZoomAppliedRef.current = true;
                setZoomValue(Number(Math.min(5.0, Math.max(0.5, recommendedZoom)).toFixed(1)));
              }
            }
          }
        }
      } catch {
        // Fallback bei nicht-lesbarem Frame
      }
    };

    trackStep();
    const timer = setInterval(trackStep, 60);
    return () => clearInterval(timer);
  }, [
    sparkleMode,
    sparklePhase,
    isDemoMode,
    currentAspect.ratio,
    activeDigitalZoom,
    zoomValue,
    facingMode,
    recommendedZoom,
    getAnalysisContext,
  ]);

  // Wenn der Nutzer oder der Auto-Zoom während des Trackings zoomt, Rahmen proportional mitführen & Template neu verankern
  useEffect(() => {
    const prevZoom = prevZoomScaleRef.current;
    prevZoomScaleRef.current = effectiveZoomScale;
    if (!sparkleMode || sparklePhase !== 'tracking' || prevZoom <= 0) return;

    const ratio = effectiveZoomScale / prevZoom;
    if (Math.abs(ratio - 1) < 0.02) return;

    const b = targetBoxRef.current;
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;
    const newW = Math.min(0.94, Math.max(0.18, b.width * ratio));
    const newH = Math.min(0.94, Math.max(0.18, b.height * ratio));
    const newCx = Math.min(0.98 - newW / 2, Math.max(0.02 + newW / 2, 0.5 + (cx - 0.5) * ratio));
    const newCy = Math.min(0.98 - newH / 2, Math.max(0.02 + newH / 2, 0.5 + (cy - 0.5) * ratio));

    const updatedBox = {
      x: newCx - newW / 2,
      y: newCy - newH / 2,
      width: newW,
      height: newH,
    };
    targetBoxRef.current = updatedBox;
    // Template kurz nach Zoom-Wechsel neu verankern
    const refreshId = setTimeout(() => {
      anchorTemplateFromBox(targetBoxRef.current);
    }, 140);
    return () => clearTimeout(refreshId);
  }, [effectiveZoomScale, sparkleMode, sparklePhase, anchorTemplateFromBox]);

  // 60/120-FPS GPU-LERP-Animation: ausschließlich transform: translate3d für Bewegung, KEIN setState im Loop
  useEffect(() => {
    if (!sparkleMode) return;

    let active = true;
    let rafId = null;
    lastRenderedSizeRef.current = { w: 0, h: 0 };

    const applyBoxToDom = () => {
      const container = viewfinderRef.current;
      if (!container) return;

      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw <= 0 || ch <= 0) return;

      const current = currentBoxRef.current;
      const px = current.x * cw;
      const py = current.y * ch;
      const pw = current.width * cw;
      const ph = current.height * ch;
      const fcx = (current.x + current.width / 2) * 100;
      const fcy = (current.y + current.height / 2) * 100;

      if (frameRef.current) {
        frameRef.current.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
        // Breite/Höhe nur aktualisieren, wenn sie sich merklich geändert haben (während Tracking 0 Reflows)
        if (
          Math.abs(pw - lastRenderedSizeRef.current.w) > 0.5 ||
          Math.abs(ph - lastRenderedSizeRef.current.h) > 0.5
        ) {
          frameRef.current.style.width = `${pw.toFixed(1)}px`;
          frameRef.current.style.height = `${ph.toFixed(1)}px`;
          lastRenderedSizeRef.current = { w: pw, h: ph };
        }
      }

      if (guideLineRef.current) {
        guideLineRef.current.setAttribute('x2', `${fcx.toFixed(2)}%`);
        guideLineRef.current.setAttribute('y2', `${fcy.toFixed(2)}%`);
      }

      if (frameDotRef.current) {
        frameDotRef.current.setAttribute('cx', `${fcx.toFixed(2)}%`);
        frameDotRef.current.setAttribute('cy', `${fcy.toFixed(2)}%`);
      }

      if (lockedLabelRef.current) {
        const lx = (current.x + current.width / 2) * cw;
        const ly = (current.y + current.height / 2) * ch;
        lockedLabelRef.current.style.transform = `translate3d(${lx.toFixed(2)}px, ${ly.toFixed(2)}px, 0) translate(-50%, -50%)`;
      }
    };

    applyBoxToDom();

    const animateFrame = () => {
      if (!active) return;

      const target = targetBoxRef.current;
      const current = currentBoxRef.current;
      const isManipulating =
        frameInteractionRef.current.mode !== 'none' &&
        frameInteractionRef.current.mode !== 'pending';
      const lerp = isManipulating ? 0.45 : 0.11;

      const dx = target.x - current.x;
      const dy = target.y - current.y;
      const dw = target.width - current.width;
      const dh = target.height - current.height;

      if (
        Math.abs(dx) > 0.0003 ||
        Math.abs(dy) > 0.0003 ||
        Math.abs(dw) > 0.0003 ||
        Math.abs(dh) > 0.0003
      ) {
        current.x += dx * lerp;
        current.y += dy * lerp;
        current.width += dw * lerp;
        current.height += dh * lerp;
        applyBoxToDom();
      }

      rafId = requestAnimationFrame(animateFrame);
    };

    rafId = requestAnimationFrame(animateFrame);
    return () => {
      active = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [sparkleMode, sparklePhase]);

  // Manuelle EXIF-Werte synchronisieren, sobald Pro Controls geändert werden
  useEffect(() => {
    if (!isAutoPro) {
      setExifMeta({ shutter: currentShutter.label, iso: currentIso });
    }
  }, [isAutoPro, currentShutter, currentIso]);

  // Pose-Status-Anzeige ohne Offscreen-Canvas-Analyse (0% CPU-Last außerhalb des Sparkle-Modus)
  useEffect(() => {
    if (!activePose || sparkleMode) {
      setPoseMatched(false);
      return;
    }
    setStatusMessage('Match the pose');
  }, [activePose, sparkleMode]);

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
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      if (focusTimeoutRef.current) clearTimeout(focusTimeoutRef.current);
      if (shutterFlashTimeoutRef.current) clearTimeout(shutterFlashTimeoutRef.current);
      if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
      if (scanAbortRef.current) scanAbortRef.current.abort();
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
        setActiveProParam('ev');
        setEvIndex(nextIndex);
        setExposure(EV_STEPS[nextIndex].value);
        setStatusMessage(`Exposure EV ${EV_STEPS[nextIndex].label}`);
      }
    },
    [activeProParam]
  );

  // Foto aufnehmen auf verstecktem Canvas in voller nativer 4K-Stream-Auflösung (inkl. präzisem Digital-Zoom-Crop)
  const capturePhoto = useCallback(() => {
    triggerHaptic(10);
    setShutterFlash(true);
    if (shutterFlashTimeoutRef.current) clearTimeout(shutterFlashTimeoutRef.current);
    shutterFlashTimeoutRef.current = setTimeout(() => setShutterFlash(false), 160);

    const canvas = canvasRef.current;
    if (!canvas) return;

    const hasLiveVideo =
      !isDemoMode &&
      videoRef.current &&
      videoRef.current.readyState >= 2 &&
      videoRef.current.videoWidth > 0 &&
      videoRef.current.videoHeight > 0;
    const sourceEl = hasLiveVideo ? videoRef.current : demoCanvasRef.current;

    const srcW = hasLiveVideo ? videoRef.current.videoWidth : sourceEl?.width || 900;
    const srcH = hasLiveVideo ? videoRef.current.videoHeight : sourceEl?.height || 1200;

    // Basis-Ausschnitt im gewählten Seitenverhältnis aus der vollen nativen videoWidth × videoHeight berechnen
    const srcRatio = srcW / srcH;
    let baseCropW = srcW;
    let baseCropH = srcH;
    if (srcRatio > currentAspect.ratio) {
      baseCropW = srcH * currentAspect.ratio;
    } else {
      baseCropH = srcW / currentAspect.ratio;
    }

    const useAiCrop = sparkleMode && sparkleAutoCrop;
    const activeSparkleBox = currentBoxRef.current;

    // Volle native 4K-Auflösung des Streams beim Auslösen beibehalten (nicht auf Bildschirmgröße herunterskalieren)
    const baseWidth = hasLiveVideo
      ? Math.max(1, Math.round(baseCropW))
      : Math.max(Math.round(baseCropW), isRaw ? 1920 : 1080);
    const baseHeight = hasLiveVideo
      ? Math.max(1, Math.round(baseCropH))
      : Math.round(baseWidth / currentAspect.ratio);

    const targetWidth = useAiCrop
      ? Math.max(1, Math.round(baseWidth * activeSparkleBox.width))
      : baseWidth;
    const targetHeight = useAiCrop
      ? Math.max(1, Math.round(baseHeight * activeSparkleBox.height))
      : baseHeight;
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.filter = getFilterString();

    if (sourceEl) {
      // Exakter Source-Crop für den aktiven Digital-Zoom (Hardware-Zoom ist bereits im Video-Stream enthalten)
      const zoomFactor = Math.max(1, activeDigitalZoom);
      let cropW = baseCropW / zoomFactor;
      let cropH = baseCropH / zoomFactor;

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

    // Verlustfreies PNG im RAW-Modus bzw. hochqualitatives JPEG (0.96)
    const dataUrl = isRaw ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.96);
    const activeShutterLabel = isAutoPro ? exifMeta.shutter : currentShutter.label;
    const evTag = !isAutoPro && currentEv !== 0 ? ` · EV ${EV_STEPS[evIndex].label}` : '';
    const focalMm = computeFocalLengthMm(zoomValue);
    const newPhoto = {
      id: Date.now(),
      url: dataUrl,
      originalUrl: dataUrl,
      editState: { ...DEFAULT_EDITOR_STATE, frame: 'gallery-exif' },
      dateStampStr: formatAnalogDate(new Date()),
      aspect: currentAspect.label,
      zoom: currentZoomLabel,
      isRaw,
      resolution: `${targetWidth}×${targetHeight}`,
      isAiCropped: useAiCrop,
      exif: `${activeShutterLabel} · ISO ${effectiveIso}${evTag}`,
      exifInfo: {
        focalMm,
        aperture: 'f/1.8',
        shutter: activeShutterLabel,
        iso: effectiveIso,
        deviceModel,
      },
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
    activeDigitalZoom,
    currentAspect,
    currentEv,
    currentIso,
    currentShutter,
    currentZoomLabel,
    deviceModel,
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
    zoomValue,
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

    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    countdownIntervalRef.current = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        setCountdown(remaining);
        setStatusMessage(`Timer active — ${remaining}s`);
      } else {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
        setCountdown(null);
        capturePhoto();
      }
    }, 1000);
  };

  // KI-Kompositions-Scanner (Sparkle-Modus) ein- oder ausschalten
  const toggleSparkleMode = () => {
    setOpenMenu(null);
    if (sparkleMode) {
      scanRequestIdRef.current += 1;
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
        scanTimeoutRef.current = null;
      }
      if (scanAbortRef.current) {
        scanAbortRef.current.abort();
        scanAbortRef.current = null;
      }
      templateRef.current = null;
      lostFramesRef.current = 0;
      aiTipHoldUntilRef.current = 0;
      sparkleLockedRef.current = false;
      setSparkleLocked(false);
      setSparklePhase('idle');
      setSparkleMode(false);
      setStatusMessage('Point your camera and tap the ✨ button');
    } else {
      runSparkleScan();
    }
  };

  // 4. "DEIN RAHMEN": Rahmen im Sucher selbst aufziehen, per Drag an der Mitte verschieben oder an den Ecken skalieren
  const startFrameManipulation = (e, mode) => {
    e.stopPropagation();
    const rect = viewfinderRef.current?.getBoundingClientRect();
    if (!rect) return;
    scanRequestIdRef.current += 1;
    aiTipHoldUntilRef.current = 0;
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }
    if (scanAbortRef.current) {
      scanAbortRef.current.abort();
      scanAbortRef.current = null;
    }

    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    frameInteractionRef.current = {
      mode,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startNx: nx,
      startNy: ny,
      startBox: { ...currentBoxRef.current },
      moved: true,
    };
    sparkleLockedRef.current = false;
    setSparkleLocked(false);
    setStatusMessage(mode === 'move' ? 'Move frame to subject' : 'Resize frame');
    try {
      viewfinderRef.current?.setPointerCapture(e.pointerId);
    } catch {
      // Pointer capture optional
    }
  };

  // Pointer-Down auf dem Sucher (Tap-to-Focus ODER eigenen Rahmen aufziehen)
  const handlePointerDown = (e) => {
    if (openMenu) {
      setOpenMenu(null);
      return;
    }
    const rect = viewfinderRef.current?.getBoundingClientRect();
    if (!rect) return;

    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    frameInteractionRef.current = {
      mode: 'pending',
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startNx: nx,
      startNy: ny,
      startBox: { ...currentBoxRef.current },
      moved: false,
    };
    isDraggingRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: demoPan.x, panY: demoPan.y };
  };

  const handlePointerMove = (e) => {
    const rect = viewfinderRef.current?.getBoundingClientRect();
    if (!rect) return;

    const inter = frameInteractionRef.current;
    const nx = Math.max(0.02, Math.min(0.98, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0.02, Math.min(0.98, (e.clientY - rect.top) / rect.height));

    // Vom "pending"-Zustand ab 14px Bewegung in "Dein Rahmen" (Aufziehen) wechseln
    if (inter.mode === 'pending') {
      const distPx = Math.hypot(e.clientX - inter.startClientX, e.clientY - inter.startClientY);
      if (distPx >= 14) {
        scanRequestIdRef.current += 1;
        aiTipHoldUntilRef.current = 0;
        if (scanTimeoutRef.current) {
          clearTimeout(scanTimeoutRef.current);
          scanTimeoutRef.current = null;
        }
        if (scanAbortRef.current) {
          scanAbortRef.current.abort();
          scanAbortRef.current = null;
        }
        inter.mode = 'draw';
        inter.moved = true;
        sparkleLockedRef.current = false;
        setSparkleLocked(false);
        if (!sparkleMode) setSparkleMode(true);
        if (sparklePhase !== 'tracking') setSparklePhase('tracking');
        setStatusMessage('Drag to frame your subject');
        try {
          viewfinderRef.current?.setPointerCapture(e.pointerId);
        } catch {
          // Pointer capture optional
        }
      }
    }

    if (inter.mode === 'draw') {
      const x1 = Math.min(inter.startNx, nx);
      const y1 = Math.min(inter.startNy, ny);
      const x2 = Math.max(inter.startNx, nx);
      const y2 = Math.max(inter.startNy, ny);
      const w = Math.max(0.14, x2 - x1);
      const h = Math.max(0.14, y2 - y1);
      const nextBox = {
        x: Math.min(0.98 - w, Math.max(0.02, x1)),
        y: Math.min(0.98 - h, Math.max(0.02, y1)),
        width: w,
        height: h,
      };
      targetBoxRef.current = nextBox;
      currentBoxRef.current = { ...nextBox };
      return;
    }

    if (inter.mode === 'move' && inter.startBox) {
      const dnx = nx - inter.startNx;
      const dny = ny - inter.startNy;
      const b = inter.startBox;
      const nextBox = {
        x: Math.min(0.98 - b.width, Math.max(0.02, b.x + dnx)),
        y: Math.min(0.98 - b.height, Math.max(0.02, b.y + dny)),
        width: b.width,
        height: b.height,
      };
      targetBoxRef.current = nextBox;
      currentBoxRef.current = { ...nextBox };
      return;
    }

    if (inter.mode.startsWith('resize-') && inter.startBox) {
      const b = inter.startBox;
      const minSize = 0.2;
      let left = b.x;
      let top = b.y;
      let right = b.x + b.width;
      let bottom = b.y + b.height;

      if (inter.mode === 'resize-nw') {
        left = Math.min(right - minSize, Math.max(0.02, nx));
        top = Math.min(bottom - minSize, Math.max(0.02, ny));
      } else if (inter.mode === 'resize-ne') {
        right = Math.max(left + minSize, Math.min(0.98, nx));
        top = Math.min(bottom - minSize, Math.max(0.02, ny));
      } else if (inter.mode === 'resize-sw') {
        left = Math.min(right - minSize, Math.max(0.02, nx));
        bottom = Math.max(top + minSize, Math.min(0.98, ny));
      } else if (inter.mode === 'resize-se') {
        right = Math.max(left + minSize, Math.min(0.98, nx));
        bottom = Math.max(top + minSize, Math.min(0.98, ny));
      }

      const nextBox = {
        x: left,
        y: top,
        width: right - left,
        height: bottom - top,
      };
      targetBoxRef.current = nextBox;
      currentBoxRef.current = { ...nextBox };
      return;
    }

    // Im Demo-Modus: sanftes Maus-Parallax (ermöglicht direktes Testen des Live-Trackings am Desktop!)
    if (isDemoMode && e.pointerType === 'mouse' && inter.mode === 'none') {
      const mx = ((e.clientX - rect.left) / rect.width - 0.5) * 1.1;
      const my = ((e.clientY - rect.top) / rect.height - 0.5) * 1.1;
      setDemoPan({ x: -mx, y: -my });
    }
  };

  const handlePointerUp = (e) => {
    const inter = frameInteractionRef.current;
    const mode = inter.mode;
    isDraggingRef.current = false;

    if (inter.pointerId !== null) {
      try {
        viewfinderRef.current?.releasePointerCapture(inter.pointerId);
      } catch {
        // Capture bereits freigegeben
      }
    }

    // Kurzer Tap ohne Drag → Tap-to-Focus
    if (mode === 'pending' && !inter.moved) {
      frameInteractionRef.current.mode = 'none';
      const rect = viewfinderRef.current?.getBoundingClientRect();
      if (rect && e?.clientX !== undefined) {
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setFocusPoint({ x, y, id: Date.now() });
        if (focusTimeoutRef.current) clearTimeout(focusTimeoutRef.current);
        focusTimeoutRef.current = setTimeout(() => setFocusPoint(null), 1200);
      }
      return;
    }

    // Nach Draw / Move / Resize: genauen Bereich als 16×16px Tracking-Anker speichern & Guidance sofort starten
    if (mode === 'draw' || mode === 'move' || mode.startsWith('resize-')) {
      const finalBox = { ...currentBoxRef.current };
      targetBoxRef.current = finalBox;
      frameInteractionRef.current.mode = 'none';

      // Empfohlenen Zoom anhand der neuen Rahmengröße aktualisieren
      const nextRecZoom = Number(
        Math.min(
          5.0,
          Math.max(0.5, finalBox.width < 0.52 ? 0.88 / finalBox.width : zoomValue)
        ).toFixed(1)
      );
      setRecommendedZoom(nextRecZoom);
      setSubjectLabel('');
      autoZoomAppliedRef.current = false;

      anchorTemplateFromBox(finalBox);
      sparkleStatusDebounceRef.current = {
        pendingText: '',
        pendingLocked: false,
        since: 0,
        committedText: '',
      };
      setSparklePhase('tracking');
      triggerHaptic(10);
      return;
    }

    frameInteractionRef.current.mode = 'none';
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
          0%, 100% {
            border-color: #E8C547;
            box-shadow: 0 0 18px rgba(232, 197, 71, 0.55), inset 0 0 10px rgba(232, 197, 71, 0.2);
          }
          50% {
            border-color: #FFF0A6;
            box-shadow: 0 0 32px rgba(232, 197, 71, 0.92), inset 0 0 16px rgba(232, 197, 71, 0.35);
          }
        }
        .animate-lock-pulse {
          animation: lockPulse 1.15s ease-in-out infinite;
        }
        @keyframes sparkleScanSweep {
          0% { transform: translate3d(0, 0%, 0); opacity: 0.25; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { transform: translate3d(0, 100%, 0); opacity: 0.25; }
        }
        .animate-scan-sweep {
          animation: sparkleScanSweep 0.65s ease-in-out infinite;
        }
        @keyframes shutterGoldenGlow {
          0%, 100% {
            box-shadow: 0 0 16px rgba(232, 197, 71, 0.65), 0 0 32px rgba(232, 197, 71, 0.35);
          }
          50% {
            box-shadow: 0 0 24px rgba(232, 197, 71, 0.95), 0 0 44px rgba(232, 197, 71, 0.55);
          }
        }
        .animate-shutter-glow {
          animation: shutterGoldenGlow 1.15s ease-in-out infinite;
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
        @keyframes editorSlideIn {
          0% { opacity: 0; transform: translate3d(0, 18px, 0) scale(0.985); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        .animate-editor-in {
          animation: editorSlideIn 300ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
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
          {/* Links: Gelbes 2x2-Grid-Icon, horizontaler Wasserwaagen-Strich + kompakter Aspect/RAW-Button */}
          <div className="flex items-center gap-2">
            {/* Gelbes 2x2-Grid-Icon (toggelt das 3x3-Raster) */}
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setShowGrid((prev) => !prev);
              }}
              className={`p-1 rounded-md transition-colors ${
                showGrid ? 'text-[#E8C547]' : 'text-white/45 hover:text-white/80'
              }`}
              aria-label="Toggle 3x3 Grid"
              title="Toggle 3×3 Grid"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="2" y="2" width="4.5" height="4.5" rx="1" />
                <rect x="9.5" y="2" width="4.5" height="4.5" rx="1" />
                <rect x="2" y="9.5" width="4.5" height="4.5" rx="1" />
                <rect x="9.5" y="9.5" width="4.5" height="4.5" rx="1" />
              </svg>
            </button>

            {/* Kleiner horizontaler Strich (toggelt die Wasserwaage) */}
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setShowHorizonLevel((prev) => !prev);
              }}
              className={`h-7 px-1.5 flex items-center justify-center rounded-md transition-colors ${
                showHorizonLevel || proControlsOpen
                  ? 'text-[#E8C547]'
                  : 'text-white/45 hover:text-white/80'
              }`}
              aria-label="Toggle Horizon Level"
              title="Toggle Level"
            >
              <span className="block w-4 h-[2px] rounded-full bg-current" />
            </button>

            {/* Seitenverhältnis + optionales RAW-Badge */}
            <div className="flex flex-col items-start justify-center ml-0.5">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'aspect' ? null : 'aspect')}
                className="flex items-center gap-1 text-[11px] font-medium text-white/90 hover:text-[#E8C547] transition-colors py-0.5"
                aria-label="Aspect Ratio"
              >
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
                  className="text-[8.5px] font-semibold tracking-widest uppercase leading-none text-[#E8C547] transition-colors"
                >
                  RAW
                </button>
              )}
            </div>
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

              <button
                type="button"
                onClick={() => {
                  setIsRaw((prev) => {
                    const next = !prev;
                    setStatusMessage(next ? 'RAW PNG enabled (max resolution)' : 'RAW PNG disabled');
                    return next;
                  });
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-white/90 hover:bg-white/5"
              >
                <span className="tracking-widest uppercase text-[10px]">RAW PNG</span>
                <span
                  className={`w-8 h-4 rounded-full p-0.5 flex items-center transition-colors ${
                    isRaw ? 'bg-[#E8C547] justify-end' : 'bg-white/20 justify-start'
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-black" />
                </span>
              </button>
            </div>
          )}

          {/* Dropdown: Settings (...) */}
          {openMenu === 'settings' && (
            <div className="absolute top-12 right-4 z-40 w-56 rounded-2xl bg-[#1C1C1E]/92 backdrop-blur-md border border-white/10 p-1.5 shadow-2xl">
              <button
                type="button"
                onClick={() => setShowGrid((prev) => !prev)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-white/90 hover:bg-white/5"
              >
                <span className="flex items-center gap-2">
                  <Grid3x3 className="w-3.5 h-3.5 text-[#8E8E93]" />
                  3×3 Grid
                </span>
                <span className={showGrid ? 'text-[#E8C547] font-medium' : 'text-[#8E8E93]'}>
                  {showGrid ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={cycleTimer}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-white/90 hover:bg-white/5"
              >
                <span className="flex items-center gap-2">
                  <Timer className="w-3.5 h-3.5 text-[#8E8E93]" />
                  Self-Timer
                </span>
                <span className={timerSeconds > 0 ? 'text-[#E8C547] font-medium' : 'text-[#8E8E93]'}>
                  {timerSeconds === 0 ? 'OFF' : `${timerSeconds}s`}
                </span>
              </button>

              <div className="h-px bg-white/10 my-1" />

              {/* EXIF Gerätename (1-Tap Presets + Freitext, dauerhaft in localStorage) */}
              <div className="px-3 py-2 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[#8E8E93]">
                  <span>EXIF Device</span>
                  <span className="text-[10px] text-[#E8C547] truncate max-w-[100px]">
                    {deviceModel}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {DEVICE_MODEL_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        updateDeviceModel(preset);
                      }}
                      className={`px-2 py-0.5 rounded-full text-[9.5px] font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        deviceModel === preset
                          ? 'bg-[#E8C547] text-black'
                          : 'bg-white/10 text-white/80 hover:bg-white/15'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={deviceModel}
                  onChange={(e) => updateDeviceModel(e.target.value)}
                  placeholder="Custom model..."
                  maxLength={32}
                  className="w-full px-2.5 py-1 rounded-lg bg-black/50 border border-white/15 text-[11px] text-white placeholder-white/40 focus:outline-none focus:border-[#E8C547] select-text touch-auto"
                />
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
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              aspectRatio: `${currentAspect.ratio}`,
              width: currentAspect.id === '16:9' ? 'auto' : '100%',
              height: currentAspect.id === '16:9' ? '100%' : 'auto',
            }}
            className="relative max-w-full max-h-full bg-[#111111] rounded-2xl overflow-hidden border border-white/10 transition-all duration-300"
          >
            {/* Nativer Hardware-beschleunigter Live-Video-Sucher (ohne Canvas-rAF-Schleife) */}
            {!isDemoMode && (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                controls={false}
                onPlay={() => setNeedsCameraActivation(false)}
                onPlaying={() => setNeedsCameraActivation(false)}
                style={{
                  filter: getFilterString(),
                  transform: `${facingMode === 'user' ? 'scaleX(-1) ' : ''}scale(${activeDigitalZoom.toFixed(4)}) translate3d(0, 0, 0)`,
                }}
                className="w-full h-full object-cover pointer-events-none will-change-transform transition-transform duration-300 ease-out"
              />
            )}

            {/* iOS-Autoplay-Fallback Button (ohne Play-Symbol, ohne schweres Blur) */}
            {!isDemoMode && needsCameraActivation && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  handleActivateCamera();
                }}
                className="absolute inset-0 z-30 flex items-center justify-center bg-black/55 cursor-pointer"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleActivateCamera();
                  }}
                  className="px-5 py-2.5 rounded-full bg-black/90 border border-white/20 text-white text-xs font-medium tracking-wide active:scale-95 transition-transform duration-200"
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
                  transform: `scale(${activeDigitalZoom.toFixed(4)}) translate3d(0, 0, 0)`,
                }}
                className="w-full h-full object-cover will-change-transform transition-transform duration-300 ease-out cursor-grab active:cursor-grabbing"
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
                    className={`relative w-[84%] h-[78%] -mt-3 border-2 rounded-xl flex items-center justify-center p-2 transition-colors duration-200 ${
                      poseMatched ? 'animate-lock-pulse border-[#4ADE80]' : 'border-[#E8C547]'
                    }`}
                  >
                    {/* Eck-Akzente */}
                    <span className="absolute -top-0.5 -left-0.5 w-3 h-3 border-t-2 border-l-2 border-white/85 rounded-tl-md" />
                    <span className="absolute -top-0.5 -right-0.5 w-3 h-3 border-t-2 border-r-2 border-white/85 rounded-tr-md" />
                    <span className="absolute -bottom-0.5 -left-0.5 w-3 h-3 border-b-2 border-l-2 border-white/85 rounded-bl-md" />
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 border-b-2 border-r-2 border-white/85 rounded-br-md" />

                    {poseMatched && (
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/80 border border-[#4ADE80]/60">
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
                          className="max-w-full max-h-full object-contain"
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
                  <div className="flex items-center gap-1 px-1.5 py-1 rounded-full bg-[#1C1C1E]/90 border border-white/10">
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

                    {/* Opacity Slider Toggle */}
                    <button
                      type="button"
                      onClick={() => setShowPoseOpacitySlider((prev) => !prev)}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                        showPoseOpacitySlider
                          ? 'bg-[#E8C547] text-black'
                          : 'text-white/85 hover:bg-white/10'
                      }`}
                      aria-label="Pose Opacity"
                      title="Opacity"
                    >
                      <SlidersHorizontal className="w-3 h-3" strokeWidth={2} />
                    </button>

                    {/* Pose schließen */}
                    <button
                      type="button"
                      onClick={handleClearPose}
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors"
                      aria-label="Clear Pose"
                      title="Clear Pose"
                    >
                      <X className="w-3 h-3" strokeWidth={2.2} />
                    </button>
                  </div>

                  {/* Ausklappbarer Opacity-Slider */}
                  {showPoseOpacitySlider && (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1C1C1E]/92 border border-white/10">
                      <span className="text-[10px] text-[#8E8E93]">Opacity</span>
                      <input
                        type="range"
                        min="0.2"
                        max="0.95"
                        step="0.05"
                        value={poseOpacity}
                        onChange={(e) => setPoseOpacity(parseFloat(e.target.value))}
                        className="w-20 accent-[#E8C547] h-1 bg-white/20 rounded-lg appearance-none cursor-pointer touch-auto"
                      />
                      <span className="font-mono text-[10px] text-[#E8C547] w-7 text-right">
                        {Math.round(poseOpacity * 100)}%
                      </span>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Horizont-Wasserwaage (wenn Pro Controls oder Top-Bar Level aktiv sind) */}
            {(proControlsOpen || showHorizonLevel) && !sparkleMode && (
              <HorizonLevel angle={horizonAngle} />
            )}

            {/* Demo-Indikator Pill (nur wenn Sparkle-HUD nicht oben links liegt) */}
            {isDemoMode && !sparkleMode && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1C1C1E]/88 border border-white/10"
              >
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

            {/* 1. SCANNING-ZUSTAND: 500ms goldene Scan-Linien-Animation über den Sucher */}
            {sparkleMode && sparklePhase === 'scanning' && (
              <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
                <div className="animate-scan-sweep absolute inset-x-0 top-0 h-full">
                  <div className="w-full h-[2px] bg-[#E8C547] shadow-[0_0_16px_rgba(232,197,71,0.95)]" />
                  <div className="w-full h-16 bg-gradient-to-b from-[#E8C547]/20 to-transparent" />
                </div>
              </div>
            )}

            {/* LOST-ZUSTAND: Motiv verloren → Rescan-Hinweis */}
            {sparkleMode && sparklePhase === 'lost' && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
              >
                <button
                  type="button"
                  onClick={runSparkleScan}
                  className="pointer-events-auto flex items-center gap-1.5 px-4 py-2 rounded-full bg-black/75 border border-[#E8C547]/50 text-[#E8C547] text-xs font-medium active:scale-95 transition-transform"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Tap to rescan</span>
                </button>
              </div>
            )}

            {/* 2. & 3. TRACKING & GRÜNER LOCK-IN: Horizontale Wasserwaagen-Linie + Fadenkreuz (+), gestrichelte Linie (5 5), subjectLabel & grüner Lock-In */}
            {sparkleMode && sparklePhase === 'tracking' && (
              <div className="absolute inset-0 z-20 pointer-events-none">
                {/* Gestrichelte gelbe Linie (strokeDasharray="5 5") vom zentralen Fadenkreuz (+) zur Mitte des getrackten Rahmens */}
                <svg className="w-full h-full">
                  <line
                    ref={guideLineRef}
                    x1="50%"
                    y1="50%"
                    x2="50%"
                    y2="50%"
                    stroke={sparkleLocked ? '#34C759' : '#E8C547'}
                    strokeWidth="1.25"
                    strokeDasharray="5 5"
                    className="transition-opacity duration-300"
                    strokeOpacity={sparkleLocked ? '0' : '0.92'}
                  />
                  {/* Mittelpunkt-Anker des getrackten Rahmens */}
                  <circle
                    ref={frameDotRef}
                    cx="50%"
                    cy="50%"
                    r="3"
                    fill={sparkleLocked ? '#34C759' : '#E8C547'}
                    className="transition-opacity duration-300"
                    opacity={sparkleLocked ? '0' : '1'}
                  />
                </svg>

                {/* Feine horizontale Wasserwaagen-Linie + zentrales Fadenkreuz (+) exakt in der Mitte des Suchers */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div
                    style={{
                      transform: `translate3d(0, 0, 0) rotate(${-Math.max(-45, Math.min(45, horizonAngle))}deg)`,
                    }}
                    className="relative w-[62%] h-6 flex items-center justify-center will-change-transform transition-transform duration-75 ease-out"
                  >
                    {/* Linke & rechte feine horizontale Wasserwaagen-Linie */}
                    <span
                      className={`flex-1 h-[1px] transition-colors duration-300 ${
                        sparkleLocked ? 'bg-[#34C759]/80' : 'bg-[#E8C547]/70'
                      }`}
                    />
                    <span className="w-7 shrink-0" />
                    <span
                      className={`flex-1 h-[1px] transition-colors duration-300 ${
                        sparkleLocked ? 'bg-[#34C759]/80' : 'bg-[#E8C547]/70'
                      }`}
                    />
                  </div>

                  {/* Kleines Fadenkreuz (+) exakt in der Mitte — gelb im Scan-Zustand, sattes Grün (#34C759) im Lock-In */}
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                    <svg width="20" height="20" viewBox="0 0 20 20">
                      <line
                        x1="3"
                        y1="10"
                        x2="17"
                        y2="10"
                        stroke={sparkleLocked ? '#34C759' : '#E8C547'}
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        className="transition-colors duration-300"
                      />
                      <line
                        x1="10"
                        y1="3"
                        x2="10"
                        y2="17"
                        stroke={sparkleLocked ? '#34C759' : '#E8C547'}
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        className="transition-colors duration-300"
                      />
                    </svg>
                  </div>
                </div>

                {/* Grüner Lock-In-Indikator direkt auf dem Motiv (nur wenn echtes subjectLabel vorhanden) */}
                <div
                  ref={lockedLabelRef}
                  className={`absolute top-0 left-0 pointer-events-none will-change-transform transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    sparkleLocked && subjectLabel ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                  }`}
                >
                  {subjectLabel && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 border border-[#34C759]/45 whitespace-nowrap">
                      <span className="w-2 h-2 rounded-full bg-[#34C759] shadow-[0_0_8px_rgba(52,199,89,0.95)] shrink-0" />
                      <span className="text-[11px] font-medium text-[#34C759] leading-none">
                        {subjectLabel}
                      </span>
                    </div>
                  )}
                </div>

                {/* Kompositions-Rahmen: bleibt im Lock-In sichtbar und morpht sanft von Gelb (#E8C547) auf leuchtendes Grün (#34C759) */}
                <div
                  ref={frameRef}
                  onPointerDown={(e) => startFrameManipulation(e, 'move')}
                  className={`absolute top-0 left-0 border-2 rounded-xl will-change-transform pointer-events-auto cursor-move transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    sparkleLocked
                      ? 'border-[#34C759] shadow-[0_0_24px_rgba(52,199,89,0.55),inset_0_0_12px_rgba(52,199,89,0.18)]'
                      : 'border-[#E8C547] shadow-[0_0_16px_rgba(232,197,71,0.35)]'
                  }`}
                >
                  {/* 4 interaktive Ecken zum Skalieren ("Dein Rahmen") */}
                  <button
                    type="button"
                    onPointerDown={(e) => startFrameManipulation(e, 'resize-nw')}
                    aria-label="Resize top-left corner"
                    className="absolute -top-3 -left-3 w-8 h-8 flex items-center justify-center cursor-nwse-resize touch-none"
                  >
                    <span
                      className={`w-3.5 h-3.5 border-t-2 border-l-2 rounded-tl-md transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        sparkleLocked ? 'border-[#34C759]' : 'border-white/95'
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => startFrameManipulation(e, 'resize-ne')}
                    aria-label="Resize top-right corner"
                    className="absolute -top-3 -right-3 w-8 h-8 flex items-center justify-center cursor-nesw-resize touch-none"
                  >
                    <span
                      className={`w-3.5 h-3.5 border-t-2 border-r-2 rounded-tr-md transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        sparkleLocked ? 'border-[#34C759]' : 'border-white/95'
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => startFrameManipulation(e, 'resize-sw')}
                    aria-label="Resize bottom-left corner"
                    className="absolute -bottom-3 -left-3 w-8 h-8 flex items-center justify-center cursor-nesw-resize touch-none"
                  >
                    <span
                      className={`w-3.5 h-3.5 border-b-2 border-l-2 rounded-bl-md transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        sparkleLocked ? 'border-[#34C759]' : 'border-white/95'
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => startFrameManipulation(e, 'resize-se')}
                    aria-label="Resize bottom-right corner"
                    className="absolute -bottom-3 -right-3 w-8 h-8 flex items-center justify-center cursor-nwse-resize touch-none"
                  >
                    <span
                      className={`w-3.5 h-3.5 border-b-2 border-r-2 rounded-br-md transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        sparkleLocked ? 'border-[#34C759]' : 'border-white/95'
                      }`}
                    />
                  </button>

                  {/* Direkt unter dem gelben Rahmen: echtes KI-subjectLabel (nur im Scan-Zustand & wenn nicht leer) */}
                  {subjectLabel && !sparkleLocked && (
                    <div className="absolute left-1/2 -translate-x-1/2 -bottom-5 pointer-events-none whitespace-nowrap">
                      <span className="text-[11px] font-medium text-[#E8C547] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                        {subjectLabel}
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
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/35">
                <span className="font-serif-framed text-8xl text-white">
                  {countdown}
                </span>
              </div>
            )}

            {/* Shutter Flash */}
            {shutterFlash && (
              <div className="absolute inset-0 z-40 bg-white pointer-events-none transition-opacity duration-150" />
            )}

            {/* ================= PRO CONTROLS SLIDE-IN PANEL ================= */}
            <div
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              className={`absolute bottom-0 left-0 right-0 z-30 bg-[#141416]/92 border-t border-white/10 px-3 pt-2 pb-2.5 will-change-transform transition-transform duration-300 ease-out ${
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
        <footer className="shrink-0 px-5 pt-2.5 pb-safe bg-black flex flex-col items-center gap-2.5 transition-all duration-200">
          {/* Status-Zeile (Gelb im Scan/Standard-Zustand, sattes Grün #34C759 im Lock-In "Framing your shot...") */}
          <p
            className={`text-[12px] font-medium text-center tracking-tight min-h-[18px] px-2 truncate max-w-full transition-colors duration-200 ${
              sparkleMode && sparkleLocked ? 'text-[#34C759]' : 'text-[#E8C547]'
            }`}
          >
            {statusMessage}
          </p>

          {/* Reihe direkt unter dem Sucher: Links Timer & Posen | Mitte 4 runde Zoom-Buttons (.5x, 1x, 2x, 5x) | Rechts Kamera-Wechsel */}
          <div className="w-full flex items-center justify-between gap-2">
            {/* Links: Timer & Posen */}
            <div className="w-[74px] flex items-center justify-start gap-2">
              <button
                type="button"
                onClick={cycleTimer}
                className={`relative w-8 h-8 rounded-full bg-[#1C1C1E]/85 border flex items-center justify-center transition-all active:scale-95 ${
                  timerSeconds > 0
                    ? 'border-[#E8C547]/60 text-[#E8C547]'
                    : 'border-white/10 text-white/85 hover:text-white'
                }`}
                aria-label="Timer"
              >
                <Timer className="w-3.5 h-3.5" strokeWidth={1.8} />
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
                className={`relative w-8 h-8 rounded-full bg-[#1C1C1E]/85 border flex items-center justify-center transition-all active:scale-95 ${
                  activePose || poseIndex > 0
                    ? 'border-[#E8C547]/60 text-[#E8C547]'
                    : 'border-white/10 text-white/85 hover:text-white'
                }`}
                aria-label="Framed Poses"
              >
                <User className="w-3.5 h-3.5" strokeWidth={1.8} />
                {activePose && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#E8C547] ring-2 ring-black" />
                )}
              </button>
            </div>

            {/* Mitte: 4 runde Zoom-Buttons (.5x, 1x, 2x, 5x — zeigt dynamische KI-Werte wie 2.2x in Gelb an) */}
            <div className="flex items-center justify-center gap-1.5">
              {ZOOM_PRESETS.map((presetVal, idx) => {
                const isActive = activeZoomPresetIndex === idx;
                const displayLabel = isActive ? currentZoomLabel : formatZoomLabel(presetVal);
                return (
                  <button
                    key={presetVal}
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      // Kurzes Tippen auf aktiven Slot springt bei abweichendem KI-Zoom direkt auf recommendedZoom (z. B. 2.2x), sonst Preset
                      if (
                        isActive &&
                        sparkleMode &&
                        Math.abs(recommendedZoom - zoomValue) >= 0.1 &&
                        getClosestZoomPresetIndex(recommendedZoom) === idx
                      ) {
                        setZoomValue(Number(recommendedZoom.toFixed(1)));
                      } else {
                        setZoomValue(presetVal);
                      }
                    }}
                    className={`w-9 h-9 rounded-full bg-[#1C1C1E]/90 border flex items-center justify-center text-[11px] font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 ${
                      isActive
                        ? 'border-[#E8C547]/55 text-[#E8C547] font-semibold bg-[#242426]'
                        : 'border-white/10 text-white/80 hover:text-white'
                    }`}
                  >
                    {displayLabel}
                  </button>
                );
              })}
            </div>

            {/* Rechts: Kamera-Wechsel (Selfie/Rückkamera) */}
            <div className="w-[74px] flex items-center justify-end">
              <button
                type="button"
                onClick={toggleCamera}
                className="w-8 h-8 rounded-full bg-[#1C1C1E]/85 border border-white/10 flex items-center justify-center text-white/90 hover:text-[#E8C547] active:scale-95 transition-all"
                aria-label="Switch Camera"
              >
                <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.8} />
              </button>
            </div>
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

            {/* Mitte: Großer weißer runder Auslöser (68px) — leuchtet im Lock-In grün */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleShutter}
                disabled={countdown !== null}
                className={`w-[68px] h-[68px] rounded-full border-[3px] p-[3px] flex items-center justify-center active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] disabled:opacity-60 ${
                  sparkleMode && sparkleLocked
                    ? 'border-[#34C759] ring-2 ring-[#34C759]/60 ring-offset-2 ring-offset-black shadow-[0_0_22px_rgba(52,199,89,0.45)]'
                    : 'border-white'
                }`}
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
            className={`absolute inset-x-0 bottom-0 h-[84%] bg-[#F7F7F7] text-[#111111] rounded-t-3xl shadow-[0_-12px_40px_rgba(0,0,0,0.45)] flex flex-col overflow-hidden touch-auto transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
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
            deviceModel={deviceModel}
            onUpdateDeviceModel={updateDeviceModel}
            onClose={() => setEditingPhoto(null)}
            onSave={handleSaveEditedPhoto}
          />
        )}
      </div>
    </div>
  );
}
