module.exports = {
  proxy: "localhost:3000",
  files: [
    "*.html",
    "*.css", 
    "*.js",
    "!node_modules/**",
    "!server.js",
    "!db-config.js"
  ],
  port: 3001,
  open: true,
  notify: true,
  reloadDelay: 500,
  injectChanges: true,
  logLevel: "info",
  logPrefix: "WelloraAI",
  ui: {
    port: 3002
  },
  ghostMode: {
    clicks: false,
    forms: false,
    scroll: false
  }
};
