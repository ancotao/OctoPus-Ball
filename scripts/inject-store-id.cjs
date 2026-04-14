const fs = require('fs');
const path = require('path');

function injectStoreIdAfterField(filePath, fieldPattern) {
  let c = fs.readFileSync(filePath, 'utf8');
  const SEP = c.includes('\r\n') ? '\r\n' : '\n';
  const lines = c.split(SEP);
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    out.push(lines[i]);
    const isTarget = fieldPattern.test(lines[i]);
    const nextHasStore = lines[i + 1] && /storeId/.test(lines[i + 1]);
    if (isTarget && !nextHasStore) {
      out.push("    storeId: 'store-001',");
    }
  }
  fs.writeFileSync(filePath, out.join(SEP), 'utf8');
  const c2 = fs.readFileSync(filePath, 'utf8');
  const storeCount = (c2.match(/storeId/g) || []).length;
  console.log(`${path.basename(filePath)}: storeId=${storeCount}`);
}

injectStoreIdAfterField(
  path.join(__dirname, '../src/data/mock-bookings.ts'),
  /    venueFee:/,
);
