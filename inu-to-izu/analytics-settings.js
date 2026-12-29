(function () {
  'use strict';
  const metrics = window.DogMetrics;
  if (!metrics || metrics.getState().mode !== 'live') return;
  const style = document.createElement('style');
  style.textContent = '.dog-metrics-panel{position:fixed;z-index:120;bottom:60px;left:16px;right:16px;max-width:610px;max-height:calc(85vh - 60px);overflow:auto;margin:auto;padding:18px;background:#fff;color:#263238;border:1px solid #b9cdcc;border-radius:12px;box-shadow:0 8px 35px #15244830;font:14px/1.7 sans-serif}.dog-metrics-panel[hidden]{display:none!important}.dog-metrics-panel p{margin:0 0 10px}.dog-metrics-panel h2{font-size:16px;margin:0 0 8px}.dog-metrics-policy{margin:12px 0}.dog-metrics-policy summary{cursor:pointer;text-decoration:underline;color:#244e50;font-weight:700;padding:4px}.dog-metrics-policy h3{font-size:14px;margin:12px 0 4px}.dog-metrics-controls{display:flex;flex-wrap:wrap;gap:8px}.dog-metrics-controls button,.dog-metrics-open{font:12px/1.5 sans-serif;min-height:44px;padding:9px 13px;background:#edf5f3;color:#244e50;border:1px solid #b9cdcc;border-radius:7px;cursor:pointer}.dog-metrics-open{position:fixed;z-index:45;right:12px;bottom:12px;box-shadow:0 2px 10px #15244820}.dog-metrics-controls button:focus-visible,.dog-metrics-open:focus-visible,.dog-metrics-policy summary:focus-visible{outline:3px solid #d77c17;outline-offset:3px}.dog-metrics-owner{border-top:1px solid #dce2e8;margin-top:18px;padding-top:14px}.dog-metrics-owner p{font-size:12px;line-height:1.7}.dog-metrics-owner button{font-size:12px;min-height:44px;padding:9px 13px;border:1px solid #b9cdcc;border-radius:7px;background:#edf5f3;color:#244e50;cursor:pointer}#privacy{max-height:85vh;overflow:auto}';
  document.head.append(style);
  function currentStatus() {
    const state = metrics.getState();
    if (state.ownerExcluded) return 'このブラウザは運営者の計測除外中です。';
    if (state.browserBlocked) return 'ブラウザの追跡拒否設定により計測していません。';
    if (state.enabled) return '現在は閲覧・予約リンクの利用状況をGoogleアナリティクスで計測します。';
    return '現在はGoogleアナリティクスで計測していません。';
  }
  function ownerControls(container, onChange) {
    const section = document.createElement('div'); section.className = 'dog-metrics-owner';
    const text = document.createElement('p'), button = document.createElement('button'), result = document.createElement('p');
    button.type = 'button'; result.setAttribute('role', 'status');
    function refresh() {
      const excluded = metrics.getState().ownerExcluded;
      text.textContent = excluded ? 'このブラウザは、閲覧・操作の計測から除外しています。' : '運営者・制作確認用：このブラウザの閲覧を計測から除外できます。設定は端末・ブラウザごとに必要です。';
      button.textContent = excluded ? 'このブラウザの除外を解除する' : 'このブラウザの閲覧を除外する';
    }
    button.addEventListener('click', function () {
      const persistent = metrics.setOwnerExcluded(!metrics.getState().ownerExcluded);
      refresh(); onChange();
      result.textContent = persistent ? '設定を保存しました。過去のアクセスは変更しません。' : '保存できないため、このページを開いている間だけ反映します。';
    });
    window.addEventListener('storage', refresh);
    section.append(text, button, result); container.append(section); refresh();
  }
  const privacy = document.getElementById('privacy');
  if (privacy && document.getElementById('consent-banner')) {
    ownerControls(privacy, function(){
      const state = metrics.getState(), banner = document.getElementById('consent-banner');
      const info = document.getElementById('privacy-copy');
      if (banner) banner.hidden = state.ownerExcluded || state.consent !== null || state.browserBlocked;
      if (info) info.textContent = currentStatus();
      const bannerCopy = document.getElementById('banner-copy');
      if (bannerCopy) bannerCopy.textContent = state.enabled ? 'Googleアナリティクスで閲覧状況を計測します。いつでも停止できます。' : 'Googleアナリティクスによる閲覧状況の計測を許可しますか？';
    });
    // Old cached homepage HTML must not start default measurement without the updated notice.
    if (document.getElementById('external-transmission-policy') && typeof metrics.activate === 'function') metrics.activate();
    return;
  }
  const panel = document.createElement('aside'); panel.className = 'dog-metrics-panel';
  panel.setAttribute('aria-label', 'プライバシーポリシー・アクセス計測設定');
  const heading = document.createElement('h2'); heading.textContent = 'プライバシー・アクセス計測設定';
  const message = document.createElement('p');
  const controls = document.createElement('div'); controls.className = 'dog-metrics-controls';
  const status = document.createElement('p'); status.setAttribute('role', 'status');
  [['計測を停止する', false], ['計測を許可する', true]].forEach(function ([label, yes]) {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = label;
    button.addEventListener('click', function () {
      const persistent = metrics.setConsent(yes);
      message.textContent = currentStatus() + ' 計測しなくてもサイトを利用できます。';
      status.textContent = (persistent ? '設定を保存しました。' : '保存できないため、このページを開いている間だけ反映します。');
    });
    controls.append(button);
  });
  const close = document.createElement('button'); close.type = 'button'; close.textContent = '閉じる';
  close.addEventListener('click', function () { panel.hidden = true; }); controls.append(close);
  const details = document.createElement('details'); details.className = 'dog-metrics-policy';
  const summary = document.createElement('summary'); summary.textContent = '外部送信の詳細・プライバシーポリシー';
  const policy = document.createElement('div'); policy.innerHTML = "<h3>Google アナリティクス（GA4）</h3>\n<p><strong>送信先：</strong>Google LLC。アクセス状況、閲覧・予約導線の利用状況を把握し、サイト改善に活用するためGoogleアナリティクスを利用します。</p>\n<p><strong>送信する情報：</strong>Cookie等の識別子、ブラウザ・端末情報（言語、画面サイズ等）、閲覧ページ、参照元、滞在や操作・広告リンクのクリックに関する情報、接続時のIPアドレス（GoogleはGA4でIPアドレスを記録・保存せず、地域の推定等に利用すると説明しています）。氏名、連絡先、現在地の座標や検索の入力内容を当サイトからGA4に意図的に送信することはありません。広告のパーソナライズ・Googleシグナルは無効にしています。</p>\n<p><strong>計測の停止：</strong>日本語・日本時間の端末設定では、以前に拒否していなければ初期状態で計測します。それ以外・判定できない場合は許可後に計測します。「計測を停止する」で今後のGA4計測を止められます。設定はこのブラウザに保存され、別の端末やブラウザでは再設定が必要です。保存情報の削除後は初期設定に戻ります。設定の保存ができない場合は今開いているページにのみ反映されます。過去に送信済みの情報は消去されません。拒否してもサイトの検索・保存・閲覧を利用できます。<a href=\"https://tools.google.com/dlpage/gaoptout?hl=ja\" target=\"_blank\" rel=\"noopener noreferrer\">Google公式オプトアウト アドオン（対応ブラウザのみ）</a>も利用できます。</p>\n<p><a href=\"https://policies.google.com/technologies/partner-sites?hl=ja\" target=\"_blank\" rel=\"noopener noreferrer\">Googleによる情報の利用</a>／<a href=\"https://policies.google.com/privacy?hl=ja\" target=\"_blank\" rel=\"noopener noreferrer\">Googleプライバシーポリシー</a></p>\n<h3>広告・外部サービス</h3>\n<p>A8.net（株式会社ファンコミュニケーションズ）の掲載広告では、広告表示・クリック等の計測のためIPアドレス、ブラウザ情報、Cookie、広告表示・閲覧・クリック情報等が送信される場合があります。送信先で広告の配信・集計、成果確認に利用されます。<a href=\"https://www.a8.net/compliance/external-transmission-discipline.php\" target=\"_blank\" rel=\"noopener noreferrer\">A8.net 外部送信の案内</a>。ブラウザでサードパーティCookieを制限できます。GA4の停止設定はA8.netや予約先の計測には適用されません。広告であるリンクを通じて予約されると、当サイトに報酬が発生する場合があります。</p>\n<p>地図や地図用プログラムの表示時にはOpenStreetMap Foundation（地図タイル）、UNPKG（地図ライブラリの配信）へ接続し、IPアドレス、ブラウザ情報、地図の表示範囲等が送信される場合があります。目的は地図機能の提供・配信です。<a href=\"https://osmfoundation.org/wiki/Privacy_Policy\" target=\"_blank\" rel=\"noopener noreferrer\">OpenStreetMap プライバシー</a>／<a href=\"https://unpkg.com/about\" target=\"_blank\" rel=\"noopener noreferrer\">UNPKG 案内</a>。保存した施設やGA4の計測設定はブラウザ内に記録します。</p>\n<p style=\"font-size:.9em\">更新：2026年12月29日</p>";
  details.append(summary, policy);
  const refresh = () => { message.textContent = currentStatus() + ' 計測しなくてもサイトを利用できます。'; };
  panel.append(heading, message, controls, status, details); ownerControls(panel, refresh);
  const open = document.createElement('button'); open.type = 'button'; open.className = 'dog-metrics-open'; open.textContent = 'プライバシー・計測設定';
  open.addEventListener('click', function () { refresh(); panel.hidden = !panel.hidden; });
  const state = metrics.getState(); panel.hidden = state.ownerExcluded || state.consent !== null || state.browserBlocked === true;
  refresh(); document.body.append(open, panel); window.addEventListener('storage', refresh);
  if (typeof metrics.activate === 'function') metrics.activate();
})();
