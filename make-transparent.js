const sharp = require('sharp');
const path = require('path');

async function createTransparentIcon() {
  const svgPath = path.join(__dirname, 'tipjarnew.svg');
  const outPath = path.join(__dirname, 'tipjarlogo.png');
  const paddedOutPath = path.join(__dirname, 'assets', 'tipjarlogo-padded.png');
  
  try {
    // Generate a high-res (1024x1024) PNG from the SVG with a transparent background
    const transparentLogoBuffer = await sharp(svgPath, { density: 1200 })
      .resize(1024, 1024, { fit: 'contain', background: { r:0, g:0, b:0, alpha:0 } })
      .png()
      .toBuffer();

    // Overwrite the main tipjarlogo.png with the transparent version
    await sharp(transparentLogoBuffer).toFile(outPath);
    console.log(`Saved transparent logo to ${outPath}`);

    // Generate the padded version for Android adaptive icon
    const targetSize = 1024;
    const scaleFactor = 0.55;
    const iconSize = Math.floor(targetSize * scaleFactor);

    const resizedForPadding = await sharp(transparentLogoBuffer)
      .resize(iconSize, iconSize, { fit: 'contain', background: { r:0, g:0, b:0, alpha:0 } })
      .toBuffer();

    await sharp({
      create: {
        width: targetSize,
        height: targetSize,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      }
    })
    .composite([{ input: resizedForPadding, gravity: 'center' }])
    .png()
    .toFile(paddedOutPath);

    console.log(`Saved padded transparent icon to ${paddedOutPath}`);

  } catch (err) {
    console.error('Error generating icons:', err);
  }
}

createTransparentIcon();
