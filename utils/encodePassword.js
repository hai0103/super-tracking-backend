/**
 * Utility script to encode MongoDB password for connection string
 * 
 * Usage: node encodePassword.js "your_password"
 * 
 * This is useful when your MongoDB password contains special characters
 * like @, :, /, ?, #, [, ], etc.
 */

const password = process.argv[2];

if (!password) {
  console.log('Usage: node encodePassword.js "your_password"');
  console.log('\nExample:');
  console.log('  node encodePassword.js "@@@lecongHAI.98"');
  process.exit(1);
}

const encoded = encodeURIComponent(password);
console.log('\nOriginal password:', password);
console.log('Encoded password:', encoded);
console.log('\nUse this encoded password in your MongoDB connection string.');
console.log('\nExample connection string:');
console.log(`mongodb+srv://admin:${encoded}@cluster0.xxxxx.mongodb.net/package_tracking`);

