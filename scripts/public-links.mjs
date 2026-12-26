// Turn source links such as about.html#P2-6 into the public address /about#P2-6.
// Cloudflare Pages still redirects the old .html addresses, so existing bookmarks keep working.
export function publicPath(url){
 if(/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(url)||!url)return url;
 const [,path,rest]=url.match(/^([^?#]*)(.*)$/s);
 return '/'+path.replace(/^\//,'').replace(/(^|\/)index\.html$/,'$1').replace(/\.html$/,'')+rest;
}
export function publicLinks(html){
 return html.replace(/\b(href|src)="([^"]*)"/g,(all,attr,url)=>`${attr}="${publicPath(url)}"`)
  .replace(/\bsrcset="([^"]*)"/g,(all,set)=>`srcset="${set.split(',').map(part=>{const [url,...size]=part.trim().split(/\s+/);return [publicPath(url),...size].join(' ')}).join(', ')}"`);
}
