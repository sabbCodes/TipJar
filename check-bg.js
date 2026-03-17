const sharp = require('sharp');
async function check() {
  const meta = await sharp('tipjarlogo.png').metadata();
  console.log("Has Alpha:", meta.hasAlpha);
  const stats = await sharp('tipjarlogo.png').stats();
  console.log("Channels:", stats.channels.length);
}
check();
