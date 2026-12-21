// Local paths only. Use as a standalone image for both DOM and Canvas.
export const trophySVG = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 300 300">
<defs>
<linearGradient id="au"><stop stop-color="#562100"/><stop offset=".1" stop-color="#ffc340"/><stop offset=".18" stop-color="#fff9b1"/><stop offset=".34" stop-color="#c67411"/><stop offset=".43" stop-color="#fff289"/><stop offset=".48" stop-color="#fffdeb"/><stop offset=".6" stop-color="#f6bb36"/><stop offset=".74" stop-color="#7c3705"/><stop offset=".82" stop-color="#ffbe27"/><stop offset=".93" stop-color="#fffad1"/><stop offset="1" stop-color="#bc6a09"/></linearGradient>
<linearGradient id="edge" x2=".65" y2="1"><stop stop-color="#fffde4"/><stop offset=".45" stop-color="#ffc83a"/><stop offset=".48" stop-color="#fffbad"/><stop offset=".51" stop-color="#8c4200"/><stop offset="1" stop-color="#ffad00"/></linearGradient>
<path id="brace" d="M93 53Q45 22 48 75T23 119Q48 117 54 146T105 174" fill="none" stroke-linecap="round"/>
</defs>
<g stroke="#602806" stroke-width="24"><use href="#brace"/><use href="#brace" transform="translate(300) scale(-1 1)"/></g>
<g stroke="url(#edge)" stroke-width="19"><use href="#brace"/><use href="#brace" transform="translate(300) scale(-1 1)"/></g>
<g stroke="#ffe997" stroke-width="2" fill="url(#au)">
<path d="M80 43H220L213 128Q210 158 170 187L163 218 205 242H95L137 218 130 187Q90 158 87 128Z"/>
<rect x="73" y="34" width="154" height="16" rx="6"/>
<rect x="125" y="185" width="50" height="12" rx="5"/>
<path d="M92 237H208L220 274H80Z" fill="#200e18"/>
<rect x="74" y="270" width="152" height="10" rx="3"/>
<rect x="111" y="242" width="78" height="23"/>
<circle cx="150" cy="110" r="47" fill="#623006"/>
<circle cx="150" cy="110" r="43" fill="url(#edge)"/>
<path d="M150 75 182 93 150 111 118 93Z" fill="#fffbe2"/>
<path d="M150 111V148L118 129V93Z" fill="#f4a10c"/>
<path d="M150 111 182 93V129L150 148Z" fill="#8b420a"/>
</g><path d="M150 245 136 254 150 262V245L164 245 150 254 164 262V245Z" fill="#461f00"/>
<path fill="white" d="M81 4 86 36 110 40 86 44 81 74 76 44 51 40 76 36ZM212 103 215 120 232 123 215 126 212 143 209 126 192 123 209 120Z"/>
</svg>`;
