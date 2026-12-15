/* Juegos gratis, juegos extra y cómo se desbloquean: pago único o anuncios. */
(function () {
  const B = window.B;
  const store = B.store;
  const ui = B.ui;

  /* ---------- Lo que puedes cambiar ---------- */

  // los demás juegos son extra
  const FREE = ['impostor', 'nunca', 'rey'];
  const ADS_NEEDED = 2;
  const UNLOCK_MS = 2 * 60 * 60 * 1000;

  // Pago único que abre todo. Debe llamarse igual en Google Play Console y en App Store Connect
  const PRODUCT_ID = 'brindis_completo';

  // Tus bloques de anuncios bonificados de AdMob (ca-app-pub-…/…). El de la app va en AndroidManifest.xml.
  // Solo se usan en la app publicada: vacíos, o en versiones de prueba, salen anuncios falsos que no pagan.
  const AD_UNIT = { android: '', ios: '' };

  // Identificadores públicos de prueba de Google. No los cambies
  const TEST_UNIT = {
    android: 'ca-app-pub-3940256099942544/5224354917',
    ios: 'ca-app-pub-3940256099942544/1712485313'
  };

  /* ---------- Entorno ---------- */

  function cap() { return window.Capacitor; }
  function isNative() { return !!(cap() && cap().isNativePlatform && cap().isNativePlatform()); }
  // en una app publicada DEBUG es false: ahí nunca hay compras ni anuncios simulados
  function testMode() { return isNative() ? cap().DEBUG === true : true; }
  function usingTestAds(unit) { return unit.indexOf('ca-app-pub-3940256099942544/') === 0; }

  /* ---------- Estado ---------- */

  function isExtra(id) { return FREE.indexOf(id) === -1; }

  // milisegundos que quedan. Si el reloj del móvil se atrasa, no se alarga el desbloqueo
  function remaining(id) {
    const left = (store.data.shop.until[id] || 0) - Date.now();
    return left > 0 && left <= UNLOCK_MS ? left : 0;
  }

  function isOpen(id) { return !isExtra(id) || store.data.shop.premium || remaining(id) > 0; }
  function adsSeen(id) { return Math.min(store.data.shop.ads[id] || 0, ADS_NEEDED - 1); }

  function remainingText(id) {
    const min = Math.ceil(remaining(id) / 60000);
    const h = Math.floor(min / 60);
    return (h ? h + ' h' : '') + (h && min % 60 ? ' ' : '') + (min % 60 || !h ? (min % 60) + ' min' : '');
  }

  /* ---------- Anuncios ---------- */

  let ready = null;

  // El SDK de anuncios solo se pone en marcha cuando alguien pide ver el primero
  function prepareAds(AdMob, unit) {
    if (!ready) {
      ready = (async function () {
        await AdMob.initialize({});
        try {
          let info = await AdMob.requestConsentInfo({});
          if (info.isConsentFormAvailable && info.status === 'REQUIRED') info = await AdMob.showConsentForm();
          if (!info.canRequestAds) throw new Error('sin consentimiento');
        } catch (e) {
          // la cuenta de prueba de Google no tiene formulario de consentimiento
          if (!usingTestAds(unit)) throw e;
        }
      })();
      ready.catch(function () { ready = null; });
    }
    return ready;
  }

  function withTimeout(promise, ms) {
    return Promise.race([promise, new Promise(function (_, no) { setTimeout(function () { no(new Error('tiempo agotado')); }, ms); })]);
  }

  // true si se vio entero, false si se cerró antes; lanza un error si no se pudo enseñar
  async function nativeAd() {
    const AdMob = cap().Plugins.AdMob;
    const platform = cap().getPlatform();
    const unit = (!testMode() && AD_UNIT[platform]) || TEST_UNIT[platform];
    if (!AdMob || !unit) throw new Error('anuncios no disponibles');
    await prepareAds(AdMob, unit);
    await withTimeout(AdMob.prepareRewardVideoAd({ adId: unit, npa: true }), 45000);

    const handles = [];
    try {
      return await new Promise(function (resolve, reject) {
        let rewarded = false;
        function on(name, fn) { handles.push(AdMob.addListener(name, fn)); }
        on('onRewardedVideoAdReward', function () { rewarded = true; });
        on('onRewardedVideoAdDismissed', function () { resolve(rewarded); });
        on('onRewardedVideoAdFailedToShow', function () { reject(new Error('no se pudo mostrar')); });
        AdMob.showRewardVideoAd().then(function () { rewarded = true; }, reject);
      });
    } finally {
      handles.forEach(function (h) { Promise.resolve(h).then(function (x) { if (x && x.remove) x.remove(); }); });
    }
  }

  let busy = false;

  /* Enseña un anuncio y lo apunta. Devuelve 'open', 'one', 'closed', 'error' o 'busy'. */
  async function watchAd(id) {
    if (busy) return 'busy';
    busy = true;
    try {
      const seen = isNative() ? await nativeAd() : await ui.fakeAd(adsSeen(id) + 1, ADS_NEEDED);
      if (!seen) return 'closed';
      const shop = store.data.shop;
      shop.ads[id] = adsSeen(id) + 1;
      if (shop.ads[id] >= ADS_NEEDED) {
        delete shop.ads[id];
        shop.until[id] = Date.now() + UNLOCK_MS;
      }
      store.save();
      return isOpen(id) ? 'open' : 'one';
    } catch (e) {
      console.warn('[Brindis] anuncio:', e && e.message);
      return 'error';
    } finally {
      busy = false;
    }
  }

  /* ---------- Compra ---------- */

  let product = null;
  let loading = null;
  let line = Promise.resolve();

  // el plugin comparte una sola conexión con la tienda: las llamadas van de una en una
  function inLine(fn) {
    const run = line.then(fn);
    line = run.catch(function () {});
    return run;
  }

  function billing() { return isNative() ? cap().Plugins.NativePurchases : null; }

  /* Pregunta a la tienda por el producto y su precio. Devuelve true si algo cambió. */
  function load() {
    const NP = billing();
    if (!NP || product) return Promise.resolve(false);
    if (!loading) {
      loading = inLine(function () {
        return withTimeout(NP.getProducts({ productIdentifiers: [PRODUCT_ID], productType: 'inapp' }), 15000);
      }).then(function (res) {
        product = (res.products || []).find(function (x) { return x.identifier === PRODUCT_ID; }) || null;
        return !!product;
      }).catch(function () { return false; }).then(function (ok) { loading = null; return ok; });
    }
    return loading;
  }

  /* Mira si esta cuenta ya compró y lo aplica. Nunca quita lo comprado: sin conexión la tienda responde vacío. */
  function sync() {
    const NP = billing();
    if (!NP) return Promise.resolve(false);
    return inLine(async function () {
      const res = await withTimeout(NP.getPurchases({ productType: 'inapp' }), 15000);
      // en Android purchaseState '1' es pagado (los pagos pendientes traen otro valor); en iOS no viene
      const mine = (res.purchases || []).find(function (x) {
        return x.productIdentifier === PRODUCT_ID && !x.revocationDate && (x.purchaseState === undefined || x.purchaseState === '1');
      });
      if (!mine) return false;
      setPremium(true);
      // Google devuelve el dinero a los 3 días si la compra no queda confirmada
      if (mine.isAcknowledged === false && mine.purchaseToken) await NP.acknowledgePurchase({ purchaseToken: mine.purchaseToken });
      return true;
    }).catch(function (e) {
      console.warn('[Brindis] compras:', e && e.message);
      return store.data.shop.premium;
    });
  }

  function canBuy() { return !!product || testMode(); }

  /* Devuelve 'ok', 'cancel', 'pending' o 'busy'. */
  async function buy() {
    if (busy) return 'busy';
    if (!canBuy()) return 'cancel';
    busy = true;
    try {
      if (!product) return await fakeBuy();
      const NP = billing();
      try {
        const t = await inLine(function () {
          // con límite: si la tienda no contesta nunca, la app no se queda esperando para siempre
          return withTimeout(NP.purchaseProduct({ productIdentifier: PRODUCT_ID, productType: 'inapp', quantity: 1 }), 600000);
        });
        if (t.productIdentifier === PRODUCT_ID) setPremium(true);
      } catch (e) {
        if (/pending/i.test((e && e.message) || '')) return 'pending';
      }
      // confirma la compra nueva y detecta la que ya se tenía
      await sync();
      return store.data.shop.premium ? 'ok' : 'cancel';
    } finally {
      busy = false;
    }
  }

  async function fakeBuy() {
    const ok = await ui.confirm({
      title: 'Compra de prueba',
      body: 'No se cobra nada. Sale porque el producto «' + PRODUCT_ID + '» todavía no existe en la tienda.',
      ok: 'Simular la compra'
    });
    if (ok) setPremium(true);
    return ok ? 'ok' : 'cancel';
  }

  async function restore() {
    const NP = billing();
    if (NP) await inLine(function () { return NP.restorePurchases(); }).catch(function () {});
    return sync();
  }

  function setPremium(on) {
    store.data.shop.premium = on;
    store.save();
  }

  B.shop = {
    adsNeeded: ADS_NEEDED,
    isExtra: isExtra,
    isOpen: isOpen,
    isPremium: function () { return store.data.shop.premium; },
    remaining: remaining,
    remainingText: remainingText,
    adsSeen: adsSeen,
    watchAd: watchAd,
    canBuy: canBuy,
    buy: buy,
    price: function () { return product ? product.priceString : ''; },
    load: load,
    sync: sync,
    restore: restore,
    testMode: testMode,
    undoTest: function () {
      if (!testMode()) return;
      store.data.shop = { premium: false, until: {}, ads: {} };
      store.save();
    },
    adPrivacy: function () {
      const AdMob = isNative() && cap().Plugins.AdMob;
      return AdMob ? AdMob.showPrivacyOptionsForm() : Promise.reject(new Error('sin anuncios'));
    },
    isNative: isNative
  };
})();
