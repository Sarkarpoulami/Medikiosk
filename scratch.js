const fs = require('fs');
let html = fs.readFileSync('selection.html', 'utf8');

const regex = /<h1 class="page-title">[\s\S]*?<h1 class="page-title">/m;
const match = html.match(regex);
if (match) {
    html = html.replace(html.substring(0, match.index + match[0].length - 23), '');
}

// Write it back
fs.writeFileSync('selection.html', html);
console.log('Fixed duplicate HTML blocks');

