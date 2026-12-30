import fs from 'node:fs';
import path from 'node:path';

/**
 * Configures Android adaptive launcher icons (ic_launcher & ic_launcher_round)
 * with the new 8-pointed blue star scaled to 62% centered on a #B5DCFF background.
 * Runs right after `npx cap sync android` inside GitHub Actions (and locally if android/ exists).
 */
const androidResDir = path.resolve(process.cwd(), 'android/app/src/main/res');

if (!fs.existsSync(androidResDir)) {
  console.log('[setup-android-icons] android/app/src/main/res not found — skipping.');
  process.exit(0);
}

const dirs = [
  'values',
  'drawable',
  'mipmap-anydpi-v26',
  'mipmap-mdpi',
  'mipmap-hdpi',
  'mipmap-xhdpi',
  'mipmap-xxhdpi',
  'mipmap-xxxhdpi',
];

for (const d of dirs) {
  fs.mkdirSync(path.join(androidResDir, d), { recursive: true });
}

// 1. Solid #B5DCFF adaptive background color
const bgColorXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#B5DCFF</color>
</resources>
`;
fs.writeFileSync(path.join(androidResDir, 'values/ic_launcher_background.xml'), bgColorXml, 'utf8');

// 2. Vector foreground: 8-pointed blue star centered in 108x108 viewport at exact 62% scale
//    108 * 0.62 = 66.96dp diameter => radius = 33.48dp (center 54,54)
const foregroundXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">

    <!-- Outer 8-pointed blue star (62% scale centered at 54,54) -->
    <path
        android:pathData="M54.00,20.50 L58.84,42.30 L74.28,33.72 L65.70,49.16 L87.50,54.00 L65.70,58.84 L74.28,74.28 L58.84,65.70 L54.00,87.50 L49.16,65.70 L33.72,74.28 L42.30,58.84 L20.50,54.00 L42.30,49.16 L33.72,33.72 L49.16,42.30 Z"
        android:strokeWidth="0.9"
        android:strokeColor="#0D55D6"
        android:strokeLineJoin="round">
        <aapt:attr name="android:fillColor">
            <gradient
                android:type="linear"
                android:startX="22"
                android:startY="22"
                android:endX="86"
                android:endY="86">
                <item android:offset="0" android:color="#3BA4FF" />
                <item android:offset="0.52" android:color="#1772F5" />
                <item android:offset="1" android:color="#0744C8" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Inner dimensional bevel star -->
    <path
        android:pathData="M54.00,27.84 L57.54,45.43 L68.76,39.24 L62.57,50.46 L80.16,54.00 L62.57,57.54 L68.76,68.76 L57.54,62.57 L54.00,80.16 L50.46,62.57 L39.24,68.76 L45.43,57.54 L27.84,54.00 L45.43,50.46 L39.24,39.24 L50.46,45.43 Z"
        android:fillAlpha="0.52">
        <aapt:attr name="android:fillColor">
            <gradient
                android:type="linear"
                android:startX="54"
                android:startY="27"
                android:endX="54"
                android:endY="80">
                <item android:offset="0" android:color="#7CD0FF" />
                <item android:offset="0.5" android:color="#2286FA" />
                <item android:offset="1" android:color="#052E96" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Crisp starlight center highlight -->
    <path
        android:pathData="M54.00,40.50 L57.12,50.88 L67.50,54.00 L57.12,57.12 L54.00,67.50 L50.88,57.12 L40.50,54.00 L50.88,50.88 Z"
        android:fillAlpha="0.92">
        <aapt:attr name="android:fillColor">
            <gradient
                android:type="linear"
                android:startX="42"
                android:startY="40"
                android:endX="66"
                android:endY="68">
                <item android:offset="0" android:color="#DDF2FF" />
                <item android:offset="0.55" android:color="#6DBEFF" />
                <item android:offset="1" android:color="#1D7AF7" />
            </gradient>
        </aapt:attr>
    </path>
</vector>
`;
fs.writeFileSync(path.join(androidResDir, 'drawable/ic_launcher_foreground.xml'), foregroundXml, 'utf8');

// 3. Adaptive icon descriptors for Android 8.0+ (mipmap-anydpi-v26)
const adaptiveIconXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;
fs.writeFileSync(path.join(androidResDir, 'mipmap-anydpi-v26/ic_launcher.xml'), adaptiveIconXml, 'utf8');
fs.writeFileSync(path.join(androidResDir, 'mipmap-anydpi-v26/ic_launcher_round.xml'), adaptiveIconXml, 'utf8');

// 4. Copy pre-generated PNG mipmap fallbacks if available (for older Android & store previews)
const publicIconCandidates = [
  { file: 'pwa-512x512.png', density: 'mipmap-xxxhdpi', size: 192 },
];
const basePng = path.resolve(process.cwd(), 'public/pwa-512x512.png');
if (fs.existsSync(basePng)) {
  const icon192 = path.resolve(process.cwd(), 'public/pwa-192x192.png');
  const srcForFallback = fs.existsSync(icon192) ? icon192 : basePng;
  for (const density of ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi']) {
    const targetDir = path.join(androidResDir, density);
    fs.copyFileSync(srcForFallback, path.join(targetDir, 'ic_launcher.png'));
    fs.copyFileSync(srcForFallback, path.join(targetDir, 'ic_launcher_round.png'));
    fs.copyFileSync(srcForFallback, path.join(targetDir, 'ic_launcher_foreground.png'));
  }
}

console.log('[setup-android-icons] Applied 8-pointed blue star adaptive icons (#B5DCFF, 62% scale) across mipmap-* and drawable/.');
