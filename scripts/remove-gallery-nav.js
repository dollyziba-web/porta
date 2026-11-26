const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const htmlFiles = fs.readdirSync(rootDir).filter(f => f.endsWith('.html'));

htmlFiles.forEach(file => {
  const filePath = path.join(rootDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // 1. Remove Gallery from desktop nav
  content = content.replace(/\s*<a\s+href="gallery\.html"[^>]*>Gallery<\/a>/gi, '');

  // 2. Remove Gallery from mobile nav
  content = content.replace(/\s*<a\s+href="gallery\.html"[^>]*class="mobile-nav-link[^"]*"[^>]*>Gallery<\/a>/gi, '');
  content = content.replace(/\s*<a\s+href="gallery\.html"[^>]*>Gallery<\/a>/gi, '');

  // 3. Remove Gallery from footers
  content = content.replace(/\s*<li>\s*<a\s+href="gallery\.html"[^>]*>Gallery<\/a>\s*<\/li>/gi, '');
  content = content.replace(/\s*<li>\s*<a\s+href="gallery\.html"[^>]*class="footer-link"[^>]*>Gallery<\/a>\s*<\/li>/gi, '');

  // 4. In index.html, remove Gallery Preview section and gallery buttons
  if (file === 'index.html') {
    // Remove Gallery Preview section
    content = content.replace(/<!--\s*={10,}\s*SECTION 7:\s*GALLERY PREVIEW[\s\S]*?<\/section>/gi, '');
    // Replace any remaining gallery.html links with menu.html
    content = content.replace(/href="gallery\.html"/gi, 'href="menu.html"');
    content = content.replace(/>View Our Gallery</gi, '>Discover Our Menu<');
    content = content.replace(/>Browse the Gallery</gi, '>Discover Our Menu<');
  } else {
    content = content.replace(/href="gallery\.html"/gi, 'href="menu.html"');
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Cleaned Gallery navigation in: ${file}`);
  }
});
