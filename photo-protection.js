/* Discourage routine image saving without disabling gallery navigation. */
(() => {
 'use strict';
 document.querySelectorAll('img').forEach(img => {
  img.draggable = false;
  img.setAttribute('data-photo-protected', '');
 });
 const regions = '[data-photo],.photo,#format-panel,.stage-scene,.booking-photo,.footer-logo,.hero-brand-orbit';
 function imageTarget(target) {
  if (!(target instanceof Element)) return false;
  if (target.closest('img,[data-photo-protected],'+regions)) return true;
  const viewer=target.closest('#media-dialog');
  return Boolean(viewer && !document.querySelector('#photo-full')?.hidden);
 }
 document.addEventListener('contextmenu', event => {
  if (imageTarget(event.target)) event.preventDefault();
 }, true);
 document.addEventListener('dragstart', event => {
  if (imageTarget(event.target)) event.preventDefault();
 }, true);
 // Remove only explicit photo download links, preserving viewing and contact links.
 document.querySelectorAll('a[download]').forEach(link => {
  if (/\.(?:jpe?g|png|webp|avif|gif)(?:[?#]|$)/i.test(link.getAttribute('href') || '')) link.remove();
 });
})();
