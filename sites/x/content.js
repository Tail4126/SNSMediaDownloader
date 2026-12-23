// SPDX-License-Identifier: Apache-2.0 OR MIT
/**
 * sites/x/content.js
 * ==================================================================
 * X（Twitter）用のアダプタ。
 *
 * interceptor.js が集めたメディア URL を受け取って保持し、
 * 「どれが投稿か」「どれがメディアか」といった X 特有の判断をして、
 * SMDCore.start() へアダプタを渡します。
 *
 * postId() と mediaContainers() は、投稿の表示が変わるたびに呼ばれるので軽く作ってあります。
 * 本文や表示名まで読む readPost() は、保存するときだけ呼ばれます。
 * ==================================================================
 */

(() => {
    "use strict";

    // ----------------------------------------------------------------
    // 画面の作り
    //
    // 2026 年 12 月ごろから、X の画面は新しい作り（部品に data-slot="xds-…" が付くもの）に変わり、
    // それまで目印にしていた data-testid がほとんど無くなりました。代わりに、操作バーのボタンや画像のリンクには
    // data-engagement-action が、タイムラインの投稿の見出し・本文には "{id}-author" のような id が付いています。
    // 新しい作りへの切り替えは段階的に行われることがあるので、古い作りの目印も残して、どちらでも動くようにしています。
    // ----------------------------------------------------------------

    /** 画像（新しい作り）。拡大表示を開くリンクで、href は "/ユーザー名/status/123/photo/1" です */
    const PHOTO = 'a[data-engagement-action="media"]';

    /**
     * 画像を覆うリンク（新しい作りで、ログインしていないとき）。PHOTO の目印は付かず、次の形になります。
     *   <div（メディア 1 件）><div inert><img></div><a href="/ユーザー名/status/123/photo/1">…</a></div>
     * リンクは画像を包まず、画像の上に重なっているだけなので、メディア 1 件は親の <div> とします（mediaContainers 参照）。
     * 格子の最後の 1 件が動画のときは、静止画と同じ形で並び、リンクの先だけが "/video/4" になります。
     * inert は、このリンクの直前にある画像の枠に限って見ます（拡大表示のカルーセルの inert は、項目そのものに付きます）。
     */
    const COVER = 'div[inert] + a:is([href*="/photo/"], [href*="/video/"])[href*="/status/"]';

    /**
     * 動画の再生欄（新しい作り）。中の再生位置のバーも同じ形なので、入れ子の内側は mediaContainers で取り除きます。
     * aria-label（「動画」）は表示言語で変わるので使いません。
     */
    const PLAYER = 'div[data-press-control][role="group"]';

    /** 動画・GIF の再生欄（新旧）。MEDIA のうち、静止画ではないもの */
    const VIDEO_BOX = `${PLAYER}, div:is([data-testid="videoPlayer"], [data-testid="videoComponent"])`;

    /** メディアを包む要素（新旧） */
    const BOXES = `${PHOTO}, ${VIDEO_BOX}, div[data-testid="tweetPhoto"]`;

    /**
     * メディアの要素。COVER に当てはまるのは画像を覆うリンクで、数えるのはその親です。
     * 新しい作りの GIF は、再生欄の印もリンクも無い <video> だけなので、<video> も探します
     * （ほかの要素の中にある <video> は、その要素で数えるので飛ばします。mediaContainers 参照）。
     */
    const MEDIA = `${BOXES}, ${COVER}, video`;

    /** 操作バーの中にあるボタン（返信・いいね・いいね取り消し。新旧） */
    const ACTIONS = '[data-engagement-action="reply"], [data-engagement-action="like"], '
        + '[data-testid="reply"], [data-testid="like"], [data-testid="unlike"]';

    /**
     * まだ「いいね」していない、いいねボタン。
     * 新しい作りは、いいね済みかどうかを aria-pressed で表します（済みなら "true"）。古い作りは testid が別です。
     */
    const LIKE = '[data-engagement-action="like"] button:not([aria-pressed="true"]), [data-testid="like"]';

    /**
     * いいね済みのボタン（新旧）。いいねのボタンが押された後、本当にいいねが付いたかを確かめるのに使います。
     * ログインしていないとき（ログインの案内が出るだけ）や、注意書きの付いた投稿（先にメニューが開く）では、
     * 押しただけではいいねは付きません。
     */
    const LIKED = '[data-engagement-action="like"] button[aria-pressed="true"], [data-testid="unlike"]';

    /**
     * 投稿のコンテナ（<article>）。新しい作りでは引用された投稿も <article> になり、引用の枠の中に入れ子で
     * 置かれるので、入れ子の内側（引用）は投稿 1 件として数えません（その投稿のメディアは外側の投稿から除きます）。
     */
    const ARTICLE = "article:not(article *)";

    /**
     * 引用の枠。新旧どちらも div[role="link"] です（新しい作りでは data-slot="embedded-tweet-frame" も付きます）。
     * 要素から親をたどって、投稿のコンテナより先にこれに当たれば、引用の中です。
     */
    const QUOTE = 'div[role="link"]';

    /**
     * メディアの持ち主を決める境目。メディア要素から親をたどって、最初に当たるものが
     *   - 投稿のコンテナ（article）なら、その投稿自身のメディア
     *   - 引用の枠なら、引用された投稿のメディア
     *   - リンクカード（新しい作りは別のタブで開く外部リンク、古い作りは data-testid が "card." で始まる要素）なら、
     *     リンク先のプレビュー
     * です。
     */
    const MEDIA_SCOPE = `${ARTICLE}, ${QUOTE}, a[target="_blank"], [data-testid^="card."]`;

    /**
     * 投稿へのリンクのパスを分解する。
     * "/ユーザー名/status/123" のほか、"/i/web/status/123" の形にも対応します。
     */
    const STATUS_PATH = /^\/([^/]+)\/(?:web\/)?status\/(\d+)/;

    /** 投稿そのものへのリンクのパス（"/photo/1" や "/analytics" などが後ろに付かないもの） */
    const PLAIN_STATUS = /^\/[^/]+\/(?:web\/)?status\/\d+\/?$/;

    /** ユーザーのページへのリンクのパス（"/ユーザー名"） */
    const PROFILE_PATH = /^\/\w{1,50}$/;

    /**
     * 投稿日時のリンク（新しい作りのタイムライン）。古い作りは、リンクの中の <time> で見分けます。
     * 新しい作りには <time> が無いので、投稿日時は投稿 ID から求めます（timeOf 参照）。
     */
    const TIME_LINK = 'a[id$="-time"][href*="/status/"], a[href*="/status/"] time';

    /** 投稿の見出し（表示名と "@ユーザー名" のリンクが入っている所。新旧） */
    const AUTHOR = '[id$="-author"], div[data-testid="User-Name"]';

    /** 本文。新しい作りのタイムラインは "{id}-text"、古い作りは testid です */
    const TEXT = '[id$="-text"], div[data-testid="tweetText"]';

    /**
     * 新しい作りの投稿のページの本文（TEXT が無いとき）。dir="auto" の付いた <div> のうち、リンクの外にある最初のものです
     * （表示名も同じ形ですが、ユーザーのページへのリンクの中にあります）。lang 属性は、言語が分からない本文には付きません。
     */
    const PLAIN_TEXT = 'div[dir="auto"]:not(a *)';

    /**
     * 画像の拡大表示（"/ユーザー名/status/123/photo/1" などで開く、黒い背景の画面）。
     * 拡大された画像と、その下の返信・いいねの並び（操作バー）は、投稿の <article> の外にあり、
     * この要素が両方を囲んでいます。そこで、この要素も投稿 1 件のコンテナとして扱います。
     * 右側の会話欄の <article> もこの中にありますが、そちらは今までどおりふつうの投稿として扱います
     * （postRoot に当てはまる要素のうち、いちばん近いものが持ち主になるため）。
     * 新しい作りは data-slot="xds-modal-surface"、古い作りは aria-modal="true" の付いたダイアログです。
     * 投稿の作成など、ほかのダイアログも同じ形ですが、URL が拡大表示の形でなければ対象外になります（viewerMatch 参照）。
     */
    const VIEWER = 'div[role="dialog"]:is([data-slot="xds-modal-surface"], [aria-modal="true"])';

    /** 投稿 1 件のコンテナ。タイムラインの投稿（入れ子でない article）と、画像の拡大表示です */
    const POST_ROOT = `${ARTICLE}, ${VIEWER}`;

    /**
     * 拡大表示で、メディアを 1 件ずつ包む要素。
     *   新しい作り（2 件以上）… カルーセルの項目。投稿のメディアがすべて、投稿の中と同じ順に並びます
     *     （表示していない項目には inert が付き、画像は近いものから読み込まれます）
     *   古い作り … スワイプで閉じられる範囲
     * 新しい作りでメディアが 1 件のときは、どちらも無いので、画像・動画そのものから探します（viewerContainers 参照）。
     */
    const VIEWER_ITEM = '[aria-roledescription][role="group"] [role="listitem"]';
    const VIEWER_MEDIA = `${VIEWER_ITEM}, [data-testid="swipe-to-dismiss"]`;

    /** 新しい作りの拡大表示で、メディアが 1 件のときに探すもの */
    const VIEWER_SINGLE = `${PLAYER}, video, img[src^="https://pbs.twimg.com/media/"]`;

    /** 拡大表示の URL。[1] がユーザー名、[2] が投稿 ID、[3] が何件目か（1 始まり） */
    const VIEWER_PATH = /^\/([^/]+)\/status\/(\d+)\/(?:photo|video)\/(\d+)/;

    /** X の投稿 ID（Snowflake）に詰められた時刻の起点（2010-11-04T01:42:54.657Z） */
    const EPOCH = 1288834974657n;

    /**
     * 動画のサムネイル（<video poster>）の URL から、キャッシュの鍵を作るための部分を取り出す。
     *   VIDEO_ID   … 古い形（…/amplify_video_thumb/{メディア ID}/…）。[1] がメディア ID
     *   THUMB_NAME … 新しい形（pbs.twimg.com/media/{名前}.jpg。2026 年ごろから）。[1] が名前
     * 新しい形は静止画の URL と同じ形なので、サムネイルだけを見て静止画と取り違えないよう注意が要ります（scrapeOne 参照）。
     */
    const VIDEO_ID = /\/(?:ext_tw_video_thumb|amplify_video_thumb)\/(\d+)\//;
    const THUMB_NAME = /^https:\/\/pbs\.twimg\.com\/media\/([\w-]{1,40})(?:[.?]|$)/;

    /**
     * 受け入れるメディアの条件。ページ側のスクリプトが偽のデータを送ってきても弾けるよう絞ります。
     * URL は X のメディア配信ホスト（pbs.twimg.com / video.twimg.com）の https だけです。ホスト名のすぐ後ろに「/」が
     * 来ることまで確かめるので、"https://pbs.twimg.com.example/" や "https://pbs.twimg.com@example/" のような
     * 別のホストを指す URL は当てはまりません（保存する前に、バックグラウンドでも URL を解析して確かめ直します）。
     */
    const MEDIA_URL = /^https:\/\/(?:pbs|video)\.twimg\.com\//;
    const KINDS = new Set(["photo", "video", "animated_gif"]);
    const EXTS = new Set(["jpg", "jpeg", "png", "webp", "gif", "mp4"]);

    /** キャッシュに覚えておく件数の上限。超えたら古いものから捨てます */
    const CACHE_LIMIT = 2000;

    /**
     * 1 通の知らせで受け付ける件数と、1 投稿のメディア数の上限（X は 2026 年から 4 件を超えて添付できるように
     * なり、5 件以上はカルーセル表示になりましたが、上限の 32 件には十分な余裕があります）。
     * ページ側のスクリプトが巨大な偽の知らせを送ってきても、処理が重くならず、
     * 1 回のボタンで際限なく保存が始まることもないようにします。
     */
    const ENTRY_LIMIT = 1000;
    const LIST_LIMIT = 32;

    /** キャッシュのキーの形（投稿 ID、"v" + 動画のメディア ID、または "m" + 動画のサムネイルの名前） */
    const CACHE_KEY = /^(?:v?\d{1,25}|m[\w-]{1,40})$/;

    /**
     * メディア 1 件の情報が安全に使える形か確かめる。
     * X の API の応答 1 つで何百件も届くので、URL は解析せず、文字列の頭だけで確かめます（MEDIA_URL 参照）。
     *
     * @param {unknown} m
     * @returns {boolean}
     */
    const isValidMedia = (m) =>
        KINDS.has(m?.kind) && EXTS.has(m.ext) && typeof m.url === "string" && MEDIA_URL.test(m.url);

    /**
     * interceptor.js から届いたメディア情報。キーは投稿 ID、"v" + 動画のメディア ID、または "m" + 動画のサムネイルの名前。
     * 値は画面上の並びと同じ順の配列で、URL が分からなかったものは null です。
     * @type {Map<string, (object|null)[]>}
     */
    const cache = new Map();

    // interceptor.js（MAIN world）からの postMessage を受け取ります。
    // 同じウィンドウのページ側スクリプトも同じ形で送れてしまうため、中身は必ず検証します。
    addEventListener("message", (e) => {
        if (e.source !== window || e.data?.channel !== "smd-cache") return;

        const entries = e.data.entries;
        if (entries === null || typeof entries !== "object") return;

        let seen = 0;
        for (const id in entries) {
            if ((seen += 1) > ENTRY_LIMIT) break;

            const list = entries[id];
            if (!CACHE_KEY.test(id) || !Array.isArray(list) || list.length === 0 || list.length > LIST_LIMIT) continue;
            if (!list.some(Boolean) || !list.every((m) => m === null || isValidMedia(m))) continue;

            // 使う項目だけを写し取ります（ページ側が足した余計な項目は持ち込みません）。
            cache.delete(id); // 入れ直して新しい位置へ（Map は挿入順を保つので、先頭が一番古い）
            cache.set(id, list.map((m) => m && { kind: m.kind, url: m.url, ext: m.ext }));
        }

        while (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value);
    });

    /**
     * 要素が引用ツイート（内側の投稿）に属しているか。X の引用は div[role="link"] で囲まれています。
     * 投稿のコンテナ（入れ子でない article）と引用の枠のうち、近いほうを 1 回の closest で探し、
     * 引用の枠のほうが近ければ引用の中です。新しい作りでは引用の枠の中に <article> が入れ子になっていますが、
     * それは ARTICLE に当てはまらないので、たどる途中で止まらずに引用の枠まで進みます。
     *
     * @param {Element} el
     * @returns {boolean}
     */
    const isQuoted = (el) => el.closest(`${QUOTE}, ${ARTICLE}`)?.tagName === "DIV";

    /**
     * 投稿内の要素を探し、引用部分のものを除いて返す。
     *
     * @param {string} selector
     * @param {Element} root
     * @returns {Element[]}
     */
    const own = (selector, root) => [...root.querySelectorAll(selector)].filter((el) => !isQuoted(el));

    /**
     * 投稿内の要素を探し、引用部分のものを除いた最初の 1 つを返す。
     *
     * 最初に見つかるものは、ほぼ必ず投稿自身のものです（引用は本文の後ろにあるため）。
     * そこで、まず querySelector で 1 つだけ探します。querySelector は見つけた時点で探すのをやめるので、
     * 投稿の中を最後まで調べる querySelectorAll よりずっと軽く済みます。
     * それが引用の中のものだったときだけ、全部を順に調べます。
     *
     * @param {string} selector
     * @param {Element} root
     * @returns {Element|null}
     */
    const firstOwn = (selector, root) => {
        const first = root.querySelector(selector);
        if (first === null || !isQuoted(first)) return first;

        for (const el of root.querySelectorAll(selector)) {
            if (!isQuoted(el)) return el;
        }
        return null;
    };

    /**
     * 投稿自身へのリンクを探す。投稿日時のリンク（新しい作りは "{id}-time"、古い作りは <time> を含むもの）がそれです。
     * 最初に見つかるものは、ほぼ必ず投稿自身のものなので（引用は本文の後ろにあるため）、
     * まずそれを確かめ、違ったときだけ全部のリンクを調べます。
     * 投稿のページの新しい作りには、どちらの目印も無いので、後ろに "/photo/1" などが付かないリンクを探します。
     *
     * @param {Element} root
     * @returns {HTMLAnchorElement|null}
     */
    const statusLink = (root) => {
        const time = root.querySelector(TIME_LINK);
        if (time && !isQuoted(time)) return time.closest("a");

        const links = own('a[href*="/status/"]', root);
        return links.find((a) => a.querySelector("time") || PLAIN_STATUS.test(a.pathname)) ?? links[0] ?? null;
    };

    /**
     * 投稿のパスを分解する。リンクが無い場合（投稿詳細ページなど）は、今開いている URL を使います。
     *
     * @param {Element} root
     * @returns {RegExpExecArray|null} [1] がユーザー名（または "i"）、[2] が投稿 ID
     */
    const matchStatus = (root) => STATUS_PATH.exec(statusLink(root)?.pathname ?? location.pathname);

    /**
     * 投稿のコンテナが、画像の拡大表示か。
     * postRoot に当てはまるのは <article> と拡大表示（<div>）だけなので、要素名を見るだけで分かります。
     *
     * @param {Element} root
     * @returns {boolean}
     */
    const isViewer = (root) => root.tagName === "DIV";

    /**
     * 要素が、拡大表示の右側の会話欄（<article> の中）ではないか。
     *
     * @param {Element} el
     * @returns {boolean}
     */
    const outsideArticle = (el) => el.closest("article") === null;

    /**
     * 拡大表示している投稿のパスを分解する。
     * ふだんは今開いている URL から読みます。URL が拡大表示の形でない（URL が変わる前に描かれたなど）ときは、
     * 操作バーの「表示数」のリンク（"/ユーザー名/status/123/analytics"）から読みます。
     *
     * @param {Element} root - 拡大表示
     * @returns {RegExpExecArray|null} [1] がユーザー名、[2] が投稿 ID
     */
    const viewerMatch = (root) => {
        const here = VIEWER_PATH.exec(location.pathname);
        if (here) return here;

        for (const a of root.querySelectorAll('a[href*="/status/"]')) {
            if (outsideArticle(a)) return STATUS_PATH.exec(a.pathname);
        }
        return null;
    };

    /**
     * 拡大表示の中の、画像・動画を包む要素（右側の会話欄の中のものは除く）。
     * 新しい作りでメディアが 1 件のときは、メディアを包む目印が無いので、画像なら画像の親、動画なら再生欄を返します。
     *
     * @param {Element} root - 拡大表示
     * @returns {Element[]}
     */
    const viewerContainers = (root) => {
        const items = [...root.querySelectorAll(VIEWER_MEDIA)].filter(outsideArticle);
        if (items.length > 0) return items;

        for (const el of root.querySelectorAll(VIEWER_SINGLE)) {
            if (!outsideArticle(el)) continue;
            const box = el.tagName === "IMG" ? el.parentElement : el.closest(PLAYER) ?? el.parentElement;
            return box ? [box] : [];
        }
        return [];
    };

    /**
     * 新しい作りの拡大表示で、カルーセルに並んでいるメディアの数（カルーセルが無ければ 0）。
     *
     * @param {Element} root - 拡大表示
     * @returns {number}
     */
    const carouselCount = (root) => [...root.querySelectorAll(VIEWER_ITEM)].filter(outsideArticle).length;

    /**
     * 画面にある、指定した投稿の <article>（後ろのタイムラインや、拡大表示の右側の会話欄）。
     * 投稿へのリンクで見分けます。引用として入れ子になっている <article> は対象にしません。
     * 保存するときなど、たまにしか呼ばれません。
     *
     * @param {string} id - 投稿 ID
     * @returns {Element[]}
     */
    const articlesOf = (id) =>
        [...document.querySelectorAll(ARTICLE)].filter((a) => STATUS_PATH.exec(statusLink(a)?.pathname ?? "")?.[2] === id);

    /**
     * 投稿 ID から投稿日時を求める。X の投稿 ID は、上位のビットに投稿した時刻（ミリ秒）が入っています。
     * 新しい作りの画面には投稿日時の機械向けの表記（<time datetime>）が無いので、ふだんはこれを使います。
     *
     * @param {string} id
     * @returns {string|null} ISO 8601
     */
    const timeOf = (id) => {
        try {
            return new Date(Number((BigInt(id) >> 22n) + EPOCH)).toISOString();
        } catch {
            return null;
        }
    };

    /**
     * この投稿のメディアコンテナ（アダプタの mediaContainers）。
     *
     * 拡大表示では、表示中の 1 件を包む要素だけを返します。拡大表示は 1 件ずつ切り替えて見せるので、
     * 個別ボタンは付けず、メインボタン（全件の保存）といいね連動保存だけを動かします。
     * 総数は mediaCount で別に伝えます。
     *
     * @param {Element} root
     * @returns {Element[]}
     */
    const mediaContainers = (root) => {
        if (isViewer(root)) {
            // ほかのダイアログ（投稿の作成など）は、メディアが無いか、URL が拡大表示の形でないので見送られます。
            // プロフィール画像の拡大表示（"/ユーザー名/photo"）は、投稿の URL ではないので対象外です。
            const items = viewerContainers(root);
            if (items.length === 0 || !viewerMatch(root)) return [];

            // 新しい作りのカルーセルでは、表示していない項目に inert が付いています。
            return [items.find((el) => !el.hasAttribute("inert")) ?? items[0]];
        }

        // この投稿自身のメディアだけを残します（引用とリンクカードの中のものは除く）。
        // 親をたどるのは 1 件につき 1 回だけです。最初に当たった境目がこの投稿のコンテナなら、
        // 途中に引用の枠もリンクカードも無かった、と分かります。
        const found = [];
        for (const el of root.querySelectorAll(MEDIA)) {
            let box = el;
            if (el.tagName === "VIDEO") {
                // 再生欄や画像のリンクの中の <video> は、その要素で数えます。
                // どれにも入っていない <video>（新しい作りの GIF）は、親の要素をメディア 1 件とします。
                if (el.parentElement?.closest(BOXES)) continue;
                box = el.parentElement;
                if (!box) continue;
            } else if (el.matches(COVER)) {
                // 画像を覆うリンク（ログインしていないとき）は、画像とリンクの両方を包む親を、メディア 1 件とします。
                box = el.parentElement;
            }
            if (box.closest(MEDIA_SCOPE) === root) found.push(box);
        }

        // 入れ子（動画プレイヤーの中のサムネイルや再生位置のバー等）は外側だけを残します。
        // ほとんどの投稿は 1 件なので、そのときは比べる必要がありません。
        if (found.length < 2) return found;
        return found.filter((el) => !found.some((other) => other !== el && other.contains(el)));
    };

    /**
     * 投稿者の表示名のリンクを探す（引用部分のものは除く）。
     * 見出し（AUTHOR）があればその中から、無ければ投稿全体から探します（新しい作りの投稿のページには見出しの目印がありません）。
     * アイコンのリンク（プロフィール画像を含む）と、"@ユーザー名" のリンクは除きます。
     * ユーザー名が分かっているときは、そのユーザーのページへのリンクに限ります
     * （「○○さんがリポストしました」のリンクを拾わないように）。
     *
     * @param {Element} root
     * @param {string|null} screenName - 分からなければ null
     * @returns {HTMLAnchorElement|null}
     */
    const nameLink = (root, screenName) => {
        const want = screenName === null ? null : `/${screenName}`.toLowerCase();
        const header = firstOwn(AUTHOR, root);

        for (const scope of header ? [header, root] : [root]) {
            for (const a of own('a[href^="/"]', scope)) {
                const href = a.getAttribute("href") ?? "";
                if (!PROFILE_PATH.test(href) || (want !== null && href.toLowerCase() !== want)) continue;
                if (a.querySelector('img[src*="/profile_images/"]')) continue;

                const text = a.textContent.trim();
                if (text && !text.startsWith("@")) return a;
            }
        }
        return null;
    };

    /**
     * 本文を読む。本文の目印（TEXT）が無ければ、見出しの目印（AUTHOR）も無い投稿（新しい作りの投稿のページ）に限って、
     * PLAIN_TEXT で探します。見出しの目印がある投稿で本文の目印が無ければ、本文の無い投稿です。
     *
     * @param {Element} root
     * @returns {string}
     */
    const textOf = (root) => {
        const el = firstOwn(TEXT, root) ?? (firstOwn(AUTHOR, root) === null ? firstOwn(PLAIN_TEXT, root) : null);
        return el?.textContent ?? "";
    };

    /**
     * 投稿情報をすべて読む（アダプタの readPost）。保存するときだけ呼ばれます。
     *
     * @param {Element} root
     * @returns {object|null}
     */
    const readPost = (root) => (isViewer(root) ? readViewer(root) : readArticle(root));

    /**
     * 拡大表示している投稿の情報を読む。
     * 拡大表示には表示名や本文が無いので、同じ投稿の <article>（右側の会話欄か、後ろのタイムライン）から読みます。
     * どこにも無いとき（右側の会話欄を閉じていて、後ろの画面にも出ていないなど）は、URL から分かることだけで作ります。
     *
     * @param {Element} root - 拡大表示
     * @returns {object|null}
     */
    const readViewer = (root) => {
        const match = viewerMatch(root);
        if (!match) return null;

        const id = match[2];
        for (const article of articlesOf(id)) {
            const post = readArticle(article);
            if (post?.postId === id) return post;
        }

        return { site: "x", screenName: match[1], postId: id, name: "", text: "", time: timeOf(id) };
    };

    /**
     * タイムラインの投稿（<article>）の情報を読む。
     *
     * @param {Element} root
     * @returns {object|null}
     */
    const readArticle = (root) => {
        const match = matchStatus(root);
        if (!match) return null;

        // "/i/status/123" や "/i/web/status/123" ではユーザー名の代わりに "i" が入るので、
        // 表示名のリンクから拾い直します。
        const byName = match[1] === "i";
        const link = nameLink(root, byName ? null : match[1]);
        const screenName = byName && link ? link.getAttribute("href").slice(1) : match[1];

        return {
            site: "x",
            screenName,
            postId: match[2],
            name: link?.textContent.trim() ?? "",
            text: textOf(root),
            // 新しい作りには <time> が無いので、投稿 ID から求めます（同じ時刻をミリ秒まで表しています）。
            time: firstOwn("time", root)?.getAttribute("datetime") ?? timeOf(match[2]),
        };
    };

    /**
     * DOM からメディア URL を拾う（interceptor.js が通信を取り逃した場合の代わり）。
     * mediaContainers と同じ並びで返し、分からないものは null にします。
     *
     * @param {Element} root - タイムラインの投稿（<article>）
     * @returns {(object|null)[]}
     */
    const scrapeDom = (root) => mediaContainers(root).map(scrapeOne);

    /**
     * 拡大表示している投稿のメディア URL を、DOM から拾う（interceptor.js が通信を取り逃した場合の代わり）。
     *
     * 同じ投稿が後ろのタイムラインにも出ていれば、そちらには全件が正しい並びで揃っているので、そちらを使います。
     * 無ければ拡大表示の中から拾います。新しい作りのカルーセルには全件が並び順どおりにあるので、そのまま使います
     * （まだ読み込まれていない画像は null になり、その分は通信から拾った情報で補います）。
     * 古い作りで 1 件しか出ていなければ、URL の番号（"/photo/2" の 2）の位置に置きます
     * （手前の番号は分からないので null。保存されるのは分かった分だけです）。
     *
     * @param {Element} root - 拡大表示
     * @param {string} id - 投稿 ID
     * @returns {(object|null)[]}
     */
    const scrapeViewer = (root, id) => {
        for (const article of articlesOf(id)) {
            const list = scrapeDom(article);
            if (list.some(Boolean)) return list;
        }

        const items = [...root.querySelectorAll(VIEWER_ITEM)].filter(outsideArticle);
        if (items.length > 0) return items.map(scrapeOne);

        const list = viewerContainers(root).map(scrapeOne);
        const n = Number(VIEWER_PATH.exec(location.pathname)?.[3] ?? 1);
        if (list.length !== 1 || !(n > 1 && n <= 32)) return list;
        return Array.from({ length: n }, (_, i) => (i === n - 1 ? list[0] : null));
    };

    /**
     * メディア 1 件の URL を、それを包む要素から拾う。
     *
     * @param {Element} container
     * @returns {object|null}
     */
    const scrapeOne = (container) => {
        const video = container.querySelector("video");
        const poster = video?.poster ?? "";

        // 動画: サムネイル URL の中のメディア ID（古い形）か、サムネイルの名前（新しい形）でキャッシュを引きます。
        const videoId = VIDEO_ID.exec(poster)?.[1];
        const thumb = videoId ? null : THUMB_NAME.exec(poster)?.[1];
        const cached = videoId ? cache.get(`v${videoId}`)?.[0] : thumb ? cache.get(`m${thumb}`)?.[0] : null;
        if (cached) return cached;

        // GIF はサムネイル名から実体の URL を組み立てられます。
        // GIF の <video src> には mp4 の URL がそのまま入っているため、下の「直接の mp4」より先に調べます
        // （後にすると、GIF が動画として扱われ、ファイル名の {kind} が gif ではなく vid になってしまいます）。
        const gif = /tweet_video_thumb\/([^./?]+)/.exec(poster)?.[1];
        if (gif) return { kind: "animated_gif", url: `https://video.twimg.com/tweet_video/${gif}.mp4`, ext: "mp4" };

        // 直接の mp4 URL が入っていれば、そのまま使えます（普段の動画は blob: なので使えません）。
        // GIF の実体（video.twimg.com/tweet_video/…）なら、サムネイルが新しい形でも GIF として扱います。
        const videoSrc = video?.src ?? "";
        const direct = { kind: videoSrc.includes("/tweet_video/") ? "animated_gif" : "video", url: videoSrc, ext: "mp4" };
        if (/\.mp4(?:\?|$)/.test(direct.url) && isValidMedia(direct)) return direct;

        // ここまでで分からなかった動画は、諦めます。新しい形の動画は、サムネイルも中の <img> も
        // 静止画と同じ pbs.twimg.com/media/… なので、下へ進むと、サムネイルを「写真」として保存してしまいます。
        // 再生欄がまだ <video> を作っていない（サムネイルの <img> だけの）ときも、再生欄の印で動画と見分けます。
        if (video || container.matches(VIDEO_BOX) || container.querySelector(VIDEO_BOX)) return null;

        // 新しい作りで、動画が画像のリンク（"/video/1" を開くもの）として並んでいる場合も、同じ理由で諦めます。
        // リンクは、ログインしていれば要素そのもの（PHOTO）、していなければ要素の中（COVER）にあります。
        const link = container.matches("a") ? container : container.querySelector(COVER);
        if (/\/video\/\d/.test(link?.getAttribute("href") ?? "")) return null;

        // 静止画は表示用に縮小された URL なので、name=orig で原寸に戻します。
        const src = container.querySelector('img[src*="/media/"]')?.src ?? "";
        const m = /^(https:\/\/pbs\.twimg\.com\/media\/[^./?]+)(?:\.(\w+))?/.exec(src);
        if (!m) return null;

        const ext = (m[2] ?? /[?&]format=(\w+)/.exec(src)?.[1] ?? "jpg").toLowerCase();
        const photo = { kind: "photo", url: `${m[1]}?format=${ext}&name=orig`, ext };
        return isValidMedia(photo) ? photo : null;
    };

    /**
     * 投稿 ID だけを素早く読む（アダプタの postId）。
     *
     * @param {Element} root
     * @returns {string|null}
     */
    const postId = (root) => (isViewer(root) ? viewerMatch(root) : matchStatus(root))?.[2] ?? null;

    SMDCore.start({
        site: "x",
        postRoot: POST_ROOT, // タイムラインの投稿 1 件が <article> です（引用の入れ子は除く）。画像の拡大表示も 1 件として扱います
        mediaContainers,
        readPost,

        /** 投稿 ID だけを素早く読む（ボタンの描き分けのたびに呼ばれる） */
        postId,

        /**
         * 拡大表示では表示中の 1 件しか数えないので、通信から拾った件数か、新しい作りのカルーセルに並んでいる件数の
         * 大きいほうを総数として伝えます。これで、枚数バッジと「全件保存済みか」の判断が、タイムラインと同じになります。
         *
         * @param {Element} root
         * @returns {number}
         */
        mediaCount: (root) => (isViewer(root) ? Math.max(cache.get(postId(root))?.length ?? 0, carouselCount(root)) : 0),

        /**
         * 押された「いいね」が、どの投稿のものか。
         * 拡大表示の右側の会話欄に出ている、拡大表示中の投稿そのもののいいねは、拡大表示のものとして扱います。
         * 会話欄の投稿にはメディアが表示されないため、そのままでは「メディアの無い投稿」として見送られてしまうからです。
         * いいねが押されたときにしか呼ばれません。
         *
         * @param {Element} like
         * @returns {Element|null}
         */
        likeRoot: (like) => {
            const root = like.closest(POST_ROOT);
            if (root === null || isViewer(root)) return root;

            const viewer = root.closest(VIEWER);
            if (viewer === null || mediaContainers(root).length > 0) return root;

            const id = postId(viewer);
            return id !== null && STATUS_PATH.exec(statusLink(root)?.pathname ?? "")?.[2] === id ? viewer : root;
        },

        /**
         * メディア一覧。通信から拾った情報を優先し、足りない番号は DOM から補います。
         *
         * @param {Element} root
         * @param {object} post
         * @returns {Promise<(object|null)[]>}
         */
        getMedia: async (root, post) => {
            const cached = cache.get(post.postId) ?? [];
            const dom = isViewer(root) ? scrapeViewer(root, post.postId) : scrapeDom(root);
            return Array.from({ length: Math.max(cached.length, dom.length) }, (_, i) => cached[i] ?? dom[i] ?? null);
        },

        /**
         * 返信・リポスト・いいねが並ぶ操作バー（引用部分のものは除く）。
         * :has() で操作バーそのものを探すより、中のボタンから親をたどるほうが軽く済みます。
         */
        actionBar: (root) => {
            if (!isViewer(root)) return firstOwn(ACTIONS, root)?.closest('div[role="group"]') ?? null;

            // 拡大表示の操作バーは、画像の下にあります（右側の会話欄の投稿のものは除く）。
            for (const el of root.querySelectorAll(ACTIONS)) {
                if (outsideArticle(el)) return el.closest('div[role="group"]');
            }
            return null;
        },

        /** まだいいねしていないボタンだけに当てはまるので、いいねを付けたときだけ保存します（LIKE 参照） */
        likeButton: LIKE,

        /** 押しただけではいいねが付かないことがあるので、同じ操作バーがいいね済みになってから保存します（LIKED 参照） */
        likeBar: 'div[role="group"]',
        likedButton: LIKED,

        /**
         * ボタンに関係する要素（メディア・投稿へのリンク・操作バーのボタン）。
         * 投稿の中でこれらが増減したときだけ、ボタンを見直します。
         * 動画の再生時間の表示のような変化では見直さないので、再生中も軽く済みます。
         * 拡大表示の画像を包む要素は、拡大表示が開いた後から入ってくることがあるので、これも見ます。
         * 新しい作りの拡大表示でメディアが 1 件のときは、包む要素に目印が無いので、画像そのもの（img）で気づきます。
         */
        watch: `${MEDIA}, ${VIEWER_MEDIA}, img[src^="https://pbs.twimg.com/media/"], a[href*="/status/"], ${ACTIONS}`,
    });
})();
