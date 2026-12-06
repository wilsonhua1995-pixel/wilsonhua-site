No logo image files are wired in yet — the partner strip currently shows
text labels (index.html: .partner-logo spans in the "partners" section).

To add real logos:
1. Put logo files here, ideally transparent PNG or SVG, e.g. unsw.svg, wwf.svg, undp-mongolia.svg
2. In index.html, there are two identical .partners__set blocks (the second
   is a duplicate for the seamless scroll). Replace each
   <span class="partner-logo">...</span> with:
   <img class="partner-logo" src="assets/logos/unsw.svg" alt="UNSW">
3. You will want to add a small CSS rule for img.partner-logo
   (height: 28px; width: auto; filter: brightness(0) invert(1); opacity: .7;)
   in styles.css so logos sit at a consistent height and match the dark theme.
