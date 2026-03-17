const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function padIcon() {
  const inputPath = path.join(__dirname, 'tipjarlogo.png');
  const outputPath = path.join(__dirname, 'assets', 'tipjarlogo-padded.png');

  try {
    const metadata = await sharp(inputPath).metadata();
    const width = metadata.width;
    const height = metadata.height;
    
    // We want the icon to take up roughly 60% of the space
    // Android adaptive icons have a 108x108 grid with a 72x72 safe zone
    const targetSize = Math.max(width, height);
    const scaleFactor = 0.55;
    const iconSize = Math.floor(targetSize * scaleFactor);

    // Resize the original image
    const resizedLogo = await sharp(inputPath)
      .resize(iconSize, iconSize, { fit: 'contain', background: { r:0, g:0, b:0, alpha:0 } })
      .toBuffer();

    // Composite it onto a transparent background of the original target size
    await sharp({
      create: {
        width: targetSize,
        height: targetSize,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      }
    })
    .composite([{ input: resizedLogo, gravity: 'center' }])
    .png()
    .toFile(outputPath);

    console.log(`Created padded icon at ${outputPath}`);
  } catch (err) {
    console.error('Error padding icon:', err);
  }
}

padIcon();


// Groovy (build.gradle)
// Add the plugin as a dependency to your project-level build.gradle file:

// Root-level (project-level) Gradle file (<project>/build.gradle):
// plugins {
//   // ...

//   // Add the dependency for the Google services Gradle plugin
//   id 'com.google.gms.google-services' version '4.4.4' apply false

// }
// Then, in your module (app-level) build.gradle file, add both the google-services plugin and any Firebase SDKs that you want to use in your app:

// Module (app-level) Gradle file (<project>/<app-module>/build.gradle):
// plugins {
//   id 'com.android.application'

//   // Add the Google services Gradle plugin
//   id 'com.google.gms.google-services'

//   ...
// }

// dependencies {
//   // Import the Firebase BoM
//   implementation platform('com.google.firebase:firebase-bom:34.10.0')


//   // TODO: Add the dependencies for Firebase products you want to use
//   // When using the BoM, don't specify versions in Firebase dependencies
//   // https://firebase.google.com/docs/android/setup#available-libraries
// }


////////////

// Kotlin DSL (build.gradle.kts)
// Add the plugin as a dependency to your project-level build.gradle.kts file:

// Root-level (project-level) Gradle file (<project>/build.gradle.kts):
// plugins {
//   // ...

//   // Add the dependency for the Google services Gradle plugin
//   id("com.google.gms.google-services") version "4.4.4" apply false

// }
// Then, in your module (app-level) build.gradle.kts file, add both the google-services plugin and any Firebase SDKs that you want to use in your app:

// Module (app-level) Gradle file (<project>/<app-module>/build.gradle.kts):
// plugins {
//   id("com.android.application")

//   // Add the Google services Gradle plugin
//   id("com.google.gms.google-services")

//   ...
//   }

// dependencies {
//   // Import the Firebase BoM
//   implementation(platform("com.google.firebase:firebase-bom:34.10.0"))


//   // TODO: Add the dependencies for Firebase products you want to use
//   // When using the BoM, don't specify versions in Firebase dependencies
//   // https://firebase.google.com/docs/android/setup#available-libraries
// }