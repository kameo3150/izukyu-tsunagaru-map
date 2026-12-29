(function () {
  'use strict';
  if (window.DogMetrics) return;
  const dogPage = location.hostname === 'kameo3150.github.io' && /^\/izukyu-tsunagaru-map\/inu-to-(izu|atami|ito|shimoda|kawazu|higashiizu|minamiizu|nishiizu|matsuzaki|nakaizu)\//.test(location.pathname);
  const config = window.DOG_IZU_CONFIG || { mode: dogPage ? 'live' : 'preview', version: '2026-12-29-optout', measurementId: 'G-KT9SG4RDYR', ownerOptOutKey: 'inu_to_izu_owner_optout', consentKey: 'dog_izu_analytics_consent' };
  const ALLOWED = new Set(['filter_change', 'view_spot', 'official_click', 'map_open', 'save_spot', 'affiliate_click']);
  let initialized = false, noticeReady = false, storageReadFailed = false;
  const temporary = new Map();
  function stored(key) { if (temporary.has(key)) return temporary.get(key); try { return localStorage.getItem(key); } catch (_) { storageReadFailed = true; return null; } }
  function remember(key, value) { try { localStorage.setItem(key, value); temporary.delete(key); return true; } catch (_) { temporary.set(key, value); return false; } }
  // A conservative local hint, NOT a determination of the visitor's legal jurisdiction.
  // Unknown/non-Japan settings retain affirmative opt-in; no IP/geo lookup is made.
  function japanHint() {
    try { return /^ja(?:-|$)/i.test(navigator.language || '') && Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Tokyo'; }
    catch (_) { return false; }
  }
  function browserBlocked() { return navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1'; }
  function defaultAllowed() { return !storageReadFailed && japanHint(); }
  function choiceAllowed() {
    const owner = stored(config.ownerOptOutKey), consent = stored(config.consentKey);
    return dogPage && config.mode === 'live' && owner !== '1' && !browserBlocked() && (consent === 'yes' || (consent === null && defaultAllowed()));
  }
  function permitted() { return noticeReady && choiceAllowed(); }
  function syncDisabled() { window['ga-disable-' + config.measurementId] = !permitted(); }
  function referrerOrigin() { try { return document.referrer ? new URL(document.referrer).origin + '/' : ''; } catch (_) { return ''; } }
  function knownCampaign() {
    // Preserve attribution for the site's published X campaign without forwarding arbitrary URL text.
    try {
      const q = new URL(location.href).searchParams;
      if (q.get('utm_source') !== 'x' || q.get('utm_medium') !== 'social' || q.get('utm_campaign') !== 'izu_dog_202610') return {};
      const content = q.get('utm_content');
      return { campaign_source: 'x', campaign_medium: 'social', campaign_name: 'izu_dog_202610', ...(['weekend','amusement','autumn','reviews','atami','ito','shimoda'].includes(content) ? { campaign_content: content } : {}) };
    } catch (_) { return {}; }
  }
  function initialize() {
    if (initialized || !permitted()) return;
    initialized = true;
    syncDisabled();
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { if (permitted()) window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    window.gtag('config', config.measurementId, {
      send_page_view: true,
      allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname, page_referrer: referrerOrigin(), ...knownCampaign()
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(config.measurementId);
    document.head.append(script);
  }
  function track(name, input) {
    if (!ALLOWED.has(name) || !permitted()) return false;
    initialize();
    // Enumerated site metadata only. No raw link, query, coordinates or user-entered search.
    const fields = ['spot_id', 'region', 'category', 'placement', 'partner', 'filter_type', 'enabled'];
    const payload = { site_version: '2026-12-29-optout', transport_type: 'beacon' };
    for (const field of fields) if (input && Object.hasOwn(input, field)) payload[field] = input[field];
    if (name === 'affiliate_click') {
      if (!['jalan', 'rakuten_travel'].includes(payload.partner)) return false;
      payload.affiliate_partner = payload.partner; // Retain 'partner' for existing reports.
      payload.page_path = location.pathname;
    }
    window.gtag('event', name, payload);
    return true;
  }
  function setConsent(yes) {
    if (!dogPage || config.mode !== 'live') return false;
    const persistent = remember(config.consentKey, yes ? 'yes' : 'no');
    syncDisabled(); if (yes) initialize(); return persistent;
  }
  function setOwnerExcluded(yes) {
    if (!dogPage || config.mode !== 'live') return false;
    const persistent = remember(config.ownerOptOutKey, yes ? '1' : '0');
    syncDisabled(); if (!yes) initialize(); return persistent;
  }
  function getState() {
    const consent = stored(config.consentKey), ownerExcluded = stored(config.ownerOptOutKey) === '1';
    return { consent, ownerExcluded, mode: config.mode, defaultAllowed: defaultAllowed(), enabled: choiceAllowed(), browserBlocked: browserBlocked() };
  }
  function activate() { noticeReady = true; syncDisabled(); initialize(); }
  window.DogMetrics = Object.freeze({ track, initialize, activate, setConsent, setOwnerExcluded, getState });
  if (typeof window.addEventListener === 'function') window.addEventListener('storage', function(event) {
    if (event.key !== config.consentKey && event.key !== config.ownerOptOutKey && event.key !== null) return;
    if (event.key === null) temporary.clear(); else temporary.delete(event.key);
    syncDisabled(); initialize();
  });
  // Wait for the readily accessible privacy notice/controls on each page.
  syncDisabled();
})();
