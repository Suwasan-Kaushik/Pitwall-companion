import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

async function generateIcons() {
  console.log('🏁 [PitWall Icons] Starting high-resolution asset generation...');

  const svgPath = path.join(rootDir, 'public/assets/icon.svg');
  const crimsonSvgPath = path.join(rootDir, 'public/assets/icon-crimson.svg');
  const xcassetsTarget = path.join(
    rootDir,
    'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'
  );
  const publicPngTarget = path.join(rootDir, 'public/assets/icon.png');
  const faviconTarget = path.join(rootDir, 'public/assets/favicon-32x32.png');
  const appleTouchTarget = path.join(rootDir, 'public/assets/apple-touch-icon.png');
  const crimsonPngTarget = path.join(rootDir, 'public/assets/icon-crimson.png');

  if (!fs.existsSync(svgPath)) {
    throw new Error(`SVG file not found at ${svgPath}`);
  }

  const svgBuffer = fs.readFileSync(svgPath);

  // 1. Export Master 1024x1024 PNG into Capacitor iOS xcassets
  console.log(`📱 Generating iOS AppIcon: ${xcassetsTarget}`);
  fs.mkdirSync(path.dirname(xcassetsTarget), { recursive: true });
  await sharp(svgBuffer)
    .resize(1024, 1024)
    .png({ quality: 100, compressionLevel: 9 })
    .toFile(xcassetsTarget);
  console.log('   ✔ 1024x1024 AppIcon-512@2x.png generated successfully.');

  // 2. Export Master 1024x1024 PNG into public/assets/
  console.log(`🖼 Generating Web Master PNG: ${publicPngTarget}`);
  await sharp(svgBuffer)
    .resize(1024, 1024)
    .png({ quality: 100, compressionLevel: 9 })
    .toFile(publicPngTarget);
  console.log('   ✔ 1024x1024 icon.png generated successfully.');

  // 3. Export 32x32 Favicon PNG
  console.log(`🌐 Generating 32x32 Favicon: ${faviconTarget}`);
  await sharp(svgBuffer)
    .resize(32, 32)
    .png()
    .toFile(faviconTarget);
  console.log('   ✔ 32x32 favicon-32x32.png generated successfully.');

  // 4. Export 180x180 Apple Touch Icon PNG
  console.log(`🍎 Generating 180x180 Apple Touch Icon: ${appleTouchTarget}`);
  await sharp(svgBuffer)
    .resize(180, 180)
    .png()
    .toFile(appleTouchTarget);
  console.log('   ✔ 180x180 apple-touch-icon.png generated successfully.');

  // 5. Export Option B Crimson High-Visibility Variant
  if (fs.existsSync(crimsonSvgPath)) {
    console.log(`🏎 Generating Crimson Variant: ${crimsonPngTarget}`);
    const crimsonBuffer = fs.readFileSync(crimsonSvgPath);
    await sharp(crimsonBuffer)
      .resize(1024, 1024)
      .png({ quality: 100 })
      .toFile(crimsonPngTarget);
    console.log('   ✔ 1024x1024 icon-crimson.png generated successfully.');
  }

  console.log('✨ [PitWall Icons] All production-ready icons generated successfully!');
}

generateIcons().catch((err) => {
  console.error('❌ Failed to generate icons:', err);
  process.exit(1);
});
