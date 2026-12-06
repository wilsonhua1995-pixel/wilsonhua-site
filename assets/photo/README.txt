HEADSHOT (in use)
headshot.jpg is your photo. It starts large in the hero, then shrinks and
slides into a small circular avatar as you scroll past the hero: into the
left rail on desktop, or into the top mobile bar on narrow screens. If the
file is ever removed, both spots fall back to a "WH" placeholder badge
instead of a broken image.

TEACHING PHOTOS (not wired in yet)
The teaching section still shows three dashed "photo placeholder" boxes
(styles.css: .photo-placeholder). To add real photos:
1. Put image files in this folder, e.g. teaching-1.jpg, teaching-2.jpg, teaching-3.jpg
2. In index.html, find the three .photo-placeholder divs inside
   <div class="teaching__photos"> and replace each with:
   <img src="assets/photo/teaching-1.jpg" alt="Wilson Hua teaching a capstone class">
