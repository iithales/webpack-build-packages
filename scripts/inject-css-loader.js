module.exports = function injectCssLoader(source) {
  return `${source}
if (typeof document !== 'undefined') {
  try {
    var styleEl = document.createElement('style');
    styleEl.appendChild(document.createTextNode(___CSS_LOADER_EXPORT___));
    (document.head || document.getElementsByTagName('head')[0]).appendChild(styleEl);
  } catch (e) {}
}
`
}
