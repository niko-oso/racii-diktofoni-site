/* Вариант 2: общий SVG-спрайт (иконки, сцены дальности, иллюстрации испытаний).
   Вставляется в начало body синхронно, поэтому <use href="#..."> работает и с file://, и на хостинге. */
(function () {
  var S = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></symbol>
<symbol id="i-phone" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></symbol>
<symbol id="i-cart" viewBox="0 0 24 24"><path d="M3 4h2.5l2.2 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20.5" r="1.2"/><circle cx="17.5" cy="20.5" r="1.2"/></symbol>
<symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-9.2-9.3C1.7 7.4 3.9 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.1 0 5.3 2.9 4.2 6.2C19.5 15.4 12 20 12 20z"/></symbol>
<symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></symbol>
<symbol id="i-cmp" viewBox="0 0 24 24"><path d="M6 20V10M12 20V4M18 20v-7"/></symbol>
<symbol id="i-arr" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
<symbol id="i-arl" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></symbol>
<symbol id="i-chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></symbol>
<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/></symbol>
<symbol id="i-truck" viewBox="0 0 24 24"><path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3.2v2.8h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></symbol>
<symbol id="i-doc" viewBox="0 0 24 24"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></symbol>
<symbol id="i-palette" viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0 0 18c1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7h2A4.6 4.6 0 0 0 21 10.6C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="10" cy="7.3" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.5" cy="7.3" r="1.2" fill="currentColor" stroke="none"/><circle cx="17.3" cy="10.8" r="1.2" fill="currentColor" stroke="none"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>
<symbol id="i-like" viewBox="0 0 24 24"><path d="M7 10v11"/><path d="M15 5.9 14 10h5.8a2 2 0 0 1 1.9 2.6l-2.3 7.6A2 2 0 0 1 17.5 21.6H4a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2h2.8a2 2 0 0 0 1.8-1.1L12 2.4a3.1 3.1 0 0 1 3 3.5Z"/></symbol>
<symbol id="i-dislike" viewBox="0 0 24 24"><path d="M17 14V3"/><path d="M9 18.1 10 14H4.2a2 2 0 0 1-1.9-2.6l2.3-7.6A2 2 0 0 1 6.5 2.4H20a2 2 0 0 1 2 2V12a2 2 0 0 1-2 2h-2.8a2 2 0 0 0-1.8 1.1L12 21.6a3.1 3.1 0 0 1-3-3.5Z"/></symbol>
<symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/></symbol>
<symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7zM19 16c.3 1.8.9 2.4 2.5 2.7-1.6.3-2.2.9-2.5 2.6-.3-1.7-.9-2.3-2.5-2.6 1.6-.3 2.2-.9 2.5-2.7z"/></symbol>
<symbol id="i-bot" viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13v1.5M15 13v1.5M9.5 17h5"/><circle cx="12" cy="3.5" r="1"/></symbol>
<symbol id="i-bolt" viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></symbol>
<symbol id="i-bat" viewBox="0 0 24 24"><rect x="3" y="7" width="16" height="10" rx="2.5"/><path d="M21 10.5v3M6.5 10v4M9.5 10v4M12.5 10v4"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></symbol>
<symbol id="i-cal" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></symbol>
<symbol id="i-drop" viewBox="0 0 24 24"><path d="M12 3.5s6 6.4 6 10.8A6 6 0 0 1 6 14.3C6 9.9 12 3.5 12 3.5z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/></symbol>
<symbol id="i-wave" viewBox="0 0 24 24"><path d="M2 12c2.5 0 2.5-6 5-6s2.5 12 5 12 2.5-12 5-12 2.5 6 5 6"/></symbol>
<symbol id="i-gauge" viewBox="0 0 24 24"><path d="M3.8 17.5a9 9 0 1 1 16.4 0"/><path d="M12 15.2 15.4 9.6"/><circle cx="12" cy="15.2" r="1.7"/><path d="M12 5.6v1.6M6.4 8.4l1.1 1.1M17.6 8.4l-1.1 1.1M3.9 13.2h1.5M18.6 13.2h1.5"/></symbol><symbol id="i-tune" viewBox="0 0 24 24"><path d="M4 7h8.5M16.5 7H20M4 17h2.5M10.5 17H20"/><circle cx="14.5" cy="7" r="2.2"/><circle cx="8.5" cy="17" r="2.2"/></symbol><symbol id="i-chip" viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/></symbol>
<symbol id="i-lock" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2"/></symbol>
<symbol id="i-noise" viewBox="0 0 24 24"><path d="M4 9v6M8 6v12M12 9v6M16 11v2M20 12h0"/></symbol>
<symbol id="i-signal" viewBox="0 0 24 24"><path d="M4 20v-3M9 20v-7M14 20V9M19 20V4"/></symbol>
<symbol id="i-box" viewBox="0 0 24 24"><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="i-minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>
<symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></symbol>
<symbol id="i-grid" viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></symbol>
<symbol id="i-gift" viewBox="0 0 24 24"><rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12M12 8v12.5M12 8S10.5 3.5 8 4.2C6 4.8 6.8 8 12 8zM12 8s1.5-4.5 4-3.8C18 4.8 17.2 8 12 8z"/></symbol>
<symbol id="i-ruler" viewBox="0 0 24 24"><path d="M3 16.5 16.5 3 21 7.5 7.5 21z"/><path d="m7 12.5 2 2M10 9.5l2 2M13 6.5l2 2"/></symbol>
<symbol id="i-route" viewBox="0 0 24 24"><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7.5a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H16"/></symbol>
<symbol id="i-percent" viewBox="0 0 24 24"><path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.2"/><circle cx="17" cy="17" r="2.2"/></symbol>
<symbol id="i-tent" viewBox="0 0 24 24"><path d="M3 20 12 4l9 16zM12 4v16M9 20l3-6 3 6"/></symbol>
<symbol id="i-helmet" viewBox="0 0 24 24"><path d="M3 17h18M5 17v-3a7 7 0 0 1 14 0v3"/><path d="M10 7.5V5h4v2.5"/></symbol>
<symbol id="i-fish" viewBox="0 0 24 24"><path d="M3 12c3-4.5 7-6 10.5-6 3 0 5.5 2.5 7.5 6-2 3.5-4.5 6-7.5 6C10 18 6 16.5 3 12zM3 12 1.5 8M3 12l-1.5 4"/><circle cx="16" cy="11" r=".9"/></symbol>
<symbol id="i-car" viewBox="0 0 24 24"><path d="M4 16v-3.5L6 7.5A2 2 0 0 1 7.9 6h8.2A2 2 0 0 1 18 7.5l2 5V16M3 16h18v2.5H3z"/><circle cx="7.5" cy="13" r="1"/><circle cx="16.5" cy="13" r="1"/></symbol>
<symbol id="i-cup" viewBox="0 0 24 24"><path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2M12 3v2"/></symbol>
<symbol id="i-guard" viewBox="0 0 24 24"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="M12 8v5M12 16v.5"/></symbol>
<symbol id="i-mount" viewBox="0 0 24 24"><path d="M2 20 9 8l4 6 2.5-3.5L22 20z"/><path d="m7.3 11 1.7 1.5 1.5-1.4"/></symbol>
<symbol id="i-radio" viewBox="0 0 24 24"><rect x="6" y="8" width="12" height="13" rx="2.5"/><path d="M9 8V3M9.5 12h5M9.5 15h5"/></symbol>
<symbol id="i-mic" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></symbol>
<symbol id="i-antenna" viewBox="0 0 24 24"><path d="M12 21V9M8.5 21h7"/><circle cx="12" cy="7" r="1.6"/><path d="M8.6 3.8a4.6 4.6 0 0 0 0 6.4M15.4 3.8a4.6 4.6 0 0 1 0 6.4"/></symbol>
<symbol id="i-headset" viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="7" rx="1.5"/><rect x="17" y="13" width="4" height="7" rx="1.5"/><path d="M19 20c0 1-1 1.5-3 1.5h-3"/></symbol>
<symbol id="i-zoom" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/></symbol>
<symbol id="i-full" viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></symbol>
<symbol id="i-info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.5"/></symbol>
<symbol id="i-flask" viewBox="0 0 24 24"><path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/></symbol>
<symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></symbol>
<symbol id="i-share" viewBox="0 0 24 24"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/></symbol>
<symbol id="i-store" viewBox="0 0 24 24"><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5V20h16V9.5M4 9.5h16M9.5 20v-5.5h5V20"/></symbol>
<symbol id="i-trash" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12.5A1.5 1.5 0 0 0 8.5 21h7a1.5 1.5 0 0 0 1.5-1.5L18 7M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7"/></symbol><symbol id="i-bld" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10.5 21v-3h3v3"/></symbol>
<symbol id="i-bed" viewBox="0 0 24 24"><path d="M3 6v14M3 16h18v4M21 16v-3.5a3 3 0 0 0-3-3h-7V16"/><circle cx="7" cy="12.5" r="2"/></symbol>
<symbol id="i-factory" viewBox="0 0 24 24"><path d="M3 21h18M4 21V11l5 3v-3l5 3v-3l5 3V4h2v17"/><path d="M8 18h2M13 18h2"/></symbol>
<symbol id="i-leaf" viewBox="0 0 24 24"><path d="M5 19C5 10.5 10.5 5 20 4c-.4 9.6-6 15-14.5 15"/><path d="M5 19l8-8"/></symbol>
<symbol id="i-users" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.9-3.4 3.3-5.2 6-5.2s5.1 1.8 6 5.2"/><circle cx="16.8" cy="9" r="2.6"/><path d="M16.5 14.3c2.4.2 4 1.9 4.6 4.7"/></symbol>
<symbol id="i-team" viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="3"/><path d="M6.5 20c.7-3.3 2.8-5 5.5-5s4.8 1.7 5.5 5"/><circle cx="5" cy="10" r="2.2"/><path d="M2 18.5c.4-2.2 1.5-3.4 3.3-3.6"/><circle cx="19" cy="10" r="2.2"/><path d="M22 18.5c-.4-2.2-1.5-3.4-3.3-3.6"/></symbol>
<symbol id="i-crowd" viewBox="0 0 24 24"><circle cx="8" cy="6" r="2.2"/><circle cx="16" cy="6" r="2.2"/><path d="M4 12.5c.5-2 2-3.1 4-3.1s3.5 1.1 4 3.1M12 12.5c.5-2 2-3.1 4-3.1s3.5 1.1 4 3.1"/><circle cx="12" cy="14" r="2.4"/><path d="M7.5 21c.6-2.4 2.3-3.7 4.5-3.7s3.9 1.3 4.5 3.7"/><circle cx="4" cy="15.5" r="1.8"/><circle cx="20" cy="15.5" r="1.8"/></symbol>
<symbol id="i-coin" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M10 16V8h3a2.2 2.2 0 0 1 0 4.4h-4.5M8.5 14.3h4"/></symbol>
<symbol id="i-coins" viewBox="0 0 24 24"><ellipse cx="9" cy="6.5" rx="5.5" ry="2.5"/><path d="M3.5 6.5v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-4"/><path d="M3.5 10.5v4c0 1.4 2.5 2.5 5.5 2.5 1 0 1.9-.1 2.7-.3"/><ellipse cx="16" cy="13.5" rx="5" ry="2.3"/><path d="M11 13.5v4c0 1.3 2.2 2.3 5 2.3s5-1 5-2.3v-4"/></symbol>
<symbol id="i-wallet" viewBox="0 0 24 24"><path d="M4 8V6.5A2.5 2.5 0 0 1 6.5 4H17v4"/><rect x="4" y="8" width="16.5" height="12" rx="2.5"/><path d="M16 14h1.5"/></symbol>
<symbol id="i-card" viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/></symbol>
<symbol id="i-logo" viewBox="0 0 26 26"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 4v14.5h8.5"/><path d="M15.6 8.4a4.6 4.6 0 0 1 0 6.2M18.9 5.6a9 9 0 0 1 0 11.8" opacity=".7"/></g><circle cx="9" cy="4" r="2.1" fill="currentColor"/></symbol>
<symbol id="i-lion" viewBox="62 318 420 372"><defs> <linearGradient id="lionGrad" gradientUnits="userSpaceOnUse" x1="227" y1="322" x2="312" y2="678"> <stop style="stop-color:var(--lion-1,#22E5F8)"/> <stop offset=".48" style="stop-color:var(--lion-2,#2EA6FF)"/> <stop offset="1" style="stop-color:var(--lion-3,#485BFF)"/> </linearGradient></defs><g fill="url(#lionGrad)" fill-rule="evenodd"><path d="M103 599C81 571 69 539 69 502C69 402 160 323 264 323C322 323 367 346 382 387C360 362 335 351 297 351C187 351 94 440 94 550C94 568 97 584 103 599Z"/> <path d="M224 674C163 659 125 611 125 548C125 470 188 404 267 390C262 402 261 415 265 427C206 450 167 502 167 565C167 610 188 650 224 674Z"/> <path d="M329 672C258 687 196 636 196 565C196 512 231 471 281 449C302 440 314 431 326 416C331 410 336 406 343 403C324 383 295 394 298 423L289 430C275 402 289 371 320 370C341 369 357 380 367 393C390 401 411 413 425 426C431 432 433 438 434 446L469 479Q476 486 471 491L458 502Q456 504 456 500L451 487L439 485L451 499C460 511 451 527 425 527Q416 527 408 525L403 532C417 541 441 539 454 531C462 555 451 575 429 585C416 562 388 548 364 548C310 548 297 619 352 658C274 647 239 552 311 488C226 507 207 637 329 672ZM383 435C396 435 405 435 416 440L424 460Q416 455 405 453Q392 451 383 435Z"/></g></symbol>

<!-- ===== Сцены дальности: 240×120. Линия связи — цветом акцента ===== -->
<symbol id="sc-city" viewBox="0 0 240 120"><rect width="240" height="120" fill="#DCE7F5"/>
<g fill="#B5C6DB"><rect x="0" y="52" width="22" height="68"/><rect x="26" y="40" width="18" height="80"/><rect x="48" y="58" width="26" height="62"/><rect x="96" y="36" width="20" height="84"/><rect x="150" y="46" width="24" height="74"/><rect x="196" y="38" width="18" height="82"/><rect x="218" y="56" width="22" height="64"/></g>
<g fill="#7189AA"><rect x="8" y="70" width="30" height="50"/><rect x="42" y="46" width="28" height="74"/><rect x="74" y="78" width="26" height="42"/><rect x="104" y="60" width="34" height="60"/><rect x="142" y="72" width="22" height="48"/><rect x="168" y="42" width="30" height="78"/><rect x="202" y="66" width="30" height="54"/></g>
<g fill="#DCE7F5" opacity=".55"><rect x="47" y="54" width="5" height="5"/><rect x="57" y="54" width="5" height="5"/><rect x="47" y="66" width="5" height="5"/><rect x="57" y="78" width="5" height="5"/><rect x="110" y="68" width="5" height="5"/><rect x="122" y="68" width="5" height="5"/><rect x="110" y="82" width="5" height="5"/><rect x="173" y="50" width="5" height="5"/><rect x="185" y="62" width="5" height="5"/><rect x="173" y="76" width="5" height="5"/><rect x="185" y="88" width="5" height="5"/><rect x="14" y="80" width="5" height="5"/><rect x="210" y="74" width="5" height="5"/></g>
<rect y="110" width="240" height="10" fill="#4F6587"/>
<path d="M56 40 Q 120 14 183 36" fill="none" stroke-width="2" stroke-dasharray="4 4" style="stroke:var(--acc)"/>
<circle cx="56" cy="40" r="4.5" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/><circle cx="183" cy="36" r="4.5" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/></symbol>

<symbol id="sc-forest" viewBox="0 0 240 120"><rect width="240" height="120" fill="#DDE9E4"/>
<path d="M0 74 Q 60 54 120 66 T 240 60 V120 H0z" fill="#B7CDBF"/>
<g fill="#6C9A7B"><path d="M10 96 22 58 34 96z"/><path d="M30 96 44 50 58 96z"/><path d="M62 96 72 64 82 96z"/><path d="M84 96 98 48 112 96z"/><path d="M118 96 128 62 138 96z"/><path d="M140 96 154 52 168 96z"/><path d="M172 96 182 64 192 96z"/><path d="M196 96 210 46 224 96z"/><path d="M222 96 232 66 242 96z"/></g>
<g fill="#3F6D51"><path d="M0 120 14 78 28 120z"/><path d="M22 120 38 70 54 120z"/><path d="M50 120 62 84 74 120z"/><path d="M70 120 86 74 102 120z"/><path d="M98 120 112 80 126 120z"/><path d="M120 120 136 72 152 120z"/><path d="M148 120 160 84 172 120z"/><path d="M168 120 184 76 200 120z"/><path d="M196 120 210 82 224 120z"/><path d="M216 120 230 74 244 120z"/></g>
<path d="M44 50 Q 128 24 210 46" fill="none" stroke-width="2" stroke-dasharray="4 4" style="stroke:var(--acc)"/>
<circle cx="44" cy="50" r="4.5" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/><circle cx="210" cy="46" r="4.5" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/></symbol>

<symbol id="sc-open" viewBox="0 0 240 120"><rect width="240" height="120" fill="#E1EAF2"/>
<path d="M0 70 Q 70 56 140 64 T 240 58 V120 H0z" fill="#BFD0AE"/>
<path d="M0 86 Q 90 72 170 82 T 240 80 V120 H0z" fill="#9EBB80"/>
<path d="M0 104 Q 120 90 240 100 V120 H0z" fill="#86A766"/>
<path d="M108 120 C 118 100 132 88 150 74" fill="none" stroke="#EADFC2" stroke-width="7" stroke-linecap="round"/>
<g stroke="#5D6B7D" stroke-width="2"><path d="M24 92V60M218 84V54"/></g>
<path d="M24 58 Q 120 34 218 52" fill="none" stroke-width="2" stroke-dasharray="4 4" style="stroke:var(--acc)"/>
<circle cx="24" cy="58" r="4.5" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/><circle cx="218" cy="52" r="4.5" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/></symbol>

<symbol id="sc-water" viewBox="0 0 240 120"><rect width="240" height="120" fill="#E0EAF4"/>
<path d="M0 66 Q 60 58 120 64 T 240 62 V120 H0z" fill="#A9BED2"/>
<rect y="70" width="240" height="50" fill="#7EB1CD"/>
<g stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"><path d="M40 84h26M96 92h30M150 82h22M60 104h34M150 106h40M190 92h20"/></g>
<path d="M0 74 Q 16 66 36 70 L 40 120 H0z" fill="#6E8C74"/><path d="M240 72 Q 222 64 204 70 L 200 120 H240z" fill="#6E8C74"/>
<path d="M22 64 Q 120 38 220 62" fill="none" stroke-width="2" stroke-dasharray="4 4" style="stroke:var(--acc)"/>
<circle cx="22" cy="64" r="4.5" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/><circle cx="220" cy="62" r="4.5" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/></symbol>

<symbol id="sc-mount" viewBox="0 0 240 120"><rect width="240" height="120" fill="#DFE8F3"/>
<path d="M0 96 50 34 82 70 118 18 168 80 196 52 240 96V120H0z" fill="#91A5BF"/>
<path d="M50 34 62 49 55 47 46 52zM118 18 133 36 124 33 116 39 108 33z" fill="#fff"/>
<path d="M0 104 Q 60 86 120 98 T 240 96 V120 H0z" fill="#6F8F76"/>
<path d="M118 20 Q 160 40 206 96" fill="none" stroke-width="2" stroke-dasharray="4 4" style="stroke:var(--acc)"/>
<circle cx="118" cy="20" r="4.5" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/><circle cx="206" cy="96" r="4.5" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/></symbol>

<symbol id="sc-house" viewBox="0 0 240 120"><rect width="240" height="120" fill="#E6EBF2"/>
<rect x="40" y="18" width="160" height="96" rx="4" fill="#fff" stroke="#9AACC4" stroke-width="2"/>
<path d="M40 50h160M40 82h160M120 18v32M86 50v32M160 82v32" stroke="#C3CFDE" stroke-width="2"/>
<rect x="52" y="90" width="22" height="24" fill="#D7E0EB"/><rect x="170" y="58" width="20" height="16" fill="#D7E0EB"/><rect x="56" y="26" width="28" height="16" fill="#D7E0EB"/>
<rect y="114" width="240" height="6" fill="#8295AF"/>
<path d="M70 34 Q 150 60 178 100" fill="none" stroke-width="2" stroke-dasharray="4 4" style="stroke:var(--acc)"/>
<circle cx="70" cy="34" r="4.5" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/><circle cx="178" cy="100" r="4.5" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/><circle cx="104" cy="68" r="4.5" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/></symbol>

<symbol id="sc-road" viewBox="0 0 240 120"><rect width="240" height="120" fill="#E1E9F2"/>
<path d="M0 64 Q 80 52 160 60 T 240 56 V120 H0z" fill="#B9C9AE"/>
<path d="M96 64h48l66 56H30z" fill="#7C8696"/><path d="M118 66h4l3 10h-10zM117 82h6l4 16h-14zM115 104h10l4 16h-18z" fill="#fff" opacity=".8"/>
<rect x="104" y="68" width="18" height="9" rx="2" fill="#405069"/><rect x="128" y="90" width="26" height="13" rx="3" fill="#2D3A4F"/>
<path d="M113 66 Q 125 46 141 88" fill="none" stroke-width="2" stroke-dasharray="4 4" style="stroke:var(--acc)"/>
<circle cx="113" cy="66" r="4" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/><circle cx="141" cy="88" r="4.5" style="fill:var(--acc)" stroke="#fff" stroke-width="2"/></symbol>

<!-- ===== Иллюстрации испытаний: 320×200 ===== -->
<symbol id="lb-radio" viewBox="0 0 40 90"><rect x="8" y="0" width="7" height="30" rx="3.5" fill="#1C2433"/><rect x="0" y="24" width="40" height="66" rx="8" fill="#253046"/><rect x="6" y="32" width="28" height="16" rx="3" fill="#9FD0E6"/><text x="20" y="43.5" text-anchor="middle" font-family="Onest,sans-serif" font-size="7.5" font-weight="700" fill="#0B1A2E">CH 08</text><g fill="#3A4862"><rect x="6" y="54" width="8" height="6" rx="2"/><rect x="16" y="54" width="8" height="6" rx="2"/><rect x="26" y="54" width="8" height="6" rx="2"/><rect x="6" y="63" width="8" height="6" rx="2"/><rect x="16" y="63" width="8" height="6" rx="2"/><rect x="26" y="63" width="8" height="6" rx="2"/><rect x="6" y="72" width="8" height="6" rx="2"/><rect x="16" y="72" width="8" height="6" rx="2"/><rect x="26" y="72" width="8" height="6" rx="2"/></g></symbol>

<symbol id="lb-power" viewBox="0 0 320 200"><rect width="320" height="200" fill="#E3EAF3"/>
<use href="#lb-radio" x="30" y="58" width="44" height="100"/>
<path d="M74 132 C 96 132 98 110 120 110" fill="none" stroke="#2B3446" stroke-width="4" stroke-linecap="round"/>
<rect x="120" y="76" width="110" height="68" rx="10" fill="#253046"/><rect x="130" y="86" width="90" height="32" rx="5" fill="#0E1626"/>
<text x="138" y="100" font-family="Onest,sans-serif" font-size="9" fill="#9FD0E6" opacity=".8">RF POWER</text><text x="212" y="113" text-anchor="end" font-family="Onest,sans-serif" font-size="15" font-weight="800" style="fill:var(--acc-2)">4.8 W</text>
<circle cx="138" cy="131" r="5" fill="#3A4862"/><circle cx="154" cy="131" r="5" fill="#3A4862"/><rect x="190" y="127" width="30" height="8" rx="4" style="fill:var(--acc)"/>
<path d="M230 110h20" stroke="#2B3446" stroke-width="4"/><rect x="250" y="94" width="46" height="32" rx="6" fill="#3A4862"/><g stroke="#253046" stroke-width="3"><path d="M258 98v24M266 98v24M274 98v24M282 98v24M290 98v24"/></g></symbol>

<symbol id="lb-ant" viewBox="0 0 320 200"><rect width="320" height="200" fill="#E3EAF3"/>
<rect x="28" y="40" width="196" height="122" rx="12" fill="#253046"/><rect x="40" y="52" width="172" height="98" rx="6" fill="#0E1626"/>
<g stroke="#9FD0E6" stroke-opacity=".14"><path d="M40 72h172M40 92h172M40 112h172M40 132h172M74 52v98M108 52v98M142 52v98M176 52v98"/></g>
<path d="M48 70 C 90 70 100 136 126 136 S 162 70 204 70" fill="none" stroke-width="3" style="stroke:var(--acc-2)"/>
<circle cx="126" cy="136" r="4" style="fill:var(--acc)"/>
<path d="M224 120h32" stroke="#2B3446" stroke-width="4"/><rect x="252" y="40" width="10" height="120" rx="5" fill="#1C2433"/><rect x="248" y="150" width="18" height="16" rx="3" fill="#3A4862"/></symbol>

<symbol id="lb-range" viewBox="0 0 320 200"><rect width="320" height="200" fill="#DFE9F3"/>
<path d="M0 120 Q 80 104 160 114 T 320 108 V200 H0z" fill="#A8C190"/><path d="M0 150 Q 120 132 320 146 V200 H0z" fill="#8DAE72"/>
<path d="M130 200 C 150 170 172 140 210 118" fill="none" stroke="#E8DCBD" stroke-width="12" stroke-linecap="round"/>
<use href="#lb-radio" x="36" y="64" width="40" height="90"/><use href="#lb-radio" x="248" y="58" width="36" height="82"/>
<path d="M48 64 Q 160 10 262 60" fill="none" stroke-width="2.5" stroke-dasharray="6 6" style="stroke:var(--acc)"/>
<rect x="128" y="22" width="64" height="26" rx="13" fill="#fff"/><text x="160" y="39.5" text-anchor="middle" font-family="Onest,sans-serif" font-size="12" font-weight="800" fill="#0B1A2E">4,2 км</text></symbol>

<symbol id="lb-proto" viewBox="0 0 320 200"><rect width="320" height="200" fill="#E3EAF3"/>
<rect x="34" y="30" width="150" height="146" rx="10" fill="#fff"/><rect x="84" y="22" width="50" height="16" rx="5" fill="#9AACC4"/>
<text x="50" y="66" font-family="Onest,sans-serif" font-size="11" font-weight="800" fill="#0B1A2E">ПРОТОКОЛ ТЕСТА</text>
<g fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="stroke:var(--acc)"><path d="m50 88 4 4 7-8M50 112l4 4 7-8M50 136l4 4 7-8"/></g>
<g stroke="#C9D3E0" stroke-width="4" stroke-linecap="round"><path d="M72 88h92M72 112h80M72 136h88M50 158h60"/></g>
<use href="#lb-radio" x="206" y="58" width="44" height="100"/><rect x="258" y="96" width="40" height="62" rx="7" fill="#253046"/><rect x="264" y="104" width="28" height="18" rx="3" fill="#9FD0E6"/></symbol>
</defs>
<symbol id="b-tg" viewBox="0 0 24 24"><defs><linearGradient id="bTgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2AABEE"/><stop offset="1" stop-color="#229ED9"/></linearGradient></defs><circle cx="12" cy="12" r="12" fill="url(#bTgG)"/><path fill="#fff" d="M16.906 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></symbol>
<symbol id="b-max" viewBox="0 0 1000 1000"><defs><linearGradient id="mxB"><stop offset="0" stop-color="#00f"/><stop offset="1" stop-opacity="0"/><stop offset="1" stop-opacity="0"/></linearGradient><linearGradient id="mxA"><stop offset="0" stop-color="#4cf"/><stop offset=".662" stop-color="#53e"/><stop offset="1" stop-color="#93d"/></linearGradient><linearGradient id="mxC" x1="117.847" x2="1000" y1="760.536" y2="500" gradientUnits="userSpaceOnUse" href="#mxA"/><radialGradient id="mxD" cx="-87.392" cy="1166.116" r="500" fx="-87.392" fy="1166.116" gradientTransform="rotate(51.356 1551.478 559.3)scale(2.42703433 1)" gradientUnits="userSpaceOnUse" href="#mxB"/></defs><rect width="1000" height="1000" fill="url(#mxC)" ry="249.681"/><rect width="1000" height="1000" fill="url(#mxD)" ry="249.681"/><path fill="#fff" fill-rule="evenodd" d="M508.211 878.328c-75.007 0-109.864-10.95-170.453-54.75-38.325 49.275-159.686 87.783-164.979 21.9 0-49.456-10.95-91.248-23.36-136.873-14.782-56.21-31.572-118.807-31.572-209.508 0-216.626 177.754-379.597 388.357-379.597 210.785 0 375.947 171.001 375.947 381.604.707 207.346-166.595 376.118-373.94 377.224m3.103-571.585c-102.564-5.292-182.499 65.7-200.201 177.024-14.6 92.162 11.315 204.398 33.397 210.238 10.585 2.555 37.23-18.98 53.837-35.587a189.8 189.8 0 0 0 92.71 33.032c106.273 5.112 197.08-75.794 204.215-181.95 4.154-106.382-77.67-196.486-183.958-202.574Z" clip-rule="evenodd"/></symbol>
  <symbol id="b-2gis" viewBox="-6 0 14934 15494"><path fill="#29B24A" d="M11081.41 9218.29c-2695.72,13.7 -3131.78,1697.02 -3277.11,3120.34l-66.06 629.52 -541.83 0 -66.06 -629.52c-145.33,-1423.32 -594.61,-3106.65 -3197.84,-3120.34 -436.06,-930.68 -621.06,-1683.39 -621.06,-2531.9 0,-2121.25 1678.22,-4105.74 4162.45,-4105.74 2484.28,0 4136.06,1970.73 4136.06,4119.49 0.01,834.76 -79.27,1587.47 -528.55,2518.15l0 0zm-3633.89 -9210.56c-4096.39,0 -7452.84,3476.21 -7452.84,7732.41 0,4270.01 3356.45,7746.16 7452.84,7746.16 4136,0 7479.23,-3476.15 7479.23,-7746.16 0,-4256.19 -3343.23,-7732.41 -7479.23,-7732.41z"/></symbol>
  <symbol id="b-ym" viewBox="1.5 .5 13 16"><path d="M8 1C4.6862 1 2 3.6862 2 7C2 8.6563 2.6711 10.156 3.7565 11.2417C4.8422 12.328 7.4 13.9 7.55 15.55C7.57249 15.7974 7.7516 16 8 16C8.2484 16 8.42751 15.7974 8.45 15.55C8.6 13.9 11.1578 12.328 12.2435 11.2417C13.3289 10.156 14 8.6563 14 7C14 3.6862 11.3138 1 8 1Z" fill="#FF4433"/><path d="M8.00002 9.10015C9.15982 9.10015 10.1 8.15994 10.1 7.00015C10.1 5.84035 9.15982 4.90015 8.00002 4.90015C6.84023 4.90015 5.90002 5.84035 5.90002 7.00015C5.90002 8.15994 6.84023 9.10015 8.00002 9.10015Z" fill="white"/></symbol>
<symbol id="p-mir" viewBox="28 10 358 102"><linearGradient id="mirG" x1="370" x2="290" gradientUnits="userSpaceOnUse"><stop stop-color="#1F5CD7"/><stop stop-color="#02AEFF" offset="1"/></linearGradient><path d="m31 13h33c3 0 12-1 16 13 3 9 7 23 13 44h2c6-22 11-37 13-44 4-14 14-13 18-13h31v96h-32v-57h-2l-17 57h-24l-17-57h-3v57h-31m139-96h32v57h3l21-47c4-9 13-10 13-10h30v96h-32v-57h-2l-21 47c-4 9-14 10-14 10h-30m142-29v29h-30v-50h98c-4 12-18 21-34 21" fill="#0f754e"/><path d="m382 53c4-18-8-40-34-40h-68c2 21 20 40 39 40" fill="url(#mirG)"/></symbol>
<symbol id="p-visa" viewBox="0 7.5 24 9"><path fill="#1434CB" d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z"/></symbol>
<symbol id="p-mc" viewBox="0 0 38 24"><circle cx="12" cy="12" r="10" fill="#EB001B"/><circle cx="26" cy="12" r="10" fill="#F79E1B"/><path fill="#FF5F00" d="M19 4.86A10 10 0 0 1 19 19.14 10 10 0 0 1 19 4.86z"/></symbol>
<symbol id="p-sbp" viewBox="0 0 207 120"><path d="M0 26.12l14.532 25.975v15.844L.017 93.863z" fill="#5b57a2"/><path d="M55.797 42.643l13.617-8.346 27.868-.026-41.485 25.414z" fill="#d90751"/><path d="M55.72 25.967l.077 34.39-14.566-8.95V0l14.49 25.967z" fill="#fab718"/><path d="M97.282 34.271l-27.869.026-13.693-8.33L41.231 0l56.05 34.271z" fill="#ed6f26"/><path d="M55.797 94.007V77.322l-14.566-8.78.008 51.458z" fill="#63b22f"/><path d="M69.38 85.737L14.531 52.095 0 26.12l97.223 59.583-27.844.034z" fill="#1487c9"/><path d="M41.24 120l14.556-25.993 13.583-8.27 27.843-.034z" fill="#017f36"/><path d="M.017 93.863l41.333-25.32-13.896-8.526-12.922 7.922z" fill="#984995"/><g transform="translate(0 13)"><path d="M206.665 34.254v29.338h-10.476v-20.58h-10.087v20.58h-10.476v-29.34h31.039z" fill="#1D1D1B"/><path clip-rule="evenodd" d="M154.11 64.64c9.379 0 16.343-5.75 16.343-14.466 0-8.437-5.138-13.915-13.725-13.915-3.963 0-7.233 1.395-9.696 3.802.588-4.975 4.795-8.607 9.427-8.607 1.069 0 9.117-.017 9.117-.017l4.55-8.71s-10.103.23-14.8.23c-10.732.188-17.981 9.943-17.981 21.79 0 13.804 7.07 19.894 16.766 19.894zm.058-20.667c3.482 0 5.896 2.288 5.896 6.2 0 3.52-2.145 6.422-5.896 6.43-3.588 0-6.002-2.688-6.002-6.37 0-3.913 2.414-6.26 6.002-6.26z" fill="#1D1D1B" fill-rule="evenodd"/><path d="M128.818 53.77s-2.474 1.426-6.17 1.696c-4.247.126-8.032-2.557-8.032-7.324 0-4.65 3.34-7.315 7.926-7.315 2.812 0 6.532 1.949 6.532 1.949s2.722-4.995 4.132-7.493c-2.582-1.957-6.021-3.03-10.021-3.03-10.095 0-17.914 6.582-17.914 15.83 0 9.366 7.349 15.795 17.914 15.6 2.953-.11 7.027-1.146 9.51-2.741z" fill="#1D1D1B"/></g></symbol>
</svg>`;
  document.body.insertAdjacentHTML('afterbegin', S);
})();
