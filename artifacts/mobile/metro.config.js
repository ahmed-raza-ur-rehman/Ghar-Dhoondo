const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Block @google-cloud temp build dirs from Metro's file watcher
// (they are server-only packages that create temp dirs which Metro tries to watch)
const blockList = config.resolver.blockList
  ? Array.isArray(config.resolver.blockList)
    ? config.resolver.blockList
    : [config.resolver.blockList]
  : [];

config.resolver.blockList = [
  ...blockList,
  /node_modules\/@google-cloud\/.*/,
  /node_modules\/google-auth-library\/.*/,
];

module.exports = config;
