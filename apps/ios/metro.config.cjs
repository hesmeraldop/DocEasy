const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
const repository = path.resolve(__dirname, '../..');
config.watchFolders = [path.join(repository, 'packages')];
config.resolver.nodeModulesPaths = [path.join(__dirname, 'node_modules'), path.join(repository, 'node_modules')];
// Use the standalone web bundle to avoid a tslib interop error at startup.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web' && moduleName === 'pdf-lib') {
    return { type: 'sourceFile', filePath: require.resolve('pdf-lib/dist/pdf-lib.min.js') };
  }
  return context.resolveRequest(context, moduleName, platform);
};
module.exports = config;