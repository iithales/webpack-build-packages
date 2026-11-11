module.exports = {
  "homepage": "",
  "private": false,
  "bugs": {
    "url": ""
  },
  "license": "MIT",
  "repository": {
    "type": "",
    "url": ""
  },
  "publishConfig": {
    "access": "public"
  },
  "peerDependencies": {
    "vue": "^3.3.4"
  },
  "main": "lib/index.cjs",
  "module": "es/index.mjs",
  "types": "index.d.ts",
  "exports": {
    ".": { "require": "./lib/index.cjs", "import": "./es/index.mjs", "types": "./index.d.ts" },
    "./umd": "./umd/nova-plus.js"
  },
}
  
