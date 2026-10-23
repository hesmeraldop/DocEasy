const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
const repository = path.resolve(__dirname, '../..');
config.watchFolders = [path.join(repository, 'packages')];
config.resolver.nodeModulesPaths = [path.join(__dirname, 'node_modules'), path.join(repository, 'node_modules')];
module.exports = config;