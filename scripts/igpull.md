# Pulling a business's Instagram — for a session that HAS a browser

Verified working: 12 post photographs from a public profile, no login, no extension.
Run this in a session where `mcp__Claude_Browser__*` exists (the Claude desktop app),
then drop the files in the build's `assets/` folder.

    1  tabs_create                          (a tab pinned to a local file will refuse to navigate)
    2  navigate  https://www.instagram.com/<handle>/
    3  javascript_tool:

       (async () => {
         window.scrollTo(0, 2500); await new Promise(r=>setTimeout(r,2500));
         window.scrollTo(0, 5000); await new Promise(r=>setTimeout(r,2500));
         return JSON.stringify([...document.querySelectorAll('img')]
           .filter(i => i.naturalWidth >= 320 && /Photo by|May be an image/i.test(i.alt||''))
           .map(i => ({w:i.naturalWidth, h:i.naturalHeight, src:i.currentSrc||i.src, alt:i.alt})));
       })()

    4  curl each src with a browser User-Agent into assets/:
       curl -sL -A "Mozilla/5.0 ... Chrome/120 Safari/537.36" "<src>" -o assets/ig-N.jpg

THE ALT FILTER IS THE WHOLE TRICK. Without it you get 32x32 favicons and profile
pictures, which is exactly what a build reported as "only got the tiny profile pic".

Grid images run 480-640px. For a hero, open individual posts (/p/<shortcode>/) which
serve larger versions. Mine the captions too — they carry facts the website never states.
