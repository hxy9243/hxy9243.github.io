// The legacy EJS renderer emits the retired HTTP v2 endpoint on every layout.
hexo.extend.filter.register('after_render:html', function(html) {
  return html.replace(
    'src="http://cdn.mathjax.org/mathjax/latest/MathJax.js?',
    'src="https://cdn.jsdelivr.net/npm/mathjax@2.7.9/MathJax.js?'
  );
});
