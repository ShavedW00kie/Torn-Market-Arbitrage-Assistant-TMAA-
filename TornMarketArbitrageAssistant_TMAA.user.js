// ==UserScript==
// @name         Torn Market Arbitrage Assistant (TMAA)
// @namespace    https://github.com/ShavedW00kie/
// @version      1.0.3
// @description  Find item-market price gaps and fee-adjusted resale opportunities, plan quantities within a budget, and scan a watchlist.
// @author       ShavedW00kie (Torn: ThaWookie [2954173] )
// @match        https://www.torn.com/page.php*
// @match        https://torn.com/page.php*
// @homepageURL  https://github.com/ShavedW00kie
// @downloadURL  https://github.com/ShavedW00kie/Torn-Market-Arbitrage-Assistant-TMAA-/raw/refs/heads/main/TornMarketArbitrageAssistant_TMAA.user.js
// @updateURL    https://github.com/ShavedW00kie/Torn-Market-Arbitrage-Assistant-TMAA-/raw/refs/heads/main/TornMarketArbitrageAssistant_TMAA.user.js
// @grant        GM_info
// @grant        GM_getValue
// @grant        GM_addValueChangeListener
// @grant        GM_removeValueChangeListener
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        GM_setClipboard
// @grant        GM.info
// @grant        GM.getValue
// @grant        GM.addValueChangeListener
// @grant        GM.removeValueChangeListener
// @grant        GM.setValue
// @grant        GM.xmlHttpRequest
// @grant        GM.setClipboard
// @connect      api.torn.com
// @license      BSD-3-Clause
// @run-at       document-end
// @noframes
// ==/UserScript==

/*
 * Copyright (c) 2026 ShavedW00kie. All rights reserved.
 * Includes Donation UI Module 1.4 and Modular Userscript Debugger 1.0.5,
 * adapted for TMAA 1.0.2. All three components use BSD-3-Clause:
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 * 1. Redistributions of source code must retain the above copyright notice,
 *    this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holder nor the names of its contributors
 *    may be used to endorse or promote products derived from this software
 *    without specific prior written permission.
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
 * POSSIBILITY OF SUCH DAMAGE.
 */

(function (GM_info) {
    "use strict";
    if (window.top !== window.self || document.documentElement.hasAttribute("data-tmaa-active")) return;
    document.documentElement.setAttribute("data-tmaa-active", "1.0.3");
    if (!GM_info.script?.name)
        GM_info = {
            scriptHandler: GM_info.scriptHandler,
            script: { name: "Torn Market Arbitrage Assistant (TMAA)" }
        };
    const MyDebug = initializeModularDebugger(GM_info.script.name);
/* W00kie Command Deck 1.0.0 | Client 1.0.0 | Debugger 1.0.5 | Donation UI 1.4 (inline tip) | API Master Codex 1.0.1 | Usage Guide 1.0.1 | OpenAPI 6.24.1 */
/* Local lifecycle for the host. Only public capabilities cross the DOM. */
let wd=null, wdShared=false, wdSlot=null, wdTip=null;
function wdLocal(target) {
    if (target) wdSlot = target;
    if (wdShared || !wdSlot) {wdTip?.remove();return;}
    if (!wdTip) wdTip = deckSupport('tmaa');
    if (wdTip.parentNode!==wdSlot) wdSlot.append(wdTip);
    return wdTip;
}
function wdJoin(render, info, change) {
    if(wd){wd.refresh();return;}
    wd=createDeckClient('tmaa', MyDebug, render, joined=>{
        wdShared=joined;wdLocal();change?.(joined);
    },info);
}
function wdRemove(){
    wd?.destroy();wd=null;wdShared=false;wdTip?.remove();wdSlot=null;
}
function wdReport(ok) {
    if(!wd?.mounted)return;
    const msg=document.querySelector('#wdc-host .wdc-status');
    if(msg){msg.textContent=ok?'Settings saved':'Could not save. Check storage.';msg.classList.toggle('wdc-warn',!ok);}
}
function wdActive(){
    return !document.hidden && (typeof document.hasFocus!=='function'||document.hasFocus());
}

/* W00kie Command Deck client 1.0.0 | BSD-3-Clause | ShavedW00kie
 * An owner offers its existing settings element on the current route.
 * Events have no payload. No settings, authentication or network operations via events. */
function createDeckClient(id, debug, provide, after, describe) {
    "use strict";
    if(!/^[a-z][a-z0-9-]{0,23}$/.test(id))throw TypeError('Invalid Deck client ID');
    const doc = document, marker = doc.createElement("span");
    const findHub = () => doc.getElementById("wdc-host");
    marker.hidden = true;
    marker.dataset.wdcClient = id;
    marker.dataset.wdcProtocol = "1";
    let node, origin, restore, host, claimed = false, ownDebug, opened = false, busy = false;
    const send = name => marker.dispatchEvent(new Event("wdc:" + name, {bubbles:true}));
    function release() {
        if (!node) return;
        const old = node;
        node = null;
        try {
            delete old.dataset.wdcPanel;
            if (origin?.parentNode?.isConnected) origin.replaceWith(old);
            else if (!old.isConnected || old.closest("#wdc-host")) doc.body.append(old);
            origin?.remove();
            restore?.();
        } finally {
            origin = restore = null;
            ownDebug?.remove();
            ownDebug = null;
            delete marker.dataset.wdcMounted;
            opened = false;
        }
    }
    function attach() {
        if (busy) return;
        const hub = findHub();
        const slot = hub?.querySelector('[data-wdc-slot="' + id + '"]');
        const valid = hub?.dataset.wdcHub === "1" && hub.parentNode === doc.body && marker.isConnected &&
            marker.dataset.wdcProtocol==='1' && !!hub.querySelector('[data-wdc-owner-tools]');
        if (!valid || !slot || node && !slot.contains(node)) release();
        if (claimed !== valid || host !== hub) {
            host = hub; claimed = !!valid;
            marker.toggleAttribute('data-wdc-joined', claimed);
            after?.(claimed);
        }
        if (!valid || !slot || node) return;
        busy = true;
        try {
            const item = provide();
            if (!item || !item.panel || item.panel.ownerDocument !== doc || item.panel.contains(hub)) return;
            node = item.panel;
            restore = item.restore;
            if (node.parentNode) {
                origin = doc.createComment('Settings return point');
                node.before(origin);
            }
            node.dataset.wdcPanel = id;
            slot.append(node);
            item.show?.();
            const bar = hub.querySelector('[data-wdc-owner-tools]');
            if (bar) {
                ownDebug = deckDebugControls(debug);
                bar.append(ownDebug);
            }
            marker.dataset.wdcMounted = '1';
            opened = true;
        } catch (_) {
            release();
            debug.log({event:'Settings mount failed'},'WARN');
        } finally { busy = false; }
    }
    function publish() {
        if (!doc.body) return;
        if (!marker.isConnected) doc.body.append(marker);
        if (describe) {
            let state;
            try { state = describe(); } catch (_) {}
            if (['session','configured','missing','partial','ready','paused','external'].includes(state) && marker.dataset.wdcAccess !== state)
                marker.dataset.wdcAccess = state;
        }
        attach();
        send("ready");
    }
    function select() {
        if (busy || !findHub() || !marker.isConnected) return false;
        send('select');
        return !!node && opened && node.isConnected;
    }
    function close() { if (!node || busy) return false; send('close'); return !node; }
    const observer = new MutationObserver(records=>{
        if (!marker.isConnected || host !== findHub() || (node && !node.isConnected)) publish();
    });
    function start(){
        if (!doc.body) return;
        if (doc.querySelector('[data-wdc-client="'+id+'"]')) return;
        marker.addEventListener('wdc:layout', attach);
        marker.addEventListener('wdc:query', publish);
        observer.observe(doc.body,{childList:true});
        publish();
    }
    function destroy(){
        doc.removeEventListener('DOMContentLoaded',start);
        observer.disconnect();
        release();
        marker.removeEventListener('wdc:layout',attach);
        marker.removeEventListener('wdc:query',publish);
        marker.remove();
        doc.dispatchEvent(new Event('wdc:removed'));
    }
    if(doc.body) start(); else doc.addEventListener('DOMContentLoaded',start,{once:true});
    return {select,close,refresh:publish,destroy,get active(){return claimed},get mounted(){return !!node}};
}
function deckDebugControls(debug) {
    const group=document.createElement('span');
    group.className='wdc-diag';
    function action(label,call){
        const b=document.createElement('button');
        b.type='button';
        b.textContent=label;
        b.addEventListener('click',function(event){
            if(event.isTrusted) call.call(this);
        });
        group.append(b);
        return b;
    }
    action('View logs',()=>debug.toggleView());
    action('📋 Copy Logs to Clipboard',function(){ void debug.copy(this); });
    return group;
}
function deckPanel(panel, extra) {
    if(!panel) return null;
    const before = [panel.hidden,panel.getAttribute("aria-hidden"),panel.classList.contains('open'),panel.open];
    return {panel,show(){
        panel.hidden=false;
        panel.removeAttribute("aria-hidden");
        if(panel.tagName==='DETAILS')panel.open=true;
        panel.classList.add('open');
        extra?.(true);
    },restore(){
        panel.hidden=before[0];
        if(before[1]!==null)panel.setAttribute('aria-hidden',before[1]);
        if(panel.tagName==='DETAILS')panel.open=before[3];
        panel.classList.toggle('open',before[2]);
        extra?.(false);
    }};
}

// Donation UI Module 1.4, inline in-game option. Real-money control omitted pending permission.
function deckSupport(owner) {
    const tornUserId='2954173';
const tipLink =
    document.createElement("a");

tipLink.href =
    "https://www.torn.com/item.php";

tipLink.target =
    "_blank";

tipLink.rel =
    "noopener noreferrer";

tipLink.className =
    "tw-support-btn tw-torn-tip";

tipLink.title =
    `Opens Items - search "Xanax", ` +
    `tap Send, enter ThaWookie ` +
    `[${tornUserId}]`;

tipLink.setAttribute(
    "aria-label",
    `Send a Xanax tip to ThaWookie ` +
    `[${tornUserId}]`
);

tipLink.textContent =
    "💊 Send a Xanax Tip";
    tipLink.classList.add('wd-tip');
    tipLink.dataset.wdSupport=owner;
    tipLink.style.cssText='display:inline-flex;align-items:center;min-height:36px;color:#a4f1f2;background:#12303a;border:1px solid #366675;border-radius:7px;padding:5px 10px;font:600 13px system-ui;text-decoration:none';
    return tipLink;
}
// Local entry. Never populate a DOM input with a stored credential.
const wdSecrets = new WeakMap();
function wdProtect(input,label='API key') {
    if(!input || wdSecrets.has(input)) return;
    input.value='';
    const shell=document.createElement('span');
    shell.style.cssText="display:inline-block;max-width:100%;min-width:120px;flex:1";
    const root=shell.attachShadow({mode:'closed'});
    const secret=document.createElement('input');
    secret.type='password';secret.autocomplete='off';secret.spellcheck=false;
    secret.placeholder=input.placeholder||label;
    secret.setAttribute('aria-label',label);
    if(input.maxLength>0)secret.maxLength=input.maxLength;
    secret.style.cssText='box-sizing:border-box;display:block;width:100%;min-height:38px;padding:7px;border:1px solid #548496;border-radius:5px;background:#0d1923;color:white;font:16px system-ui';
    for(const event of ['input','beforeinput','change','keydown','keyup','keypress','paste','copy','cut','compositionupdate','drop'])
        secret.addEventListener(event,e=>e.stopPropagation());
    input.hidden=true;input.style.setProperty('display','none','important');input.after(shell);
    root.append(secret);wdSecrets.set(input,secret);
    if(typeof wdTerms==="function")wdTerms(input,input.id==="tmm-history-key"?"history":"tmaa");
}
function wdField(input) {
    const secret=wdSecrets.get(input);
    if(!secret)throw new Error('Protected entry unavailable. Reopen settings.');
    return secret;
}
function wdPrivateStore(){
    return typeof PDA_storage==='undefined' && typeof PDA_httpGet!=='function' && !window.flutter_inappwebview &&
        typeof GM_info!=='undefined' && /^(Tampermonkey|Violentmonkey|Greasemonkey)$/i.test(GM_info?.scriptHandler||'');
}
function wdTerms(input,id){
    const data={
        tmaa:['Preferences on this device until reset. Catalog cached for 24 h, quotes in memory.','Torn only.','Compare prices and plan trades.','Public or Custom market.itemmarket and/or torn.items.'],
        inv:['Local catalog 24 h, item stats 6 h, inventory 1 h. Cache entries may remain until refresh or removal.','Torn only.','Compare items on the current page.','Minimal, or Custom user.equipment and user.inventory plus torn.items and torn.itemdetails.'],
        clock:['Timer expiry on this device until cleared or replaced.','Torn only.','Track your personal cooldowns.','Minimal or Custom user.cooldowns.'],
        marks:['500 cached reads on this device until evicted or cleared. Synced rows remain until removed in Sheets.','Torn and selected fields to your Google Sheet, accessible to its collaborators.','Update saved player records.','Public or Custom user.profile, user.job, company.profile and user.personalstats. History checks also need user.basic and torn.logtypes.'],
        history:['Temporary preview. Confirmed data in Google Sheets until deleted.','Torn and normalized preview rows to your Sheets deployment.','Review your own history and avoid duplicates.','Full or Custom user.basic and user.log with the required log type.']
    };
    const spec=data[id];if(!spec)return;
    const info=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent='Torn API data use and access';info.append(summary);info.style.cssText='display:block;margin:6px 0;max-width:100%;overflow:auto;font:13px/1.4 system-ui';
    const table=document.createElement('table'),tr=table.insertRow(),td=table.insertRow();
    const retention=id==='history'||!wdPrivateStore()?'Memory only for this page.':'Manager storage until changed or removed.';
    for(const [title,value] of [['Data storage',spec[0]],['Data sharing',spec[1]],['Purpose of use',spec[2]],['Key storage and sharing',retention+' Only api.torn.com receives the Torn key.'],['Key access level',spec[3]]]){
        const head=document.createElement('th'),cell=td.insertCell();head.textContent=title;tr.append(head);cell.textContent=value;
        for(const n of [head,cell])n.style.cssText='white-space:normal;min-width:100px;padding:4px;border:1px solid #54717e;text-align:left;vertical-align:top';
    }
    const terms=document.createElement('a');terms.textContent='Torn API terms';terms.href='https://www.torn.com/api.html#tos';terms.rel='noopener noreferrer';terms.target='_blank';
    info.append(table,terms);
    if(id==='history'||id==='marks'){const a=terms.cloneNode();a.textContent='Google terms';a.href='https://policies.google.com/terms';info.append(' · ',a);}
    const row=input.closest('label')||input.parentElement;
    row.before(info);
}

// Shared timestamps only. A manager cannot measure other devices or unrelated clients.
const wdLedger=[];
async function wdReserve(){
    if(!wdActive())throw new Error('Return to the active page to continue.');
    function reserve(){
        const now=Date.now(),key='wdc.quota.1';
        let calls=[],shared=true;
        try{calls=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(calls))calls=[];}catch{shared=false;}
        calls=calls.filter(v=>Number.isFinite(v)&&v>now-60050&&v<=now);
        while(wdLedger[0]<=now-60050)wdLedger.shift();
        if(calls.length>=65||wdLedger.length>=(shared?38:12))throw new Error('Local API budget reached. Retry after one minute.');
        calls.push(now);wdLedger.push(now);
        try{localStorage.setItem(key,JSON.stringify(calls));}catch{if(wdLedger.length>12)throw new Error('Storage unavailable. Please wait one minute.');}
    }
    if(navigator.locks?.request)await navigator.locks.request('wdc:quota',reserve);else reserve();
}
async function wdReadTorn(path,key){
    if(!['key/info','user/cooldowns'].includes(path)||!/^[A-Za-z0-9]{16}$/.test(key))throw new Error('Use a 16-character Torn key.');
    await wdReserve();
    const url='https://api.torn.com/v2/'+path;
    const headers={Authorization:'ApiKey '+key,Accept:'application/json','X-Http-Status-Codes':'true'};
    let data;
    if(typeof PDA_httpGet==='function'){
        const result=await PDA_httpGet(url,headers);
        if(result.status!==200||result.redirected||(result.finalUrl&&result.finalUrl!==url))throw new Error('Torn request failed.');
        data=JSON.parse(result.responseText);
    }else if(typeof GM_xmlhttpRequest==='function'){
        const res=await new Promise((resolve,reject)=>{
            const fail=()=>reject(new Error('Torn connection failed.'));
            GM_xmlhttpRequest({method:'GET',url,headers,anonymous:true,redirect:'error',timeout:15000,onload:resolve,onerror:fail,ontimeout:fail,onabort:fail});
        });
        if(res.status!==200||res.redirected||(res.finalUrl&&res.finalUrl!==url))throw new Error('Torn request failed.');
        data=JSON.parse(res.responseText);
    }else{
        const res=await fetch(url,{headers,redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(15000):undefined});
        if(!res.ok||res.redirected||res.url!==url)throw new Error('Torn request failed.');
        data=await res.json();
    }
    if(!data||data.error||!wdActive())throw new Error('Check your key, permission or rate limit.');
    return data;
}
async function wdVerify(key,grants=[]){
    const {info}=await wdReadTorn('key/info',key);
    if(!Number.isSafeInteger(info?.user?.id)||info.user.id<1||!info.access?.type||!info.selections)throw new Error('Key access could not be verified.');
    const current=document.body?.dataset?.currentUserId;
    if(current&&/^[1-9]\d+$/.test(current)&&Number(current)!==info.user.id)throw Error('Account changed. Check the key owner.');
    for(const pair of grants){
        const [s,name]=pair.split('.');
        if(!Array.isArray(info.selections[s])||!info.selections[s].includes(name))throw new Error('Missing access to '+pair);
    }
    return info;
}

    // Integration record, 2026-12-12. No remote dependencies.
    // Torn API Master Codex 1.0.1 + Quick Usage Guide 1.0.1; OpenAPI 6.24.1.
    // Donation UI 1.4 (inline host); modular debugger 1.0.5 (unaltered bytes).
    // No trusted update manifest URL. Leave optional checker unconfigured.
    // Only enable voluntary real-money support after Torn webmaster approval.
    const ALLOW_COFFEE = false;
    const VERSION = "1.0.3",
        PREFIX = "tmaa2_",
        MAX_MONEY = 100000000000;
    const DEFAULTS = Object.freeze({
        mode: "gap",
        venue: "market",
        sell: 0,
        qty: 1000,
        budget: 10000000,
        baseFee: 5,
        anonymous: false,
        anonFee: 10,
        reserve: 0,
        minProfit: 1,
        minROI: 1,
        haircut: 2,
        undercut: 1,
        capAverage: true,
        highlight: true,
        pages: 3,
        staleSeconds: 3600
    });
    const state = {
        prefs: { ...DEFAULTS },
        targets: {},
        drafts: {},
        watch: [],
        catalog: {},
        catalogAt: 0,
        key: "",
        keyStored: false,
        access: null,
        epoch: 0,
        marketRoot: null,
        marketObserver: null,
        frame: 0,
        disposed: false,
        seenRoute: false,
        lastId: 0,
        catalogOwner: "",
        clientBlock: "",
        editingItem: false,
        pendingRoute: false,
        resume: false,
        storedCatalog: null,
        catalogTimer: 0,
        nativeReady: false,
        keyNote: "",
        secretTail: Promise.resolve(),
        halted: "",
        selected: 0,
        books: new Map(),
        watchResults: new Map(),
        ui: null,
        support: null,
        observer: null,

        busy: false,
        scanAbort: null,
        staleTimer: 0,
        lastRoute: "",

        marked: new Set(),
        storageWarning: "",
        status: "Select an item or scan your watchlist.",
        storeTail: Promise.resolve()
    };
    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
    const positiveInt = (n) => typeof n === "number" && Number.isSafeInteger(n) && n > 0;
    const money = (n) =>
        Number.isFinite(n)
            ? (n < 0 ? "−$" : "$") + Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 0 })
            : "N/A";
    const num = (n) => (Number.isFinite(n) ? n.toLocaleString("en-US") : "N/A");
    const bps = (n) => Math.round(n * 100);
    const fee = (price, percent) => Math.ceil((price * bps(percent)) / 10000);
    const isMarket = () =>
        location.pathname === "/page.php" &&
        (location.hostname === "www.torn.com" || location.hostname === "torn.com") &&
        location.protocol === "https:" &&
        new URL(location.href).searchParams.get("sid") === "ItemMarket";
    const active = () =>
        !state.disposed &&
        isMarket() &&
        !document.hidden &&
        (typeof document.hasFocus !== "function" || document.hasFocus());
    const keyFormat = (key) => typeof key === "string" && /^[A-Za-z0-9]{16}$/.test(key);
    const isItemId = (id) => positiveInt(id) && id <= 2147483647;
    const validPrice = (n) => positiveInt(n) && n <= MAX_MONEY;
    const HOUR = 3600000,
        DAY = 24 * HOUR;
    const ui = (selector) => state.ui?.querySelector(selector);
    class Problem extends Error {
        constructor(message, code = null) {
            super(message);
            this.code = code;
        }
    }
    const describeError = (e) =>
        e instanceof Problem ? e.message : "Operation failed. Check your connection and the diagnostic log.";
    function inView(signal) {
        checkAbort(signal);
        if (!active()) throw abortError();
    }
    const abortError = () => new DOMException("Stopped", "AbortError");
    function checkAbort(signal) {
        if (signal && signal.aborted) throw abortError();
    }
    function log(event, details = {}, level = "INFO") {
        MyDebug.log({ event, ...details }, level);
    }
    function text(node, value) {
        if (node && node.textContent !== String(value)) node.textContent = String(value);
    }
    function element(tag, content, className) {
        const e = document.createElement(tag);
        if (content !== undefined) e.textContent = String(content);
        if (className) e.className = className;
        return e;
    }
    function link(label, href) {
        const a = element("a", label);
        a.href = href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        return a;
    }
    function button(label, handler) {
        const b = element("button", label);
        b.type = "button";
        b.addEventListener("click", handler);
        return b;
    }
    function notice(message, level = "INFO") {
        state.status = message;
        text(ui("#tmaa-status"), message);
        if (level !== "INFO") log("status", {}, level);
    }

    // PDA's GM compatibility layer can be backed by the page. It is not a key vault.
    const native =
        typeof PDA_storage !== "undefined" &&
        PDA_storage &&
        typeof PDA_storage.getMany === "function" &&
        typeof PDA_storage.setMany === "function"
            ? PDA_storage
            : null;
    const onPDA =
        !!native ||
        typeof PDA_httpGet === "function" ||
        /pda/i.test(GM_info.scriptHandler || "") ||
        !!window.flutter_inappwebview;
    const gm =
        typeof GM_getValue === "function" && typeof GM_setValue === "function"
            ? { read: (k) => GM_getValue(k, null), write: (k, v) => GM_setValue(k, v) }
            : typeof GM !== "undefined" && typeof GM.getValue === "function" && typeof GM.setValue === "function"
              ? { read: (k) => GM.getValue(k, null), write: (k, v) => GM.setValue(k, v) }
              : null;
    const vault =
        !onPDA && /^(?:Tampermonkey|Violentmonkey|Greasemonkey)$/i.test(GM_info.scriptHandler || "") ? gm : null;
    const CONFIG = PREFIX + "config",
        CATALOG = PREFIX + "catalog",
        KEY = PREFIX + "key";
    function warnStore(message) {
        state.storageWarning = message;
        text(ui("#tmaa-storage"), message);
        log("persistence-warning", {}, "WARN");
    }
    function timed(promise, ms = 5000) {
        let timer;
        return Promise.race([
            promise,
            new Promise((_, reject) => {
                timer = setTimeout(() => reject(new Problem("Storage timeout.")), ms);
            })
        ]).finally(() => clearTimeout(timer));
    }
    async function fallbackRead(k) {
        if (gm) {
            try {
                const v = await timed(gm.read(k));
                if (v != null) return v;
            } catch (_) {
                warnStore("Manager storage unavailable. Using local settings where possible.");
            }
        }
        try {
            const raw = localStorage.getItem(k);
            if (raw && raw.length < 5000000) return JSON.parse(raw.startsWith("GMV2_") ? raw.slice(5) : raw);
        } catch (_) {
            log("settings-unreadable", {}, "WARN");
        }
        return null;
    }
    async function loadSettings() {
        const keys = [CONFIG, CATALOG, "tmaa_feeRate", "tmaa_isAnon"];
        let values = {};
        if (native) {
            try {
                values = await timed(native.getMany(keys));
                if (!values || typeof values !== "object") throw new Problem("Storage unavailable.");
                values = { ...values };
                state.nativeReady = true;
            } catch (_) {
                values = {};
                warnStore("Native storage could not be read. Changes will be temporary until reload.");
            }
        }
        // Never import a saved credential from browser storage, even on upgrade.
        try {
            if (localStorage.getItem(KEY) !== null) {
                localStorage.removeItem(KEY);
                state.keyNote = "Removed an older browser-stored key. Enter a Public key to reconnect.";
            }
        } catch (_) {
            if (onPDA) warnStore("Browser storage blocked. Check for legacy saved keys in your manager.");
        }
        if (vault) {
            try {
                const savedKey = await timed(vault.read(KEY));
                if (keyFormat(savedKey)) {
                    state.key = savedKey;
                    state.keyStored = true;
                }
            } catch (_) {
                warnStore("Could not read the saved API key. Use Settings to reconnect.");
            }
        }
        const migrate = values[CONFIG] == null;
        if (migrate) values[CONFIG] = await fallbackRead(CONFIG);
        const config = values[CONFIG];
        if (config && typeof config === "object") {
            state.prefs = validatePrefs(config.prefs);
            // 120s was the old, implicit default. Carry deliberate custom limits forward.
            if (config.schema !== 2 && state.prefs.staleSeconds === 120) state.prefs.staleSeconds = 3600;
            if (Array.isArray(config.watch))
                state.watch = [...new Set(config.watch.filter(isItemId))].slice(0, 100);
            if (config.targets && typeof config.targets === "object") {
                for (const [id, t] of Object.entries(config.targets)) {
                    if (String(Number(id)) !== id || !isItemId(Number(id)) || !t || typeof t !== "object") continue;
                    const { mode, venue, sell } = validatePrefs(t);
                    state.targets[id] = { mode, venue, sell };
                }
            }
        } else {
            const oldFee = Number(values.tmaa_feeRate ?? (await fallbackRead("tmaa_feeRate")) ?? 5);
            const anon = values.tmaa_isAnon ?? (await fallbackRead("tmaa_isAnon"));
            state.prefs = validatePrefs({ baseFee: oldFee === 5.26 ? 5 : oldFee, anonymous: anon === true });
        }
        if ((migrate && state.nativeReady) || (config && config.schema !== 2)) saveConfig();
        const c = state.nativeReady ? values[CATALOG] : await fallbackRead(CATALOG);
        if (
            c &&
            c.schema === 2 &&
            typeof c.scope === "string" &&
            c.scope.length === 64 &&
            Number.isSafeInteger(c.at) &&
            c.at <= Date.now() &&
            Date.now() - c.at < DAY &&
            validCatalogCache(c.items)
        )
            state.storedCatalog = c;
        else if (c) saveData(CATALOG, null);
    }
    const dirty = new Map();
    let saveQueued = false;
    function saveData(name, value) {
        dirty.set(name, value);
        if (saveQueued) return state.storeTail;
        saveQueued = true;
        state.storeTail = state.storeTail
            .then(async () => {
                saveQueued = false;
                const batch = Object.fromEntries(dirty);
                dirty.clear();
                if (native) {
                    if (!state.nativeReady) return;
                    try {
                        if ((await timed(native.setMany(batch))) === false) throw new Problem("Save failed.");
                    } catch (e) {
                        warnStore(
                            e?.code === "QuotaExceeded"
                                ? "Torn PDA storage full. Changes may last only for this page. Free space or increase the quota."
                                : "Native save failed. Recent changes may last only for this page."
                        );
                    }
                    return;
                }
                for (const [k, v] of Object.entries(batch)) {
                    try {
                        if (gm && !onPDA) {
                            if ((await timed(gm.write(k, v))) === false) throw new Problem("Save failed.");
                        } else if (v === null) localStorage.removeItem(k);
                        else localStorage.setItem(k, JSON.stringify(v));
                    } catch (_) {
                        warnStore("Storage unavailable. Changes may last only for this page.");
                    }
                }
            })
            .catch(() => warnStore("Save failed. Changes may be temporary."));
        return state.storeTail;
    }
    function saveConfig() {
        return saveData(CONFIG, {
            schema: 2,
            prefs: { ...state.prefs },
            targets: { ...state.targets },
            watch: [...state.watch]
        }).then(()=>wdReport(!state.storageWarning));
    }
    // Serialize changes so a delayed save cannot win over Forget. Do not use the
    // ordinary settings queue or a browser fallback for credentials.
    function saveSecret(key) {
        if (!vault) return Promise.resolve(false);
        state.secretTail = state.secretTail
            .then(async () => {
                if ((await vault.write(KEY, key)) === false) throw new Problem("Save failed.");
                return (await vault.read(KEY)) === key;
            })
            .catch(() => false);
        return timed(state.secretTail).catch(() => false);
    }
    async function publicScope(info) {
        if (!globalThis.crypto?.subtle) return "";
        try {
            const token = JSON.stringify([
                "v2/torn/items",
                info.user.id,
                info.access.type,
                info.access.sensitive_data,
                info.access.legacy_permissions,
                !!info.selections.torn?.includes("items"),
                !!info.selections.market?.includes("itemmarket")
            ]);
            const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
            return Array.from(new Uint8Array(bytes), (n) => n.toString(16).padStart(2, "0")).join("");
        } catch (_) {
            return "";
        }
    }

    function validatePrefs(raw = {}) {
        const p = { ...DEFAULTS };
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) return p;
        for (const k of ["capAverage", "highlight", "anonymous"]) if (typeof raw[k] === "boolean") p[k] = raw[k];
        for (const [k, values] of Object.entries({
            mode: ["gap", "manual", "average", "npc"],
            venue: ["market", "bazaar", "trade"]
        })) {
            if (values.includes(raw[k])) p[k] = raw[k];
        }
        const bounds = {
            sell: [0, MAX_MONEY],
            qty: [1, 1000000],
            budget: [0, MAX_MONEY],
            baseFee: [0, 50],
            anonFee: [0, 50],
            reserve: [0, 50],
            minProfit: [0, MAX_MONEY],
            minROI: [0, 10000],
            haircut: [0, 90],
            undercut: [0, MAX_MONEY],
            pages: [1, 5],
            staleSeconds: [30, 3600]
        };
        for (const [k, [lo, hi]] of Object.entries(bounds)) {
            const v = raw[k];
            if (raw[k] !== undefined && Number.isFinite(v) && v >= lo && v <= hi) {
                p[k] = ["baseFee", "anonFee", "reserve", "minROI", "haircut"].includes(k)
                    ? Math.round(v * 100) / 100
                    : Math.floor(v);
            }
        }
        return p;
    }
    function prefsFor(id) {
        return { ...state.prefs, ...state.targets[id], ...state.drafts[id] };
    }

    // When supported, a separate tab forgetting or replacing the saved
    // key must also invalidate this tab. Never apply the remote key blindly.
    let releaseKeyMonitor = null;
    function monitorVault() {
        if (!vault) return;
        const changed = (_name, _old, _next, remote) => {
            if (!remote || state.disposed || !state.keyStored) return;
            state.epoch++;
            state.scanAbort?.abort();
            state.key = "";
            state.keyStored = false;
            state.access = null;
            state.halted = "";
            state.keyNote = "Saved key changed in another tab. Reload to reconnect.";
            resetQuotes();
            clearCatalog(false);
            keySummary();
            if (active()) render();
            notice(state.keyNote, "WARN");
        };
        try {
            if (
                typeof GM_addValueChangeListener === "function" &&
                typeof GM_removeValueChangeListener === "function"
            ) {
                const id = GM_addValueChangeListener(KEY, changed);
                releaseKeyMonitor = () => GM_removeValueChangeListener(id);
            } else if (typeof GM !== "undefined" && GM.addValueChangeListener && GM.removeValueChangeListener) {
                Promise.resolve(GM.addValueChangeListener(KEY, changed))
                    .then((id) => {
                        releaseKeyMonitor = () => GM.removeValueChangeListener(id);
                        if (state.disposed) return releaseKeyMonitor();
                    })
                    .catch(() => log("key-monitor-unavailable", {}, "WARN"));
            }
        } catch (_) {
            log("key-monitor-unavailable", {}, "WARN");
        }
    }
    // Timers below schedule API pacing, request deadlines and quote expiration,
    // never element discovery. All element discovery is event/observer driven.
    function pause(ms, signal) {
        return new Promise((resolve, reject) => {
            checkAbort(signal);
            const id = setTimeout(done, ms);
            function done() {
                if (signal) signal.removeEventListener("abort", stop);
                resolve();
            }
            function stop() {
                clearTimeout(id);
                if (signal) signal.removeEventListener("abort", stop);
                reject(abortError());
            }
            if (signal) signal.addEventListener("abort", stop, { once: true });
        });
    }
    const gate = {
        tail: Promise.resolve(),
        memory: { calls: [], blockedUntil: 0 },
        tab: Math.random().toString(36).slice(2)
    };
    function releaseLease() {
        try {
            const owner = JSON.parse(localStorage.getItem(PREFIX + "owner") || "null");
            if (owner?.tab === gate.tab) localStorage.removeItem(PREFIX + "owner");
        } catch (_) {}
    }
    function ledger() {
        let saved = null;
        try {
            saved = JSON.parse(localStorage.getItem(PREFIX + "rate") || "null");
        } catch (_) {}
        const now = Date.now(),
            prior = gate.memory;
        const calls = [...new Set([...prior.calls, ...(Array.isArray(saved?.calls) ? saved.calls.slice(-15) : [])])]
            .filter((t) => Number.isSafeInteger(t) && t > now - 60000 && t <= now + 60000)
            .sort((a, b) => a - b)
            .slice(-15);
        return {
            calls,
            blockedUntil: Math.max(
                prior.blockedUntil,
                Number.isSafeInteger(saved?.blockedUntil) ? saved.blockedUntil : 0
            )
        };
    }
    function putLedger(x) {
        gate.memory = x;
        try {
            localStorage.setItem(PREFIX + "rate", JSON.stringify(x));
        } catch (_) {}
    }
    async function sharedGate(task, signal) {
        if (navigator.locks?.request)
            return navigator.locks.request(PREFIX + "api", { mode: "exclusive", signal }, task);
        let shared = false;
        try {
            const prev = JSON.parse(localStorage.getItem(PREFIX + "owner") || "null");
            if (prev && prev.until > Date.now() && prev.tab !== gate.tab)
                throw new Problem("Another TMAA tab is scanning. Use one active scanner.");
            localStorage.setItem(PREFIX + "owner", JSON.stringify({ tab: gate.tab, until: Date.now() + 90000 }));
            shared = true;
        } catch (e) {
            if (e instanceof Problem) throw e;
        }
        try {
            if (shared) {
                await pause(75, signal);
                const owner = JSON.parse(localStorage.getItem(PREFIX + "owner") || "null");
                if (owner?.tab !== gate.tab) throw new Problem("Other tab active. Use one scanner.");
            }
            return await task();
        } finally {
            releaseLease();
        }
    }
    function checkCooldown(x, now) {
        if (x.blockedUntil > now)
            throw new Problem("API paused. Retry in " + Math.ceil((x.blockedUntil - now) / 1000) + " seconds.");
    }
    async function reserveSlot(signal) {
        for (;;) {
            inView(signal);
            const now = Date.now(),
                x = ledger();
            checkCooldown(x, now);
            const wait = Math.max(
                0,
                (x.calls[x.calls.length - 1] || 0) + 4100 - now,
                x.calls.length >= 15 ? x.calls[0] + 60020 - now : 0
            );
            if (!wait) {
                x.calls.push(now);
                putLedger(x);
                return;
            }
            await pause(wait, signal);
        }
    }
    function readHeader(headers, name) {
        if (!headers) return "";
        if (typeof headers.get === "function") return headers.get(name) || "";
        if (typeof headers === "string") {
            const line = headers.split(/\r?\n/).find((t) => t.toLowerCase().startsWith(name + ":"));
            return line ? line.slice(name.length + 1).trim() : "";
        }
        const k = Object.keys(headers).find((k) => k.toLowerCase() === name);
        return k ? String(headers[k]) : "";
    }
    function retryDelay(headers) {
        const retry = readHeader(headers, "retry-after");
        const ms = /^\d+$/.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - Date.now();
        return Number.isSafeInteger(ms) && ms > 0 && ms < Number.MAX_SAFE_INTEGER - Date.now() ? ms : 0;
    }
    function cooldown(ms) {
        const x = ledger();
        x.blockedUntil = Math.max(x.blockedUntil, Date.now() + ms);
        putLedger(x);
    }
    function transport(url, key, signal) {
        return new Promise((resolve, reject) => {
            inView(signal);
            let settled = false,
                handle;
            const controller = new AbortController();
            function finish(err, value) {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                signal.removeEventListener("abort", stop);
                if (err) reject(err);
                else resolve(value);
            }
            function cancel(error) {
                finish(error);
                controller.abort();
                try {
                    handle?.abort?.();
                } catch (_) {}
            }
            function stop() {
                cancel(abortError());
            }
            function timeout() {
                cancel(new Problem("Torn API timed out. Retry when connected."));
            }
            const timer = setTimeout(timeout, 20000);
            signal.addEventListener("abort", stop, { once: true });
            const headers = {
                Accept: "application/json",
                Authorization: "ApiKey " + key,
                "X-Http-Status-Codes": "true"
            };
            const failed = () => finish(new Problem("Torn API connection failed. Check network access."));
            const loaded = (r) => {
                if (settled) return;
                if (
                    !r ||
                    r.redirected ||
                    (r.finalUrl && r.finalUrl !== url) ||
                    (r.responseURL && r.responseURL !== url)
                ) {
                    finish(new Problem("Unexpected API response destination."));
                    return;
                }
                finish(null, { status: r.status, body: r.responseText, headers: r.responseHeaders });
            };
            const opts = {
                method: "GET",
                url,
                headers,
                timeout: 20000,
                anonymous: true,
                redirect: "error",
                onload: loaded,
                onerror: failed,
                ontimeout: timeout,
                onabort: () => finish(abortError())
            };
            try {
                if (typeof PDA_httpGet === "function") {
                    // The native bridge has no abort handle. Ignore late completions.
                    Promise.resolve(PDA_httpGet(url, headers)).then(loaded, failed);
                } else if (
                    typeof GM_xmlhttpRequest === "function" ||
                    (typeof GM !== "undefined" && typeof GM.xmlHttpRequest === "function")
                ) {
                    handle =
                        typeof GM_xmlhttpRequest === "function" ? GM_xmlhttpRequest(opts) : GM.xmlHttpRequest(opts);
                    if (handle?.then)
                        handle.then((r) => {
                            if (r?.status !== undefined) loaded(r);
                        }, failed);
                } else {
                    fetch(url, {
                        headers,
                        signal: controller.signal,
                        credentials: "omit",
                        redirect: "error",
                        referrerPolicy: "no-referrer"
                    })
                        .then(async (r) =>
                            loaded({
                                status: r.status,
                                responseText: await r.text(),
                                responseHeaders: r.headers,
                                redirected: r.redirected,
                                finalUrl: r.url
                            })
                        )
                        .catch(failed);
                }
            } catch (_) {
                failed();
            }
        });
    }
    const problems = {
        0: "Unknown error at Torn. Retry later.",
        1: "Missing key. Check API setup.",
        2: "Invalid API key. Enter a replacement in Settings.",
        5: "Rate limit reached.",
        6: "Invalid item ID. Check your selection.",
        8: "IP blocked. Stop requests and investigate before reconnecting.",
        9: "Torn API disabled. Retry after service resumes.",
        10: "Key owner in federal jail. Requests stopped.",
        11: "Key change cooldown.",
        12: "Torn could not look up the key. Retry later.",
        13: "Key inactive. Return to Torn and test it again.",
        14: "Daily allowance exhausted. Stop until reset.",
        15: "Torn reports an unavailable service. Retry later.",
        16: "Missing permission.",
        17: "Torn backend error. Retry later.",
        18: "Key paused. Resume it in Torn and test again.",
        22: "This selection requires API v1. Check for a TMAA update.",
        23: "Selection version mismatch. Check for a TMAA update.",
        24: "Selection temporarily closed. Retry later."
    };
    function decode(r, route) {
        const mime = readHeader(r.headers, "content-type"),
            retry = retryDelay(r.headers);
        const validMime = !mime || /^application\/(?:[\w.+-]+\+)?json(?:;|$)/i.test(mime.trim());
        let data;
        if (typeof r.body === "string" && r.body.length <= 12582912) {
            try {
                data = JSON.parse(r.body);
            } catch (_) {}
        } else if (typeof r.body === "object") data = r.body;
        const failed = data && Object.prototype.hasOwnProperty.call(data, "error");
        const code = failed && Number.isSafeInteger(data.error?.code) ? data.error.code : null;
        if (r.status === 429 || code === 5 || code === 11 || (retry && (failed || r.status >= 400))) {
            const wait = Math.max(retry, 60000);
            cooldown(wait);
            if (code === null || code === 5 || code === 11)
                throw new Problem("API paused for " + Math.ceil(wait / 1000) + " seconds. Retry later.", code ?? 5);
        }
        if (failed) {
            const feature =
                route === "/torn/items" ? "torn.items" : route === "/key/info" ? "key.info" : "market.itemmarket";
            const detail =
                code === 16
                    ? "Missing " + feature + " permission. Test the key again in Settings."
                    : problems[code] || "Unexpected response. Check permissions or try later.";
            throw new Problem("Torn API" + (code !== null ? " " + code : "") + ": " + detail, code);
        }
        if (!Number.isInteger(r.status) || r.status <= 0)
            throw new Problem("Torn API returned no valid HTTP status.");
        if (r.status < 200 || r.status >= 300) throw new Problem("Torn API HTTP " + r.status + ". Retry later.");
        if (!validMime || !data || typeof data !== "object" || Array.isArray(data))
            throw new Problem("Torn did not return valid JSON. Check the connection.");
        return data;
    }
    function api(path, params, signal, key = state.key) {
        if (!/^\/(?:key\/info|torn\/items|market\/[1-9]\d*\/itemmarket)$/.test(path))
            throw new Problem("Unsupported API endpoint.");
        if (!keyFormat(key)) throw new Problem("Enter a Public API key in Settings.");
        const route = path.replace(/\/\d+\//, "/{id}/"),
            epoch = state.epoch;
        const url = new URL("https://api.torn.com/v2" + path);
        if (route.startsWith("/market/")) {
            if (!Number.isSafeInteger(params.offset) || params.offset < 0) throw new Problem("Invalid offset.");
            url.searchParams.set("limit", "100");
            url.searchParams.set("offset", String(params.offset));
        }
        url.searchParams.set("comment", "TMAA");
        const job = async () => {
            for (let i = 0; i < 2; i++) {
                try {
                    return await sharedGate(async () => {
                        inView(signal);
                        if (epoch !== state.epoch || (path !== "/key/info" && key !== state.key))
                            throw abortError();
                        await reserveSlot(signal); await wdReserve();
                        inView(signal);
                        const start = Date.now();
                        let status = 0;
                        log("api-start", { route, attempt: i + 1 });
                        try {
                            const response = await transport(url.href, key, signal);
                            inView(signal);
                            if (epoch !== state.epoch) throw abortError();
                            status = Number.isInteger(response.status) ? response.status : 0;
                            const parsed = decode(response, route);
                            log("api-ok", { route, status, ms: Date.now() - start });
                            return parsed;
                        } catch (e) {
                            log(
                                e.name === "AbortError" ? "api-stop" : "api-failed",
                                {
                                    route,
                                    status,
                                    code: e instanceof Problem ? e.code : null,
                                    ms: Date.now() - start
                                },
                                "WARN"
                            );
                            throw e;
                        }
                    }, signal);
                } catch (e) {
                    if (e.name === "AbortError") throw e;
                    if (!i && [12, 17].includes(e.code) && gate.memory.blockedUntil <= Date.now()) {
                        await pause(4300 + Math.random() * 600, signal);
                        continue;
                    }
                    if (e instanceof Problem) await handleFailure(e, path, key);
                    throw e;
                }
            }
        };
        const result = gate.tail.then(job, job);
        gate.tail = result.catch(() => {});
        return result;
    }

    function normalizeCatalog(data) {
        if (!Array.isArray(data?.items)) throw new Problem("Unexpected item catalog format.");
        const items = {};
        for (const x of data.items) {
            if (
                !isItemId(x?.id) ||
                !label(x.name) ||
                !label(x.type) ||
                typeof x.is_tradable !== "boolean" ||
                !x.value
            )
                continue;
            const shops = Array.isArray(x.value.shops) ? x.value.shops : [];
            let npc = 0,
                names = [];
            for (const shop of shops) {
                if (
                    shop?.country !== "Torn" ||
                    !label(shop.shop) ||
                    !validPrice(shop.sell_price) ||
                    shop.sell_price < npc
                )
                    continue;
                if (shop.sell_price > npc) names = [];
                npc = shop.sell_price;
                names.push(shop.shop);
            }
            items[x.id] = {
                id: x.id,
                name: x.name,
                type: x.type,
                tradable: x.is_tradable,
                average: validPrice(x.value.market_price) ? x.value.market_price : null,
                npc,
                shop: [...new Set(names)].join(", ")
            };
        }
        if (!Object.keys(items).length) throw new Problem("Catalog contains no usable items.");
        return items;
    }
    function label(s) {
        return typeof s === "string" && s.length <= 256 && !!s.trim() && !/[\x00-\x1f]/.test(s);
    }
    function validCatalogCache(items) {
        if (!items || typeof items !== "object" || Array.isArray(items)) return false;
        const keys = Object.keys(items);
        return (
            keys.length > 0 &&
            keys.length <= 20000 &&
            keys.every((k) => {
                const x = items[k];
                return (
                    isItemId(x?.id) &&
                    String(x.id) === k &&
                    label(x.name) &&
                    label(x.type) &&
                    typeof x.tradable === "boolean" &&
                    (x.average === null || validPrice(x.average)) &&
                    (x.npc === 0 || validPrice(x.npc)) &&
                    typeof x.shop === "string" &&
                    x.shop.length <= 1024
                );
            })
        );
    }
    function clearCatalog(erase = true) {
        clearTimeout(state.catalogTimer);
        state.catalog = {};
        state.catalogAt = 0;
        state.storedCatalog = null;
        state.catalogOwner = "";
        if (erase) void saveData(CATALOG, null);
        ui("#tmaa-item-list")?.replaceChildren();
    }
    function adoptCatalog(c) {
        state.catalog = c.items;
        state.catalogAt = c.at;
        state.catalogOwner = c.scope;
        clearTimeout(state.catalogTimer);
        state.catalogTimer = setTimeout(
            () => {
                clearCatalog();
                if (active()) {
                    syncInputs();
                    render();
                    highlight();
                }
            },
            Math.max(0, c.at + DAY - Date.now())
        );
        populateCatalog();
    }
    function hasCatalog() {
        return (
            state.access?.items &&
            state.catalogAt > 0 &&
            Date.now() - state.catalogAt < DAY &&
            state.catalogOwner === state.access.scope
        );
    }
    async function catalog(signal, force = false) {
        inView(signal);
        if (!state.access?.items)
            throw new Problem("Catalog unavailable. Enable torn.items or select an item by ID.", 16);
        if (!force && hasCatalog()) return;
        const items = normalizeCatalog(await api("/torn/items", {}, signal));
        inView(signal);
        const entry = { schema: 2, scope: state.access.scope, at: Date.now(), items };
        adoptCatalog(entry);
        if (entry.scope) void saveData(CATALOG, entry);
        log("catalog-loaded", { count: Object.keys(items).length });
    }
    function normalizeMarket(data, id) {
        const m = data?.itemmarket,
            item = m?.item,
            meta = data?._metadata;
        if (
            !Array.isArray(m?.listings) ||
            m.listings.length > 100 ||
            item?.id !== id ||
            !label(item.name) ||
            !label(item.type)
        )
            throw new Problem("Market item or listing format mismatch. Quote discarded.");
        if (
            !positiveInt(m.cache_timestamp) ||
            m.cache_timestamp * 1000 > Date.now() + 60000 ||
            (m.cache_delay !== undefined &&
                (!Number.isSafeInteger(m.cache_delay) || m.cache_delay < 0 || m.cache_delay > 2147483647))
        )
            throw new Problem("Missing or invalid market cache time. Quote discarded.");
        const listings = m.listings.map((x) => {
            if (!validPrice(x?.price) || !positiveInt(x.amount) || x.amount > 2147483647)
                throw new Problem("Invalid listing price or quantity. Quote discarded.");
            return {
                price: x.price,
                amount: x.amount,
                details: Object.prototype.hasOwnProperty.call(x, "item_details")
            };
        });
        const links = meta?.links;
        const next = links?.next;
        const total = meta?.total;
        return {
            item: {
                id,
                name: item.name,
                type: item.type,
                average: validPrice(item.average_price) ? item.average_price : null
            },
            listings,
            sourceAt: m.cache_timestamp * 1000,
            delay: (m.cache_delay ?? 0) * 1000,
            next,
            total,
            badMeta:
                !(next === null || (typeof next === "string" && next.length > 0)) ||
                (total !== undefined && (!Number.isSafeInteger(total) || total < 0))
        };
    }
    function cursor(href, path, expected) {
        try {
            const u = new URL(href, "https://api.torn.com/v2" + path);
            const offsets = u.searchParams.getAll("offset");
            if (
                u.origin !== "https://api.torn.com" ||
                u.username ||
                u.password ||
                u.hash ||
                u.pathname !== "/v2" + path ||
                offsets.length !== 1 ||
                offsets[0] !== String(expected) ||
                u.searchParams.has("bonus")
            )
                return null;
            return expected;
        } catch (_) {
            return null;
        }
    }
    function remember(id, b) {
        state.books.delete(id);
        state.books.set(id, b);
        if (state.books.size > 125) {
            for (const i of state.books.keys())
                if (i !== state.selected && !state.watch.includes(i)) {
                    state.books.delete(i);
                    state.watchResults.delete(i);
                    break;
                }
        }
    }
    async function book(id, signal) {
        const old = state.books.get(id),
            pages = state.prefs.pages;
        if (old && !old.error && Date.now() < old.expires && (!old.partial || old.pages === pages)) return old;
        const path = "/market/" + id + "/itemmarket",
            all = [],
            seen = new Set();
        let first = null,
            offset = 0,
            partial = "";
        for (let i = 0; i < pages; i++) {
            const part = normalizeMarket(await api(path, { offset }, signal), id);
            inView(signal);
            if (!first) first = part;
            if (
                part.sourceAt !== first.sourceAt ||
                part.item.average !== first.item.average ||
                part.item.type !== first.item.type ||
                part.total !== first.total
            ) {
                partial = "Snapshot changed between pages";
                break;
            }
            const signature = JSON.stringify(part.listings);
            if (seen.has(signature)) {
                partial = "Repeated page";
                break;
            }
            seen.add(signature);
            all.push(...part.listings);
            if (part.badMeta) {
                partial = "Missing or invalid page metadata";
                break;
            }
            if (part.next === null) {
                if (part.total !== undefined && all.length !== part.total) partial = "Listing count changed";
                break;
            }
            if (!part.listings.length || (part.total !== undefined && all.length >= part.total)) {
                partial = "Inconsistent pagination";
                break;
            }
            if (i === pages - 1) {
                partial = "Page limit reached";
                break;
            }
            offset = cursor(part.next, path, all.length);
            if (offset === null) {
                partial = "Missing or invalid next page";
                break;
            }
        }
        inView(signal);
        const retrievedAt = Date.now(),
            refreshAt = first.sourceAt + Math.max(HOUR, first.delay);
        const result = {
            item: first.item,
            listings: all.sort((a, b) => a.price - b.price),
            sourceAt: first.sourceAt,
            delay: first.delay,
            refreshAt,
            retrievedAt,
            partial: !!partial,
            warning: partial,
            pages,
            expires: Math.max(retrievedAt + 30000, partial && partial !== "Page limit reached" ? 0 : refreshAt),
            error: ""
        };
        result.tiers = tiers(result.listings);
        result.equipment =
            /weapon|armor|armour|primary|secondary|melee|defensive/i.test(result.item.type) ||
            result.listings.some((x) => x.details);
        remember(id, result);
        return result;
    }
    function isStale(b, p = state.prefs) {
        return !b || !!b.error || Date.now() - b.sourceAt >= p.staleSeconds * 1000;
    }
    function isEquipment(b) {
        return (
            b.equipment ||
            /weapon|armor|armour|primary|secondary|melee|defensive/i.test(state.catalog[b.item.id]?.type || "")
        );
    }
    function age(b) {
        const secs = Math.max(0, Math.floor((Date.now() - b.sourceAt) / 1000));
        return Math.floor(secs / 60) + "m " + (secs % 60) + "s old at last check";
    }
    function timeStamp(t) {
        return new Date(t).toISOString().slice(0, 19).replace("T", " ") + " UTC";
    }

    function netUnit(sell, p) {
        if (!positiveInt(sell) || sell > MAX_MONEY) return null;
        const taxable = p.venue === "market" && p.mode !== "npc";
        const tax = taxable ? fee(sell, p.baseFee) : 0,
            anon = taxable && p.anonymous ? fee(sell, p.anonFee) : 0;
        const reserve = fee(sell, p.reserve);
        return { gross: sell, tax: tax + anon, reserve, net: sell - tax - anon - reserve };
    }
    // Integer cents of a percentage point. Use integer ratios, including at exact ROI boundaries.
    function maxBuy(sell, p) {
        const n = netUnit(sell, p);
        if (!n || n.net <= 0) return 0;
        return Math.max(
            0,
            Math.min(n.net - Math.max(1, p.minProfit), Math.floor((n.net * 10000) / (10000 + bps(p.minROI))))
        );
    }
    function passes(price, net, p) {
        return (
            net - price >= Math.max(1, p.minProfit) && price <= Math.floor((net * 10000) / (10000 + bps(p.minROI)))
        );
    }
    function discount(unit, percent) {
        return Math.floor((Math.max(0, unit) * (10000 - bps(percent))) / 10000);
    }
    function tiers(listings) {
        const rows = [];
        for (const x of listings) {
            const last = rows[rows.length - 1];
            if (last?.price === x.price) last.amount += x.amount;
            else rows.push({ price: x.price, amount: x.amount });
        }
        return rows;
    }

    function makePlan(rows, sell, p, mustClear = false) {
        const unit = netUnit(sell, p);
        if (!unit || unit.net <= 0) return null;
        let funds = p.budget || Number.MAX_SAFE_INTEGER,
            left = p.qty,
            cost = 0,
            quantity = 0;
        const chosen = [];
        for (const row of rows) {
            const take = Math.min(row.amount, left, Math.floor(funds / row.price));
            if (mustClear && (take !== row.amount || !passes(row.price, unit.net, p))) return null;
            if (!passes(row.price, unit.net, p) || take <= 0) continue;
            const expense = take * row.price;
            if (!Number.isSafeInteger(expense + cost) || !Number.isSafeInteger((quantity + take) * sell))
                return null;
            chosen.push({ ...row, take, profit: unit.net - row.price });
            cost += expense;
            quantity += take;
            funds -= expense;
            left -= take;
        }
        if (!quantity) return null;
        const gross = quantity * sell,
            tax = quantity * unit.tax,
            reserve = quantity * unit.reserve;
        const profit = quantity * unit.net - cost;
        return {
            rows: chosen,
            quantity,
            cost,
            gross,
            tax,
            reserve,
            profit,
            roi: (profit / cost) * 100,
            sell,
            ceiling: maxBuy(sell, p)
        };
    }
    function noPlan(reason) {
        return { reason, plan: null, sell: 0 };
    }
    function analyze(b, p, info = {}) {
        if (state.halted) return noPlan(state.halted);
        if (!b || b.error) return noPlan(b?.error || "Scan this item to load market listings.");
        if (isStale(b, p))
            return noPlan(
                "Snapshot exceeds your age limit. Check Torn directly or refresh after the cache changes."
            );
        if (isEquipment(b)) return noPlan("Individual quality or bonuses vary. Inspect this item in Torn.");
        if (!b.listings.length)
            return noPlan(b.partial ? "Incomplete response. Check the item in Torn." : "No listings returned.");
        const rows = b.tiers,
            average = b.item.average;
        if (p.mode === "gap") {
            if (b.partial)
                return noPlan("Partial listings cannot confirm a full gap. Check the page limit and refresh.");
            if (p.capAverage && !average)
                return noPlan("No market value to cap this estimate. Try a manual target.");
            // Compare cumulative prefixes once. The most expensive unit is the tightest
            // profit/ROI constraint. Materialize the winner only, avoiding quadratic work.
            let best = null,
                cost = 0,
                quantity = 0;
            for (let i = 1; i < rows.length; i++) {
                const lower = rows[i - 1],
                    next = rows[i].price;
                quantity += lower.amount;
                if (quantity > p.qty) break;
                cost += lower.price * lower.amount;
                if (!Number.isSafeInteger(cost) || (p.budget && cost > p.budget)) break;
                const target = p.capAverage ? Math.min(next, average) : next;
                const sell = Math.min(next - 1, discount(target - p.undercut, p.haircut));
                if (sell <= lower.price || sell >= next || !Number.isSafeInteger(sell * quantity)) continue;
                const n = netUnit(sell, p);
                if (!n || !passes(lower.price, n.net, p)) continue;
                const profit = n.net * quantity - cost;
                if (!best || profit > best.profit) best = { profit, sell, count: i, benchmark: next };
            }
            const plan = best ? makePlan(rows.slice(0, best.count), best.sell, p, true) : null;
            if (!plan)
                return noPlan(
                    "No complete profitable gap fits your limits. Adjust budget, quantity or profit targets."
                );
            plan.benchmark = best.benchmark;
            return {
                plan,
                sell: plan.sell,
                reason:
                    "Gap estimate: clear every cheaper tier shown. Next ask " +
                    money(best.benchmark) +
                    ". Confirm remaining stock and demand before buying."
            };
        }
        const manual = p.mode === "manual",
            npc = p.mode === "npc";
        if (npc && !hasCatalog()) return noPlan("NPC estimates need a current item catalog. Load it in Settings.");
        const sell = manual ? p.sell : npc ? info.npc : average ? discount(average, p.haircut) : 0;
        if (!validPrice(sell))
            return noPlan(
                npc
                    ? "No verified Torn shop sell-back price for this item."
                    : "No resale price. Enter a manual target or choose another strategy."
            );
        return {
            plan: makePlan(rows, sell, p),
            sell,
            reason: manual
                ? "Manual target. Confirm your buyer and price."
                : npc
                  ? "Torn shop sell-back: " + info.shop + ". Verify eligibility in game."
                  : "Market-value estimate. The average is not a buyer's offer."
        };
    }

    // Only explicit item IDs, current hash routes and item images identify rows.
    const ID_TOKEN = /^[1-9]\d{0,9}$/;
    function parseId(value) {
        const id = Number(value);
        return ID_TOKEN.test(value) && isItemId(id) ? id : 0;
    }
    function routeItem() {
        const url = new URL(location.href);
        const params = new URLSearchParams(url.hash.replace(/^#\/?(?:market\/)?/i, ""));
        for (const origin of [params, url.searchParams])
            for (const key of ["itemID", "itemId", "itemid"]) {
                if (origin.has(key)) return parseId(origin.get(key));
            }
        return 0;
    }
    function marketLink(id) {
        const item = state.catalog[id] || state.books.get(id)?.item || { name: "Item " + id, type: "" };
        const params = new URLSearchParams({ itemID: String(id), itemName: item.name, itemType: item.type });
        return "https://www.torn.com/page.php?sid=ItemMarket#/market/view=search&" + params.toString();
    }
    const ITEM_ROWS = "[class*='itemList_'] > li,[data-item-id],[data-itemid]";
    const SELLERS = "[class*='sellerList_'],[data-testid='seller-list']";
    function rowItem(row) {
        const raw = row.getAttribute("data-item-id") || row.getAttribute("data-itemid");
        const image = $("img[src*='/images/items/']", row);
        const match = image?.getAttribute("src")?.match(/\/images\/items\/(\d+)(?:\/|\.)/);
        const id = parseId(raw);
        if (raw && (!id || (match && parseId(match[1]) !== id))) return 0;
        return id || (match ? parseId(match[1]) : 0);
    }
    function parseMoney(value) {
        const s = String(value || "")
            .replace(/\u00a0/g, " ")
            .trim();
        if (!/^\$?\s*(?:\d{1,3}(?:,\d{3})+|\d+)$/.test(s)) return null;
        const n = Number(s.replace(/[$,\s]/g, ""));
        return validPrice(n) ? n : null;
    }
    function clearHighlights(keep = new Map()) {
        for (const row of state.marked)
            if (!keep.has(row)) {
                row.classList.remove("tmaa-profit-row");
                row.removeAttribute("data-tmaa-profit");
            }
        for (const [row, label] of keep) {
            if (!row.classList.contains("tmaa-profit-row")) row.classList.add("tmaa-profit-row");
            if (row.getAttribute("data-tmaa-profit") !== label) row.setAttribute("data-tmaa-profit", label);
        }
        state.marked = new Set(keep.keys());
    }
    function visible(node) {
        return (
            node.getClientRects().length > 0 &&
            !node.closest("[hidden],[aria-hidden=true]") &&
            getComputedStyle(node).visibility !== "hidden"
        );
    }
    function highlight() {
        const root = state.marketRoot,
            keep = new Map();
        if (
            !active() ||
            !root?.isConnected ||
            !state.prefs.highlight ||
            !state.access?.market ||
            state.halted ||
            !state.books.size
        ) {
            if (state.marked.size) clearHighlights();
            return;
        }
        const lists = $$(SELLERS, root),
            route = routeItem();
        for (const list of lists) {
            const parent = list.closest(ITEM_ROWS);
            const id = parent ? rowItem(parent) : lists.length === 1 ? route : 0;
            if (!id || (route && id !== route)) continue;
            const b = state.books.get(id);
            if (!b || b.partial) continue;
            const result = analyze(b, prefsFor(id), state.catalog[id]);
            if (!result.plan) continue;
            const deals = new Map(result.plan.rows.map((d) => [d.price, d]));
            for (const row of list.children) {
                if (!(row instanceof HTMLElement) || !visible(row)) continue;
                const cells = $$("[class*='price_'],[data-testid='price']", row).filter(visible);
                if (cells.length !== 1) continue;
                const deal = deals.get(parseMoney(cells[0].textContent));
                if (deal) keep.set(row, "TMAA est. +" + money(deal.profit) + "/unit · tier cap " + num(deal.take));
            }
        }
        clearHighlights(keep);
    }

    function injectStyle() {
        if ($("#tmaa-style")) return;
        const s = element("style");
        s.id = "tmaa-style";
        s.textContent = `
        #tmaa-dashboard[hidden]{display:none!important}#tmaa-dashboard{max-width:100%;min-width:0;overflow-wrap:anywhere;color:#e8edf4;background:#171c24;border:1px solid #414a59;border-top:3px solid #ecc022;border-radius:8px;margin:12px 0;padding:14px;font:13px/1.5 system-ui,Arial,sans-serif;box-sizing:border-box;clear:both}
        #tmaa-dashboard *{box-sizing:border-box}#tmaa-dashboard h2{font-size:18px;color:#fff;margin:0}#tmaa-dashboard p{margin:8px 0}#tmaa-dashboard small,#tmaa-dashboard .tmaa-muted{color:#adb8c8}
        #tmaa-dashboard .tmaa-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0}#tmaa-dashboard .tmaa-grid{display:grid;align-items:end;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px;margin:10px 0}
        #tmaa-dashboard label{min-width:0;display:flex;flex-direction:column;gap:4px;color:#dce4ef}#tmaa-dashboard label.tmaa-check{flex-direction:row;align-items:center}
        #tmaa-dashboard input,#tmaa-dashboard select,#tmaa-dashboard textarea{background:#242c38;color:#fff;border:1px solid #56647a;border-radius:4px;padding:8px;min-height:40px;font:inherit;max-width:100%;width:100%}
        #tmaa-dashboard input[type=checkbox]{width:18px;min-height:18px}#tmaa-dashboard button,#tmaa-dashboard a:not(.tw-support-btn){display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:7px 11px;border:1px solid #59677c;border-radius:5px;background:#2b3544;color:#fff;text-decoration:none;cursor:pointer;font:inherit;touch-action:manipulation}
        #tmaa-dashboard button:disabled{opacity:.45;cursor:default}#tmaa-dashboard :focus-visible{outline:2px solid #ecc022;outline-offset:2px}#tmaa-dashboard .tmaa-primary{background:#ecc022;color:#171c24;border-color:#ecc022;font-weight:700}
        #tmaa-dashboard details{border-top:1px solid #3f4957;margin-top:12px;padding-top:9px}#tmaa-dashboard summary{cursor:pointer;font-weight:600;min-height:36px;padding:5px 0}#tmaa-dashboard .tmaa-table-wrap{overflow:auto;max-height:380px}
        #tmaa-dashboard table{border-collapse:collapse;width:100%;white-space:nowrap;font-variant-numeric:tabular-nums}#tmaa-dashboard th,#tmaa-dashboard td{padding:8px;border-bottom:1px solid #3b4655;text-align:right}#tmaa-dashboard th:first-child,#tmaa-dashboard td:first-child{text-align:left}#tmaa-dashboard th{color:#c8d4e5;background:#222a36;position:sticky;top:0}
        #tmaa-dashboard .tmaa-good{color:#83e0a6}#tmaa-dashboard .tmaa-note{background:#222a36;border-left:3px solid #ecc022;padding:8px 10px}#tmaa-storage:empty{display:none}#tmaa-storage{color:#ffd187}#tmaa-dashboard .tmaa-bar>*{min-width:0;max-width:100%}#tmaa-dashboard .tmaa-bar>input{flex:1 1 205px}#tmaa-status{overflow-wrap:anywhere}#tmaa-dashboard .tmaa-table-wrap{max-width:100%}#tmaa-watch-results td:nth-child(5){white-space:normal;min-width:180px;max-width:320px}#tmaa-dashboard [hidden]{display:none!important}
        #tmaa-dashboard #tmaa-support{position:static;inset:auto;z-index:auto;width:auto;display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;gap:10px;margin:8px 0}#tmaa-dashboard #tmaa-support .tw-support-btn{width:auto;min-height:44px;flex:1 1 190px}
        .tmaa-profit-row{box-shadow:inset 4px 0 #32bd75!important;background-color:rgba(50,189,117,.12)!important}.tmaa-profit-row::after{content:attr(data-tmaa-profit);display:block;color:#128044;font-size:11px;font-weight:700;padding:3px 8px;pointer-events:none}
        @media(max-width:650px){
        #tmaa-dashboard .tmaa-table-wrap table,#tmaa-dashboard .tmaa-table-wrap tbody{display:block}
        #tmaa-dashboard .tmaa-table-wrap thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
        #tmaa-dashboard .tmaa-table-wrap tr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 4px;background:#202835;padding:10px;border-radius:5px;margin-top:6px}
        #tmaa-dashboard .tmaa-table-wrap td{display:block;border:0;text-align:left;white-space:normal;min-width:0;padding:0;max-width:none}
        #tmaa-dashboard .tmaa-table-wrap td::before{content:attr(data-label);display:block;font-size:11px;color:#b8c6d6}
        #tmaa-dashboard #tmaa-watch-results td:is(:first-child,:nth-child(5),:last-child){grid-column:1/-1}
        #tmaa-dashboard #tmaa-watch-results td:first-child{font-weight:700}
        #tmaa-dashboard #tmaa-watch-results td:is(:first-child,:last-child)::before{display:none}
        #tmaa-dashboard #tmaa-watch-results .tmaa-bar{margin:0}
        #tmaa-dashboard #tmaa-watch-results button{flex:1}
        #tmaa-dashboard #tmaa-quotes td:nth-child(4){grid-column:span 2}
        }
        @media(max-width:480px){#tmaa-dashboard{padding:10px}#tmaa-dashboard .tmaa-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#tmaa-dashboard .tmaa-bar>*{flex:1 1 auto}#tmaa-dashboard h2{font-size:16px}#tmaa-dashboard td,#tmaa-dashboard th{padding:6px}}
        `;
        (document.head || document.body).appendChild(s);
    }
    function field(name, label, type, choices) {
        const wrap = element("label", label),
            input = element(type === "select" ? "select" : "input");
        input.id = "tmaa-" + name;
        input.dataset.setting = name;
        if (type === "select")
            for (const [value, title] of choices) {
                const option = element("option", title);
                option.value = value;
                input.appendChild(option);
            }
        else {
            input.type = type;
            if (type === "number") {
                input.min = { qty: "1", pages: "1", staleSeconds: "30" }[name] || "0";
                input.max = String(
                    {
                        qty: 1000000,
                        pages: 5,
                        staleSeconds: 3600,
                        baseFee: 50,
                        anonFee: 50,
                        reserve: 50,
                        minROI: 10000,
                        haircut: 90
                    }[name] ?? MAX_MONEY
                );
                input.step = ["baseFee", "anonFee", "reserve", "minROI", "haircut"].includes(name) ? "0.01" : "1";
                input.inputMode = "decimal";
            }
        }
        if (type === "checkbox") wrap.className = "tmaa-check";
        wrap.appendChild(input);
        return wrap;
    }
    function group(fields) {
        const d = element("div", undefined, "tmaa-grid");
        fields.forEach((f) => d.appendChild(field(...f)));
        return d;
    }
    function populateCatalog() {
        const list = ui("#tmaa-item-list");
        if (!list) return;
        const nodes = Object.values(state.catalog)
            .filter((x) => x.tradable)
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((x) => {
                const o = element("option");
                o.value = x.id + " - " + x.name;
                return o;
            });
        list.replaceChildren(...nodes);
    }
    function syncInputs() {
        const p = prefsFor(state.selected);
        for (const e of $$("[data-setting]", state.ui || document)) {
            const value = p[e.dataset.setting];
            if (e.type === "checkbox") e.checked = !!value;
            else e.value = String(value);
        }
        const sellInput = ui("#tmaa-sell");
        if (ui("#tmaa-venue")) ui("#tmaa-venue").disabled = p.mode === "npc";
        if (sellInput) sellInput.disabled = p.mode !== "manual";
        const id = state.selected,
            item = state.catalog[id] || state.books.get(id)?.item;
        text(ui("#tmaa-current"), id ? (item?.name || "Item") + " [" + id + "]" : "No item selected");
        const input = ui("#tmaa-item");
        if (input && document.activeElement !== input && !state.editingItem)
            input.value = id ? id + (item ? " - " + item.name : "") : "";
        keySummary();
    }
    function taskButton(label, handler) {
        const b = button(label, handler);
        b.dataset.task = "";
        return b;
    }
    function buildUI() {
        const d = element("section");
        d.id = "tmaa-dashboard";
        d.setAttribute("aria-label", "Torn Market Arbitrage Assistant");
        d.innerHTML = `<div class="tmaa-bar"><h2>Market Arbitrage Assistant</h2><small>v${VERSION}</small></div>
        <div class="tmaa-bar"><input id="tmaa-item" aria-label="Item name or ID" list="tmaa-item-list" placeholder="Item name or ID, e.g. 206" autocomplete="off"><datalist id="tmaa-item-list"></datalist><button type="button" id="tmaa-select">Select item</button><button type="button" id="tmaa-refresh" class="tmaa-primary">Refresh quotes</button><button type="button" id="tmaa-stop" disabled>Stop scan</button></div>
        <strong id="tmaa-current">No item selected</strong><div id="tmaa-main-fields"></div>
        <div class="tmaa-bar" id="tmaa-item-actions"></div><p id="tmaa-status" role="status" aria-live="polite"></p>
        <p id="tmaa-storage" role="status"></p><div id="tmaa-summary"></div><div id="tmaa-quotes"></div>
        <details id="tmaa-watch-details"><summary>Watchlist scanner</summary><p class="tmaa-muted">Each item gets its own plan and budget. Scan results are alternatives, not one combined shopping basket.</p><div class="tmaa-bar" id="tmaa-watch-actions"></div><div id="tmaa-watch-results"></div></details>
        <details id="tmaa-settings"><summary>Settings, API key &amp; support</summary><p>Use a <a href="https://www.torn.com/api.html#builder" target="_blank" rel="noopener noreferrer">Public or custom Torn key</a>. Quotes need market.itemmarket; name search and shop prices need torn.items. Test checks ownership and permissions. A valid test can activate a session key. Save also tests the key.</p>
        <p class="tmaa-muted">Data use: compare prices for your trading decisions. Only Torn receives API requests. This device keeps settings, targets and watchlist until reset, a public catalog with a hashed scope for up to 24 hours of use, and quotes and diagnostics in page memory. No key or private API response is exported to the author or sponsors. Forget clears the active key and quote and catalog caches. Clear local settings separately below.</p>
        <p id="tmaa-vault"></p>
        <div class="tmaa-bar"><input id="tmaa-api-key" type="password" minlength="16" maxlength="16" autocomplete="off" spellcheck="false" autocapitalize="none" aria-label="Torn API key" placeholder="16-character API key"><button type="button" id="tmaa-key-test">Test key</button><button type="button" id="tmaa-key-save">Save key</button><button type="button" id="tmaa-key-forget">Forget key</button></div><p id="tmaa-key-status" role="status"></p>
<div id="tmaa-settings-fields"></div><div class="tmaa-bar" id="tmaa-tools"></div><div id="tmaa-support-host"></div><p class="tmaa-muted">Xanax tips: open Items, find Xanax, choose Send, and enter ThaWookie [2954173].</p>
        <p class="tmaa-muted">Support opens only on tap. Review logs and DOM reports before sharing.</p>
</details>
        <details><summary>How the calculations work</summary><p>Price gap requires every cheaper tier in a feasible plan, then estimates a resale below the next tier. Market value uses Torn’s average with your safety discount. Manual price uses your buyer’s offer or your own target. NPC sell-back uses a Torn shop’s sell_price where available.</p><p>Net profit = resale revenue − sales fees − reserve − purchase cost. ROI = net profit ÷ purchase cost. Fees and reserves round up per unit to avoid optimistic estimates. A budget of 0 means no budget cap. Quantity caps the entire item plan. Your minimum profit and ROI apply to every purchased unit.</p><p>Torn caches item market quotes globally for an hour. Refresh can reuse that snapshot. Shortening the age limit hides older estimates. Partial depth disables gap plans and highlights. Listings can disappear, and resale needs a buyer. Equipment with varying stats is excluded from automatic plans. Use Open item market to check availability and buy in Torn.</p></details>`;
        text(
            $("#tmaa-vault", d),
            vault
                ? "Save keeps your key in isolated manager storage until forgotten."
                : "This device keeps the key only in page memory. Re-enter it after a reload."
        );
        if (!vault) text($("#tmaa-key-save", d), "Use for this page");
        $("#tmaa-settings", d).open = !state.key;
        $("#tmaa-main-fields", d).appendChild(
            group([
                [
                    "mode",
                    "Resale strategy",
                    "select",
                    [
                        ["gap", "Buy price gap"],
                        ["manual", "Manual resale price"],
                        ["average", "Market value estimate"],
                        ["npc", "NPC sell-back"]
                    ]
                ],
                [
                    "venue",
                    "Sell through",
                    "select",
                    [
                        ["market", "Item market"],
                        ["bazaar", "My bazaar (0% sales fee)"],
                        ["trade", "Agreed trade (0% sales fee)"]
                    ]
                ],
                ["sell", "Manual sell price / item ($)", "number"],
                ["qty", "Maximum total quantity", "number"],
                ["budget", "Total budget per plan ($; 0 = uncapped)", "number"]
            ])
        );
        $("#tmaa-settings-fields", d).appendChild(
            group([
                ["baseFee", "Market sales fee (%)", "number"],
                ["anonymous", "Sell anonymously", "checkbox"],
                ["anonFee", "Anonymous extra fee (%; perk = 0)", "number"],
                ["reserve", "Cost/risk reserve (%)", "number"],
                ["minProfit", "Minimum profit / unit ($)", "number"],
                ["minROI", "Minimum ROI (%)", "number"],
                ["haircut", "Estimate safety discount (%)", "number"],
                ["undercut", "Gap undercut ($)", "number"],
                ["capAverage", "Cap gap target at market value", "checkbox"],
                ["highlight", "Highlight matching seller rows", "checkbox"],
                ["pages", "Maximum pages / item (1 to 5)", "number"],
                ["staleSeconds", "Max snapshot age in seconds (30 to 3600)", "number"]
            ])
        );
        $("#tmaa-item-actions", d).append(
            button("Save target for this item", saveTarget),
            button("Use global defaults", clearTarget),
            button("★ Add to watchlist", addWatch)
        );
        $("#tmaa-watch-actions", d).append(
            taskButton("Scan watchlist", () => runScan([...state.watch])),
            button("Add visible category items", addVisible),
            button("Export scan CSV", exportCSV)
        );
        $("#tmaa-tools", d).append(
            taskButton("Reload item catalog", () => {
                if (!state.key) {
                    promptKey();
                    return;
                }
                runTask(async (signal) => {
                    await ensureAccess(signal);
                    await catalog(signal, true);
                    state.keyNote = "";
                    notice("Catalog updated.");
                });
            }),
            taskButton("Reset local settings", () => {
                if (!window.confirm("Reset preferences, saved targets and watchlist? Your API key is kept."))
                    return;
                state.prefs = { ...DEFAULTS };
                state.watch = [];
                state.drafts = {};
                state.targets = {};
                resetQuotes();
                saveConfig();
                syncInputs();
                render();
                notice("Local settings reset.");
            }),
            button("🪲", () => MyDebug.toggleView()),
            button("📋 Copy Logs to Clipboard", function () {
                MyDebug.copy(this);
            })
        );
        $("#tmaa-tools button:nth-child(3)", d).setAttribute("aria-label", "Toggle debugger");
        for(const name of ['click','change','keydown'])d.addEventListener(name,e=>{if(!e.isTrusted)e.stopImmediatePropagation();},true);
        wdProtect($("#tmaa-api-key",d),'16-character Torn API key');
        for(const b of Array.from($("#tmaa-tools",d).children).slice(-2))b.dataset.wdDiagnostics='';
        $('#tmaa-settings > summary',d).addEventListener('click',e=>{if(!wd?.mounted&&wd?.select())e.preventDefault();});
        $("#tmaa-key-save", d).addEventListener("click", event => event.isTrusted && submitKey(true));
        $("#tmaa-key-test", d).addEventListener("click", event => event.isTrusted && submitKey(false));
        $("#tmaa-item", d).addEventListener("input", () => {
            state.editingItem = true;
        });
        $("#tmaa-watch-details", d).addEventListener("toggle", renderWatch);
        $("#tmaa-key-forget", d).addEventListener("click", event=>event.isTrusted&&forgetKey());
        $("#tmaa-select", d).addEventListener("click", selectFromInput);
        $("#tmaa-item", d).addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                selectFromInput();
            }
        });
        $("#tmaa-refresh", d).addEventListener("click", () =>
            state.editingItem ? selectFromInput() : runScan([state.selected])
        );
        $("#tmaa-stop", d).addEventListener("click", () => state.scanAbort?.abort());
        d.addEventListener("change", (e) => {
            const input = e.target,
                name = input.dataset.setting;
            if (!Object.prototype.hasOwnProperty.call(DEFAULTS, name) || !name || input !== ui("#tmaa-" + name))
                return;
            const raw =
                input.type === "checkbox"
                    ? input.checked
                    : input.tagName === "SELECT"
                      ? input.value
                      : Number(input.value);
            if (input.type === "number" && (input.value.trim() === "" || !Number.isFinite(raw))) {
                notice("Enter a valid number; your previous setting is unchanged.", "WARN");
                syncInputs();
                return;
            }
            const next = validatePrefs({ ...prefsFor(state.selected), [name]: raw });
            if (next[name] !== raw) {
                notice("That value is outside the supported range.", "WARN");
                syncInputs();
                return;
            }
            if (state.selected && ["mode", "venue", "sell"].includes(name)) {
                state.drafts[state.selected] = { ...(state.drafts[state.selected] || {}), [name]: raw };
            } else state.prefs[name] = next[name];
            if (!state.selected || !["mode", "venue", "sell"].includes(name)) saveConfig();
            syncInputs();
            render();
            highlight();
        });
        return d;
    }

    function resetQuotes() {
        clearTimeout(state.staleTimer);
        state.books.clear();
        state.watchResults.clear();
        clearHighlights();
    }
    function keySummary() {
        const where = state.keyStored ? "Saved in manager storage." : "In memory for this page only.";
        const status = !state.key
            ? "No active key."
            : state.halted
              ? state.halted
              : !state.access
                ? "Ready to test on the first scan. " + where
                : (state.access.market ? "Quotes enabled. " : "Missing market.itemmarket. ") +
                  (state.access.items ? "Catalog enabled. " : "Missing torn.items. Use item IDs. ") +
                  where;
        text(ui("#tmaa-key-status"), [status, state.keyNote].filter(Boolean).join(" "));
        wd?.refresh();
        text(ui("#tmaa-storage"), state.storageWarning);
    }
    async function handleFailure(e, path, key) {
        if (e.code === 8) state.clientBlock = e.message;
        if (key !== state.key && e.code !== 8) return;
        if (e.code === 2) {
            await forgetKey();
            state.keyNote = e.message;
        } else if ([1, 8, 10, 13, 14, 18].includes(e.code)) {
            state.halted = e.message;
            state.access = null;
            resetQuotes();
            clearCatalog();
        } else if (e.code === 16) {
            if (path === "/torn/items" && state.access) {
                state.access.items = false;
                clearCatalog();
            } else if (path.startsWith("/market/") && state.access) {
                state.access.market = false;
                resetQuotes();
            } else {
                state.access = null;
                resetQuotes();
                clearCatalog();
            }
        }
        if ([1, 2, 8, 10, 13, 14, 16, 18].includes(e.code) && ui("#tmaa-settings"))
            ui("#tmaa-settings").open = true;
        keySummary();
    }
    async function inspectKey(key, signal) {
        if (state.clientBlock) throw new Problem(state.clientBlock);
        notice("Checking API key permissions…");
        const { info } = await api("/key/info", {}, signal, key);
        const market = info?.selections?.market??[],
            torn = info?.selections?.torn??[];
        if (
            !Array.isArray(market) ||
            !Array.isArray(torn) ||
            !positiveInt(info?.user?.id) ||
            !label(info.access?.type)
        )
            throw new Problem("Cannot verify permissions: invalid key information. Try again later.");
        const shown=document.body?.dataset?.currentUserId;
        if(shown&&/^[1-9]\d*$/.test(shown)&&Number(shown)!==info.user.id)throw new Problem("Check the key owner for the current account.");
        const scope = await publicScope(info);
        inView(signal);
        return {
            market: market.includes("itemmarket"),
            items: torn.includes("items"),
            scope,
            checkedAt: Date.now()
        };
    }
    function useAccess(key, access) {
        const changed = key !== state.key;
        if (changed || !access.scope || access.scope !== state.access?.scope) {
            resetQuotes();
            if (
                (changed && !!state.key) ||
                !access.items ||
                (state.storedCatalog && state.storedCatalog.scope !== access.scope) ||
                (state.catalogAt && state.catalogOwner !== access.scope)
            )
                clearCatalog();
        }
        if (changed) state.keyStored = false;
        state.key = key;
        state.halted = "";
        state.keyNote = "";
        state.access = access;
        const c = state.storedCatalog;
        if (c && c.scope === access.scope && access.items && Date.now() - c.at < DAY) adoptCatalog(c);
        state.storedCatalog = null;
        keySummary();
    }
    async function ensureAccess(signal) {
        inView(signal);
        if (state.clientBlock || state.halted) throw new Problem(state.clientBlock || state.halted);
        if (!state.access) useAccess(state.key, await inspectKey(state.key, signal));
        inView(signal);
        return state.access;
    }
    function submitKey(save) {
        if (state.busy) {
            notice("Stop the current request first.", "WARN");
            return;
        }
        const input = wdField(ui("#tmaa-api-key")),
            key = input.value.trim() || state.key;
        if (!keyFormat(key)) {
            notice("Enter a 16-character API key using letters and digits.", "WARN");
            return;
        }
        // Clear the field at dispatch. A successful test can be followed by Save
        // without placing the verified key back in the page DOM.
        input.value = "";
        runTask(async (signal) => {
            const canReuse =
                save &&
                key === state.key &&
                !state.clientBlock &&
                !state.halted &&
                state.access &&
                Date.now() - state.access.checkedAt < 30000;
            const access = canReuse ? state.access : await inspectKey(key, signal);
            if (!access.market && !access.items) {
                if (key === state.key) useAccess(key, access);
                throw new Problem("Key has neither market.itemmarket nor torn.items permission.");
            }
            if (!save && key !== state.key && state.keyStored) {
                state.keyNote =
                    "Test passed: " +
                    (access.market ? "quotes enabled" : "no quotes") +
                    ", " +
                    (access.items ? "catalog enabled" : "no catalog") +
                    ". Re-enter and Save to replace your saved key.";
                notice(state.keyNote);
                return;
            }
            const existing = state.keyStored,
                changed = key !== state.key,
                epoch = state.epoch;
            useAccess(key, access);
            if (save && vault) {
                const stored = await saveSecret(key);
                if (epoch !== state.epoch) return;
                state.keyStored = stored;
                if (!stored) {
                    warnStore("Key save could not be verified. Check saved keys in your manager.");
                    if (existing && changed) void saveSecret("");
                }
            }
            inView(signal);
            notice(
                (save ? (state.keyStored ? "Key saved. " : "Key active for this page. ") : "Key verified. ") +
                    (access.market ? "Quotes available. " : "Quotes need market.itemmarket. ") +
                    (access.items ? "Catalog available." : "Use IDs. The catalog needs torn.items.")
            );
            if (save && access.items) await tryCatalog(signal);
            if (save && state.selected && access.market) await scanOne(state.selected, signal);
            if (save && state.selected && access.market) notice("Item checked. Review the snapshot time below.");
        });
    }
    async function forgetKey() {
        const hadVault = !!vault;
        state.epoch++;
        state.scanAbort?.abort();
        state.key = "";
        state.access = null;
        state.keyStored = false;
        state.halted = "";
        state.keyNote = "";
        const input = wdField(ui("#tmaa-api-key"));
        if (input) input.value = "";
        resetQuotes();
        clearCatalog();
        keySummary();
        render();
        notice("Key and cached quotes cleared.");
        if (hadVault && !(await saveSecret("")))
            warnStore("Could not verify key removal. Remove any stored key in your manager.");
    }
    async function tryCatalog(signal) {
        if (!state.access?.items) return;
        try {
            await catalog(signal);
        } catch (e) {
            if (
                e.name === "AbortError" ||
                state.halted ||
                state.clientBlock ||
                !state.key ||
                !(e instanceof Problem) ||
                (e.code !== null && ![16, 24].includes(e.code)) ||
                gate.memory.blockedUntil > Date.now() ||
                !active()
            )
                throw e;
            if (e.code === null && !/catalog/i.test(e.message)) throw e;
            state.keyNote = "Catalog unavailable. Select by ID. " + describeError(e);
            keySummary();
        }
    }

    function selectFromInput() {
        const value = ui("#tmaa-item").value.trim();
        if (state.busy) {
            notice("Stop the current task before selecting a new item.");
            return;
        }
        if (!value) {
            notice("Enter an item ID or exact name.");
            return;
        }
        const match = value.match(/^(\d+)(?:\s*[\u2014-].*)?$/);
        const findName = () =>
            Object.values(state.catalog).find((x) => x.name.toLowerCase() === value.toLowerCase())?.id;
        const invalid = "Enter a valid item ID or an exact catalog name.";
        if (!match && !hasCatalog()) {
            if (!state.key) {
                promptKey();
                return;
            }
            runTask(async (signal) => {
                const access = await ensureAccess(signal);
                await catalog(signal);
                inView(signal);
                if (ui("#tmaa-item").value.trim() !== value) return;
                const id = findName();
                if (!isItemId(id)) throw new Problem(invalid);
                selectItem(id);
                if (!access.market) {
                    notice("Item selected. Quotes need market.itemmarket.");
                    return;
                }
                await scanOne(id, signal);
                notice("Item checked. Review the snapshot time below.");
            });
            return;
        }
        const id = match ? Number(match[1]) : findName();
        if (!isItemId(id)) {
            notice(invalid, "WARN");
            return;
        }
        selectItem(id);
        if (state.key) runScan([id]);
        else notice("Manual calculator ready. Add a key for quotes.");
    }
    function selectItem(id) {
        state.editingItem = false;
        state.selected = id;
        syncInputs();
        render();
        highlight();
    }
    function saveTarget() {
        if (!state.selected) {
            notice("Select an item first.");
            return;
        }
        const p = prefsFor(state.selected);
        state.targets[state.selected] = { mode: p.mode, sell: p.sell, venue: p.venue };
        delete state.drafts[state.selected];
        saveConfig();
        notice("Resale strategy, venue and price saved for item " + state.selected + ".");
    }
    function clearTarget() {
        delete state.targets[state.selected];
        delete state.drafts[state.selected];
        saveConfig();
        syncInputs();
        render();
        highlight();
        notice("This item now uses your global settings.");
    }
    function addWatch() {
        if (!state.selected) {
            notice("Select an item first.");
            return;
        }
        if (state.watch.includes(state.selected)) {
            notice("Already on the watchlist.");
            return;
        }
        if (state.watch.length >= 100) {
            notice("Watchlist full. Remove an item before adding another.");
            return;
        }
        state.watch.push(state.selected);
        state.watch = state.watch.slice(0, 100);
        saveConfig();
        renderWatch();
        notice("Watchlist: " + state.watch.length + " item(s).");
    }
    function addVisible() {
        const root = $("#item-market-root");
        if (!root) {
            notice("Open a market category first.");
            return;
        }
        const ids = $$(ITEM_ROWS, root).filter(visible).map(rowItem).filter(isItemId);
        state.watch = [...new Set([...state.watch, ...ids])].slice(0, 100);
        saveConfig();
        renderWatch();
        notice("Watchlist contains " + state.watch.length + " items (maximum 100).");
    }
    async function runTask(task) {
        if (state.busy || !active()) {
            if (state.busy) notice("Task in progress. Stop it before starting another.");
            return;
        }
        const epoch = state.epoch;
        state.busy = true;
        const abort = (state.scanAbort = new AbortController());
        syncBusy();
        try {
            await task(abort.signal);
        } catch (e) {
            if (epoch === state.epoch && !state.disposed) {
                const stopped = e.name === "AbortError";
                notice(
                    stopped ? "Stopped. Completed results retained." : describeError(e),
                    stopped ? "INFO" : "ERROR"
                );
                log(
                    stopped ? "task-stopped" : "task-error",
                    { code: e instanceof Problem ? e.code : null },
                    stopped ? "INFO" : "ERROR"
                );
            }
        } finally {
            state.busy = false;
            state.scanAbort = null;
            if (!state.disposed) {
                syncBusy();
                if (active()) {
                    syncInputs();
                    render();
                    highlight();
                }
                if (state.pendingRoute && active()) {
                    state.pendingRoute = false;
                    schedule();
                }
            }
        }
    }
    function syncBusy() {
        if (!state.ui) return;
        ui("#tmaa-stop").disabled = !state.busy;
        for (const b of $$("[data-task],#tmaa-refresh,#tmaa-key-test,#tmaa-key-save", state.ui))
            b.disabled = state.busy;
    }
    async function scanOne(id, signal) {
        const before = state.books.get(id);
        try {
            const b = await book(id, signal);
            inView(signal);
            state.watchResults.delete(id);
            log("item-checked", { count: b.listings.length, partial: b.partial, cached: b === before });
            return b === before;
        } catch (e) {
            if (e.name === "AbortError") throw e;
            if (state.key && !state.halted && state.access?.market) {
                const reason = describeError(e);
                if (before) before.error = "Last check failed: " + reason;
                if (state.watch.includes(id)) state.watchResults.set(id, { error: reason });
            }
            throw e;
        }
    }
    function promptKey() {
        ui("#tmaa-settings").open = true;
        wdField(ui("#tmaa-api-key")).focus();
        notice("Enter a Public API key for this feature. The manual calculator works without one.");
    }
    function runScan(ids) {
        ids = [...new Set(ids)].filter(isItemId);
        if (!ids.length) {
            notice("Select an item or add items to the watchlist first.");
            return;
        }
        if (!state.key) {
            promptKey();
            return;
        }
        return runTask(async (signal) => {
            const access = await ensureAccess(signal);
            if (!access.market)
                throw new Problem("Quotes need market.itemmarket. Test a suitable key in Settings.");
            await tryCatalog(signal);
            let checked = 0,
                failed = 0,
                cached = 0;
            for (const id of ids) {
                inView(signal);
                notice(
                    "Checking item " +
                        id +
                        " (" +
                        (checked + failed + 1) +
                        "/" +
                        ids.length +
                        "). Requests are paced."
                );
                try {
                    if (await scanOne(id, signal)) cached++;
                    checked++;
                } catch (e) {
                    if (e.name === "AbortError" || e.code !== 6 || ids.length === 1) throw e;
                    failed++;
                }
                if (
                    checked + failed < ids.length &&
                    (id === state.selected ||
                        !state.books.get(id) ||
                        Date.now() - state.books.get(id).retrievedAt < 1000)
                ) {
                    if (id === state.selected) {
                        syncInputs();
                        render();
                    } else renderWatch();
                    highlight();
                    scheduleExpiry();
                }
            }
            notice(
                "Checked " +
                    checked +
                    " item(s): " +
                    (checked - cached) +
                    " fetched, " +
                    cached +
                    " reused" +
                    (failed ? ", " + failed + " invalid ID(s)" : "") +
                    ". Review snapshot age before buying."
            );
        });
    }

    function table(headers, rows) {
        const wrap = element("div", undefined, "tmaa-table-wrap"),
            t = element("table"),
            head = element("thead"),
            tr = element("tr"),
            body = element("tbody");
        headers.forEach((h) => tr.appendChild(element("th", h)));
        head.appendChild(tr);
        rows.forEach((values) => {
            const row = element("tr");
            values.forEach((value, column) => {
                const td = element("td");
                td.dataset.label = headers[column];
                value instanceof Node ? td.appendChild(value) : (td.textContent = String(value));
                row.appendChild(td);
            });
            body.appendChild(row);
        });
        t.append(head, body);
        wrap.appendChild(t);
        return wrap;
    }
    function render() {
        if (!state.ui?.isConnected || !active()) return;
        const id = state.selected,
            b = state.books.get(id),
            p = prefsFor(id),
            a = analyze(b, p, state.catalog[id]);
        const summary = ui("#tmaa-summary"),
            quotes = ui("#tmaa-quotes");
        summary.replaceChildren();
        quotes.replaceChildren();
        if (p.mode === "manual" && p.sell > 0) {
            const u = netUnit(p.sell, p),
                gross = p.sell * p.qty;
            if (u && Number.isSafeInteger(gross))
                summary.appendChild(
                    element(
                        "p",
                        "Manual calculator (" +
                            num(p.qty) +
                            " units): gross " +
                            money(gross) +
                            " · sales fees " +
                            money(u.tax * p.qty) +
                            " · reserve " +
                            money(u.reserve * p.qty) +
                            " · net proceeds " +
                            money(u.net * p.qty) +
                            ". Break-even buy/unit: " +
                            money(u.net) +
                            ". Maximum buy for your profit targets: " +
                            money(maxBuy(p.sell, p)) +
                            ". Purchase costs are not included in these proceeds.",
                        "tmaa-note"
                    )
                );
        }
        if (id) {
            if (!b && state.watchResults.get(id)?.error) a.reason = state.watchResults.get(id).error;
            const bar = element("div", undefined, "tmaa-bar");
            bar.appendChild(link("Open item market ↗", marketLink(id)));
            summary.appendChild(bar);
            summary.appendChild(element("p", a.reason, "tmaa-note"));
            if (b)
                summary.appendChild(
                    element(
                        "p",
                        "Torn snapshot: " +
                            timeStamp(b.sourceAt) +
                            " · " +
                            age(b) +
                            " · " +
                            b.listings.length +
                            " returned rows · " +
                            (b.partial ? "PARTIAL: " + b.warning : "All pages loaded") +
                            " · Market value: " +
                            money(b.item.average) +
                            ". Global cache: 1 hour. " +
                            (Date.now() < b.refreshAt
                                ? "Snapshot may change after " + timeStamp(b.refreshAt) + "."
                                : "Check for a newer snapshot.") +
                            (b.delay ? " Reported minimum cache delay: " + num(b.delay / 1000) + "s." : ""),
                        "tmaa-muted"
                    )
                );
            if (a.sell) {
                const unit = netUnit(a.sell, p);
                summary.appendChild(
                    element(
                        "p",
                        "Resale/unit: " +
                            money(a.sell) +
                            " · Net after fee/reserve: " +
                            money(unit.net) +
                            " · Maximum buy at your profit targets: " +
                            money(maxBuy(a.sell, p))
                    )
                );
            }
            if (a.plan) {
                const x = a.plan;
                summary.appendChild(
                    element(
                        "p",
                        "Plan: " +
                            num(x.quantity) +
                            " units · Cost " +
                            money(x.cost) +
                            " · Estimated net profit " +
                            money(x.profit) +
                            " · ROI " +
                            x.roi.toFixed(2) +
                            "%",
                        "tmaa-good"
                    )
                );
                summary.appendChild(
                    element(
                        "p",
                        "Resale gross " +
                            money(x.gross) +
                            " − sales fees " +
                            money(x.tax) +
                            " − reserve " +
                            money(x.reserve) +
                            ". Budget and quantity are shared across all rows in this plan.",
                        "tmaa-muted"
                    )
                );
            } else if (a.sell)
                summary.appendChild(element("p", "No qualifying purchases fit your current settings."));
            if (b && !isStale(b, p) && !isEquipment(b)) {
                const unit = a.sell ? netUnit(a.sell, p) : null;
                const chosenByPrice = new Map((a.plan?.rows || []).map((r) => [r.price, r]));
                quotes.appendChild(
                    table(
                        ["Buy / unit", "Available", "Plan qty", "Est. profit / unit", "Est. ROI"],
                        b.tiers.map((r) => {
                            const chosen = chosenByPrice.get(r.price),
                                profit = unit ? unit.net - r.price : null;
                            return [
                                money(r.price),
                                num(r.amount),
                                chosen ? num(chosen.take) : "N/A",
                                profit === null ? "N/A" : money(profit),
                                profit === null ? "N/A" : ((profit / r.price) * 100).toFixed(2) + "%"
                            ];
                        })
                    )
                );
            }
        }
        renderWatch();
        scheduleExpiry();
    }
    function renderWatch() {
        const host = ui("#tmaa-watch-results");
        if (!ui("#tmaa-watch-details")?.open) return;
        if (!host) return;
        const scroll = host.firstElementChild;
        const rows = state.watch
            .map((id) => {
                const p = prefsFor(id),
                    b = state.books.get(id),
                    a = analyze(b, p, state.catalog[id]),
                    x = a.plan;
                const name = state.catalog[id]?.name || b?.item.name || "Item " + id;
                const actions = element("div", undefined, "tmaa-bar");
                actions.append(
                    button("View", () => selectItem(id)),
                    button("Remove", () => {
                        state.watch = state.watch.filter((n) => n !== id);
                        state.watchResults.delete(id);
                        saveConfig();
                        renderWatch();
                    })
                );
                return {
                    id,
                    profit: x?.profit || 0,
                    cells: [
                        name + " [" + id + "]",
                        x ? money(x.profit) : "N/A",
                        x ? x.roi.toFixed(2) + "%" : "N/A",
                        x ? num(x.quantity) : "N/A",
                        (b ? (b.partial ? "Partial · " : "") + timeStamp(b.sourceAt) + " · " : "") +
                            (state.watchResults.get(id)?.error || (x ? "Estimate" : a.reason)),
                        actions
                    ]
                };
            })
            .sort((a, b) => b.profit - a.profit);
        host.replaceChildren(
            rows.length
                ? table(
                      ["Item", "Est. profit", "ROI", "Qty", "Quote / result", "Actions"],
                      rows.map((r) => r.cells)
                  )
                : element("p", "Your watchlist is empty. Add the selected item or visible category items.")
        );
        if (scroll && host.firstElementChild) {
            host.firstElementChild.scrollTop = scroll.scrollTop;
            host.firstElementChild.scrollLeft = scroll.scrollLeft;
        }
    }
    function scheduleExpiry() {
        clearTimeout(state.staleTimer);
        if (!active()) return;
        const times = [...state.books.entries()]
            .map(([id, b]) => b.sourceAt + prefsFor(id).staleSeconds * 1000 - Date.now() + 10)
            .filter((t) => t > 0);
        if (times.length)
            state.staleTimer = setTimeout(
                () => {
                    render();
                    highlight();
                },
                Math.min(...times)
            );
    }
    function exportCSV() {
        if (!active() || !state.watch.length) {
            notice("Open an active watchlist before exporting.");
            return;
        }
        const rows = [
            [
                "Item ID",
                "Item",
                "Strategy",
                "Venue",
                "Quote time UTC",
                "Partial depth",
                "Quantity",
                "Cost",
                "Resale unit",
                "Sales fees",
                "Reserve",
                "Estimated profit",
                "ROI percent",
                "Status"
            ]
        ];
        for (const id of state.watch) {
            const p = prefsFor(id),
                b = state.books.get(id),
                a = analyze(b, p, state.catalog[id]),
                x = a.plan;
            rows.push([
                id,
                state.catalog[id]?.name || b?.item.name || "",
                p.mode,
                p.mode === "npc" ? "npc" : p.venue,
                b ? new Date(b.sourceAt).toISOString() : "",
                b?.partial || false,
                x?.quantity ?? "",
                x?.cost ?? "",
                x?.sell ?? "",
                x?.tax ?? "",
                x?.reserve ?? "",
                x?.profit ?? "",
                x ? x.roi.toFixed(2) : "",
                (b?.partial ? b.warning + ". " : "") + (state.watchResults.get(id)?.error || a.reason)
            ]);
        }
        const csv = rows
            .map((row) =>
                row
                    .map(
                        (x) =>
                            '"' +
                            String(x)
                                .replace(/[\u0000-\u001f]/g, " ")
                                .replace(/^[\s\u200b\ufeff]*[=+@\-＝＋＠－]/u, "'$&")
                                .replace(/"/g, '""') +
                            '"'
                    )
                    .join(",")
            )
            .join("\r\n");
        const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
        const a = element("a");
        a.href = url;
        a.download = "TMAA-watchlist-" + new Date().toISOString().slice(0, 10) + ".csv";
        document.body.appendChild(a);
        a.click();
        a.remove();
        // Release a download URL after the browser has had time to consume it.
        setTimeout(() => URL.revokeObjectURL(url), 30000);
        notice("Watchlist CSV exported without your API key.");
    }
    function observeMarket(root) {
        if (state.marketRoot === root) return;
        state.marketObserver.disconnect();
        clearHighlights();
        state.marketRoot = root;
        if (root)
            state.marketObserver.observe(root, {
                childList: true,
                subtree: true,
                characterData: true,
                attributes: true,
                attributeFilter: ["hidden", "aria-hidden", "data-item-id", "data-itemid", "src", "class", "style"]
            });
    }
    function stopPage() {
        state.scanAbort?.abort();
        state.pendingRoute = false;
        clearTimeout(state.staleTimer);
        clearHighlights();
        observeMarket(null);
        MyDebug.stopInspection();
        if (ui("#tmaa-api-key")) wdField(ui("#tmaa-api-key")).value = "";
    }
    function schedule() {
        if (!state.disposed && !state.frame) state.frame = requestAnimationFrame(reconcile);
    }
    function routeChanged() {
        if (state.lastRoute !== location.href) {
            state.scanAbort?.abort();
            clearHighlights();
        }
        schedule();
    }
    function onBlur() {
        state.scanAbort?.abort();
        clearTimeout(state.staleTimer);
        clearHighlights();
        observeMarket(null);
    }
    function onVisibility() {
        if (document.hidden) onBlur();
        else resume();
    }
    function onHide(event) {
        stopPage();
        if (state.frame) cancelAnimationFrame(state.frame);
        state.frame = 0;
        if (event.persisted) return;
        state.disposed = true;
        try {
            Promise.resolve(releaseKeyMonitor?.()).catch(() => {});
        } catch (_) {}
        state.observer.disconnect();
        wdRemove();
        MyDebug.destroy();
        clearTimeout(state.catalogTimer);
        releaseLease();
        state.ui?.remove();
        $("#tmaa-style")?.remove();
        $("#tmaa-support-style")?.remove();
        document.documentElement.removeAttribute("data-tmaa-active");
        for (const [node, type, cb] of listeners) node.removeEventListener(type, cb);
    }
    const listeners = [
        [window, "hashchange", routeChanged],
        [window, "popstate", routeChanged],
        [document, "visibilitychange", onVisibility],
        [window, "focus", resume],
        [window, "blur", onBlur],
        [window, "pagehide", onHide],
        [window, "pageshow", resume]
    ];

    function reconcile() {
        state.frame = 0;
        if (!document.body || state.disposed) return;
        const changed = state.lastRoute !== location.href;
        if (changed) {
            state.lastRoute = location.href;
            state.scanAbort?.abort();
            state.pendingRoute = false;
        }
        if (!isMarket()) {

            if (state.seenRoute) {
                wdRemove();stopPage();
                state.ui.hidden = true;
                state.seenRoute = false;
                state.lastId = 0;
                log("market-left");
            }
            return;
        }
        if (!active()) {
            onBlur();
            return;
        }
        injectStyle();
        const root = $("#item-market-root");
        const remount = !state.ui?.isConnected;
        const returning = !state.seenRoute || root !== state.marketRoot || !!state.resume;
        state.resume = false;
        state.seenRoute = true;
        if (!state.ui) state.ui = buildUI();
        state.ui.hidden = false;
        if(wd?.mounted){} else if(root?.parentNode){
            if (remount || root.parentNode !== state.ui.parentNode || state.marketRoot !== root)
                root.parentNode.insertBefore(state.ui, root);
        } else if (remount) ($("#mainContainer") || $(".content-wrapper") || document.body).prepend(state.ui);
        observeMarket(root);
        if (remount) {
            populateCatalog();
            syncBusy();
            log("dashboard-mounted");
        }
        if(!wd){
            wdJoin(()=>{
                const d=state.ui;
                if(!isMarket()||!d?.isConnected)return null;
                const settings=ui('#tmaa-settings'), prior=settings.open;
                return deckPanel(d,shown=>{settings.open=shown||prior;});
            },()=>!state.key?'missing':state.halted?'paused':!state.access?'configured':state.access.items&&state.access.market?'ready':'partial');
        }
        wdLocal(ui('#tmaa-support-host'));
        text(ui("#tmaa-status"), state.status);
        const id = routeItem(),
            newItem = (changed || returning) && id !== state.lastId;
        if (newItem) {
            state.lastId = id;
            if (id) {
                state.selected = id;
                state.editingItem = false;
            }
        }
        if (remount || returning || changed) {
            syncInputs();
            render();
        }
        if (id && (newItem || state.pendingRoute) && state.key && !state.halted && !state.clientBlock) {
            if (state.busy) state.pendingRoute = true;
            else {
                state.pendingRoute = false;
                if (!state.access || state.access.market) runScan([id]);
            }
        }
        highlight();
    }
    function resume() {
        state.resume = true;
        schedule();
    }
    async function start() {
        await loadSettings();
        monitorVault();
        state.marketObserver = new MutationObserver(schedule);
        // The outer observer needs only structural changes for mounting and SPA
        // route detection. Prices and attributes are observed only inside the market.
        state.observer = new MutationObserver((records) => {
            if (state.lastRoute !== location.href) {
                routeChanged();
                return;
            }
            if (!isMarket() || !active()) return;
            if (!state.ui?.isConnected || (state.marketRoot && !state.marketRoot.isConnected)) {
                schedule();
                return;
            }
            if (state.marketRoot) return;
            for (const r of records) {
                if (state.ui.contains(r.target)) continue;
                for (const n of r.addedNodes)
                    if (n.nodeType === 1 && (n.id === "item-market-root" || n.querySelector("#item-market-root"))) {
                        schedule();
                        return;
                    }
            }
        });
        state.observer.observe(document.documentElement, { childList: true, subtree: true });
        for (const [node, type, cb] of listeners) node.addEventListener(type, cb);
        reconcile();
        log("initialized", { native: state.nativeReady });
    }
/**
 * File: userscript-debugger-module.js
 * Version: 1.0.5
 * Module ID: userscript-debugger-module
 * 2026-12-12: preserve named counters, filter private fields before clipping,
 * stop on focus loss or detach, batch watch paints and isolate debugger UI.
 * In-memory only. No network, storage, interception or independent matches.
 * Send reviewed event names, numeric counts/statuses and route templates only.
 * Never supply page text, raw responses, secrets, proxies or personal data.
 * Filters cannot identify arbitrary prose or private application identifiers.
 * Structural selectors are best effort. Review reports before sharing.
 * Limits below count UTF-16 units. Copy includes all retained entries.
 * Sample up to 8 changes per delivery, retain 40. Re-pick after replacement.
 * Host owns settings, donations and teardown. If GM_info.script.name is
 * unavailable use the literal host name. Bind once per mounted settings row.
 * Keep the toggle and Copy Logs to Clipboard beside the support controls.
 * Frozen API. log(message, level="INFO"), info/warn/error(message), clear(),
 * stopInspection() and destroy() return undefined. toggleView() returns
 * visibility. inspect(), inspectElement(node) and watchElement(node=selection)
 * return success booleans. getInspectionReport() returns plain text.
 * copy(button=null) and copyInspection(button=null) resolve to booleans.
 * Only use inspection on the page the user opened and is actively viewing.
 * Blur ends selection. Stop watch retains only selection lifecycle tracking.
 * Clipboard fallback briefly creates a read-only textarea in the page.
 * Reserved count labels are literal only as keys. Other ambiguous credential-
 * shaped names get distinct masked labels. No raw headers or stack traces.
 * Advanced Modular Userscript Debugger with optional DOM Inspector
 * Author: ShavedW00kie (Torn: ThaWookie [2954173] )
 * Namespace: https://github.com/ShavedW00kie/
 * Target: Embedded inside a Torn.com userscript IIFE (desktop and TornPDA).
 * License: BSD-3-Clause
 *
 * Copyright (c) 2026 ShavedW00kie
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 * 1. Redistributions of source code must retain the above copyright notice,
 *    this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holder nor the names of its contributors
 *    may be used to endorse or promote products derived from this software
 *    without specific prior written permission.
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
 * POSSIBILITY OF SUCH DAMAGE.
 *
 * Integration inside the host userscript's IIFE, AFTER this function definition:
 *   const MyDebug = initializeModularDebugger(GM_info.script.name);
 *   MyDebug.log("Ready");
 *   bugButton.addEventListener("click", () => MyDebug.toggleView());
 *   copyButton.addEventListener("click", function () { void MyDebug.copy(this); });
 *   // Optional: MyDebug.inspect(), MyDebug.inspectElement(element),
 *   // MyDebug.watchElement(element), MyDebug.stopInspection(), MyDebug.destroy().
 *
 * This file is a source module, not an independently installable userscript.
 * The host userscript supplies its own ==UserScript== metadata and IIFE.
 */
function initializeModularDebugger(scriptNamespace) {
    "use strict";
    if (scriptNamespace === undefined) scriptNamespace = "App";


    const randomId = (() => {
        try {
            if (typeof crypto !== "undefined" && crypto.randomUUID) {
                return crypto.randomUUID().replace(/-/g, "");
            }
        } catch (_) { /* WebView fallback. */ }
        return Math.random().toString(36).slice(2) + Date.now().toString(36);
    })();
    const id = `tw-debug-${randomId}`;
    const LIMITS = Object.freeze({
        buffer: (10 * 1024 * 1024) - (900 * 1024),
        entry: 64 * 1024,
        renderEntries: 180,
        renderChars: 128 * 1024,
        report: 15000,
        html: 6000,
        parents: 6,
        children: 12,
        nodes: 65,
        mutations: 40
    });
    const state = {
        logs: [], head: 0, length: 0, destroyed: false, 
        controls: new Map(), frames: new Set(), statuses: new Map(), resizeObserver: null,
        root: null, logArea: null, inspector: null, inspectorText: null,
        style: null, statusBar: null, highlight: null,
        panelMode: "logs", selected: null, picking: false,
        watching: false, changeLog: [],
        observer: null, parentObserver: null, uiObserver: null,
        observedBody: null, renderPending: false,
        pendingMutations: 0, mutationLogPending: false,
        viewportListeners: false, highlightPending: false
    };
    const SENSITIVE = /(?:key$|headers?|payload|postdata|requestbody|response(?!Status|Time|Code|Count)|body$|private|^form|formData|value$|^text$|pageText|innerText|textContent|html|stack|url|href|query|^data$|api[_-]?key|apikey|token|auth|authorization|cookie|secret|passwd|password|csrf|session|bearer|credential|client[_-]?secret|refresh[_-]?token|access[_-]?token)/i;
    const SAFE_ATTRIBUTES = new Set([
        "id", "class", "role", "type", "aria-expanded",
        "aria-hidden", "data-testid", "data-test", "data-role", "data-state"
    ]);

    /* ---------- Redacted, bounded logging ---------- */
    const counters = new Set(["outsideContainer", "comparisonErrors"]);
    const namespace = typeof scriptNamespace === "string" ? redact(scriptNamespace) : "App";
    function redact(value) {
        const text = String(value);
        // Drop whole credential-bearing lines, including multi-cookie tails.
        // Match each assignment name once even on long repeated input.
        const clean = /[:=]|\b(?:bearer|basic|apikey)\s/i.test(text) ?
            text.split(/\r?\n/).map(line => {
                if (/\b(?:bearer|basic|apikey)\s/i.test(line)) return "[REDACTED]";
                const assignment = /(?:^|[^\w-])([\w-]+)["']?\s*[:=]/g;
                let match;
                while ((match = assignment.exec(line))) {
                    if (SENSITIVE.test(match[1])) return "[REDACTED]";
                    assignment.lastIndex--; // Reuse the delimiter for chained assignments.
                }
                return line;
            }).join("\n") : text;
        return clean
            .replace(/(?:[a-z][\w+.-]{0,20}:\/\/|\/\/|(?:^|\s)\/[^\s?]*[?#]|\?\w+=|\b(?:data|javascript|mailto):)[^\s]*/gi, "[URL OMITTED]")
            .replace(/(^|[^A-Za-z0-9])[A-Za-z0-9]{16}(?![A-Za-z0-9])/g, "$1[POSSIBLE KEY REDACTED]");
    }
    function fieldName(result, key) {
        const base = counters.has(key) ? key : trim(redact(key), 160);
        let name = base;
        for (let i = 2; Object.prototype.hasOwnProperty.call(result, name); i++) name = base + "#" + i;
        return name;
    }

    // Does not call getters or toJSON. Proxies can still execute traps; never
    // deliberately pass hostile proxies to an in-process diagnostic function.
    function safeSerialize(value) {
        let remaining = 240;
        const path = new WeakSet();
        function visit(item, depth) {
            if (--remaining < 0) return "[Traversal limit]";
            if (typeof item === "string") return trim(redact(item), 8192);
            if (typeof item === "number" && /^\d{16}$/.test(String(item))) return "[POSSIBLE KEY REDACTED]";
            if (item === null || typeof item === "boolean" || typeof item === "number") return item;
            if (typeof item === "undefined") return "[undefined]";
            if (typeof item === "bigint" || typeof item === "symbol") return redact(item);
            if (typeof item === "function") return "[Function]";
            if (path.has(item)) return "[Circular]";
            if (depth >= 5) return "[Depth limit]";
            path.add(item);
            try {
                const result = Object.create(null);
                let count = 0;
                // Lazy stack formatting can invoke custom message/name getters.
                if (item instanceof Error) {
                    for (const key of ["name", "message"]) {
                        const d = Object.getOwnPropertyDescriptor(item, key);
                        result[key] = d && "value" in d ? visit(d.value, depth + 1) : "[Unavailable/accessor]";
                    }
                    result.stack = "[REDACTED]";
                }
                if (typeof Node === "function" && item instanceof Node) return "[DOM omitted]";
                // for-in permits early exit without allocating Object.keys for
                // every property. Reflection itself is not a hard time limit.
                for (const key in item) {
                    if (!Object.prototype.hasOwnProperty.call(item, key)) continue;
                    if (++count > 40 || remaining <= 0) { result["[Truncated]"] = true; break; }
                    const descriptor = Object.getOwnPropertyDescriptor(item, key);
                    if (item instanceof Error && ["name", "message", "stack"].includes(key)) continue;
                    result[fieldName(result, key)] = SENSITIVE.test(key) ? "[REDACTED]"
                        : descriptor && "value" in descriptor ? visit(descriptor.value, depth + 1) : "[Accessor omitted]";
                }
                return result;
            } catch (_) { return "[Unserializable]"; }
            finally { path.delete(item); }
        }
        try {
            if (typeof value === "string") return trim(redact(value), LIMITS.entry);
            return JSON.stringify(visit(value, 0));
        } catch (_) { return "[Unserializable]"; }
    }
    function scheduleFrame(callback) {
        if (state.destroyed) return;
        if (typeof requestAnimationFrame !== "function") { callback(); return; }
        const handle = requestAnimationFrame(() => {
            state.frames.delete(handle);
            if (!state.destroyed) callback();
        });
        state.frames.add(handle);
    }
    function trim(text, max) {
        text = String(text);
        return text.length > max ? `${text.slice(0, Math.max(0, max - 17))}[TRUNCATED]` : text;
    }
    function log(message, level = "INFO") {
        if (state.destroyed) return;
        const label = typeof level === "string" && /^(INFO|WARN|ERROR|DEBUG)$/i.test(level) ? level.toUpperCase() : "INFO";
        const timestamp = new Date().toISOString();
        const entry = trim(`[${timestamp}] [${label}] ${safeSerialize(message)}`, LIMITS.entry);
        const size = entry.length + 1;
        while (state.head < state.logs.length && state.length + size > LIMITS.buffer) {
            state.length -= state.logs[state.head].length + 1;
            state.logs[state.head++] = null; // Release pruned strings immediately.
        }
        if (state.head > 2048) { state.logs = state.logs.slice(state.head); state.head = 0; }
        state.logs.push(entry);
        state.length += size;
        queueRender();
    }
    const info = message => log(message, "INFO");
    const warn = message => log(message, "WARN");
    const error = message => log(message, "ERROR");
    function clear() {
        state.logs.length = 0;
        state.head = 0;
        state.length = 0;
        renderLogs();
    }
    function queueRender() {
        if (!state.logArea || !state.root || state.root.hidden || state.panelMode !== "logs") return;
        if (state.renderPending) return;
        state.renderPending = true;
        scheduleFrame(() => { state.renderPending = false; renderLogs(); });
    }
    function renderLogs() {
        if (state.destroyed || !state.root || state.root.hidden || !state.logArea || !state.logArea.isConnected || state.panelMode !== "logs") return;
        const subset = [];
        let chars = 0;
        for (let i = state.logs.length - 1; i >= state.head && subset.length < LIMITS.renderEntries; i--) {
            if (chars + state.logs[i].length + 1 > LIMITS.renderChars) break;
            subset.unshift(state.logs[i]); chars += state.logs[i].length + 1;
        }
        const skipped = state.logs.length - state.head - subset.length;
        state.logArea.textContent = (skipped ? `[${skipped} earlier entries retained for copying]\n` : "") + subset.join("\n");
        state.logArea.scrollTop = state.logArea.scrollHeight;
    }

    /* ---------- Clipboard (Tampermonkey, TornPDA, browser) ---------- */
    function copyFallback(text) {
        if (!document.body) return false;
        const input = document.createElement("textarea");
        const previousFocus = document.activeElement;
        const selection = typeof window.getSelection === "function" ? window.getSelection() : null;
        const ranges = [];
        if (selection) for (let i = 0; i < selection.rangeCount; i++) ranges.push(selection.getRangeAt(i).cloneRange());
        let caret = null;
        try { if (previousFocus && typeof previousFocus.selectionStart === "number") caret = [previousFocus.selectionStart, previousFocus.selectionEnd, previousFocus.selectionDirection]; } catch (_) {}
        markUI(input);
        input.value = text;
        input.readOnly = true;
        input.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;z-index:-1";
        try {
            document.body.appendChild(input);
            input.focus();
            input.select();
            input.setSelectionRange(0, text.length);
            return Boolean(document.execCommand("copy"));
        } catch (_) { return false; }
        finally {
            input.remove();
            try { if (previousFocus && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
                if (caret) previousFocus.setSelectionRange(...caret);
                else if (selection) { selection.removeAllRanges(); ranges.forEach(range => selection.addRange(range)); } } catch (_) { /* Non-focusable element. */ }
        }
    }
    async function writeClipboard(text) {
        try {
            if (typeof GM_setClipboard === "function") {
                if (await Promise.resolve(GM_setClipboard(text, "text")) !== false) return true;
            }
        } catch (_) { /* Try modern manager. */ }
        try {
            if (typeof GM !== "undefined" && typeof GM.setClipboard === "function") {
                if (await GM.setClipboard(text, "text") !== false) return true;
            }
        } catch (_) { /* Try browser APIs. */ }
        try {
            if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch (_) { /* Restricted WebView. */ }
        return copyFallback(text);
    }
    function showCopyResult(button, result) {
        if (state.destroyed || !button || !button.isConnected) return;
        let saved = state.statuses.get(button);
        if (saved) clearTimeout(saved.timer);
        else saved = { nodes: Array.from(button.childNodes), timer: null };
        button.textContent = result;
        // This timer is only UI feedback, never element discovery or polling.
        saved.timer = setTimeout(() => {
            button.replaceChildren(...saved.nodes);
            state.statuses.delete(button);
        }, 1300);
        state.statuses.set(button, saved);
    }
    async function copy(button = null) {
        if (!active()) return false;
        const text = state.logs.slice(state.head).join("\n");
        if (!text) { showCopyResult(button, "Empty"); return false; }
        const success = await writeClipboard(text);
        showCopyResult(button, success ? "Copied!" : "Failed");
        if (!success) warn("Clipboard unavailable. Open debugger to select and copy manually.");
        return success;
    }

    /* ---------- Safe DOM descriptions ---------- */
    function isElement(node) { return Boolean(node && node.nodeType === 1 && node.tagName); }
    function tag(node) { return isElement(node) ? redact(node.tagName.toLowerCase()) : "(none)"; }
    function safeToken(name) {
        return /^[\w-]+$/.test(name) && !SENSITIVE.test(name) && redact(name) === name;
    }
    function firstChildren(element) {
        const list = [];
        for (let child = element.firstElementChild; child && list.length < LIMITS.children; child = child.nextElementSibling) {
            if (!isOurUI(child)) list.push(child);
        }
        return list;
    }
    function describe(node) {
        if (!isElement(node) || isOurUI(node)) return "(none)";
        let text = tag(node);
        const nodeId = node.getAttribute("id");
        if (nodeId && safeToken(nodeId)) text += `#${trim(redact(nodeId), 50)}`;
        const classes = Array.from(node.classList || []).filter(name => safeToken(name)).slice(0, 3);
        if (classes.length) text += "." + classes.map(name => trim(redact(name), 48)).join(".");
        return trim(text, 180);
    }
    function selectorSegment(node) {
        if (!isElement(node)) return "";
        const nodeId = node.getAttribute("id");
        if (nodeId && /^[A-Za-z_][\w-]{0,60}$/.test(nodeId) && safeToken(nodeId)) {
            return `#${nodeId}`;
        }
        let part = tag(node);
        const classNames = Array.from(node.classList || [])
            .filter(name => /^[A-Za-z_][\w-]{0,45}$/.test(name) && safeToken(name))
            .slice(0, 2);
        part += classNames.map(name => `.${name}`).join("");
        if (node.parentElement) {
            const same = Array.from(node.parentElement.children).filter(sibling => sibling.tagName === node.tagName);
            if (same.length > 1) part += `:nth-of-type(${same.indexOf(node) + 1})`;
        }
        return part;
    }
    function makeSelector(element) {
        const segments = [];
        let current = element;
        for (let step = 0; step < LIMITS.parents && isElement(current); step++) {
            const segment = selectorSegment(current);
            segments.unshift(segment);
            if (segment.startsWith("#")) break;
            current = current.parentElement;
        }
        const selector = segments.join(" > ");
        if (selector.length > 500) return "(selector exceeds safe length)";
        if (redact(selector) !== selector) return "(selector omitted: possible credential)";
        return selector;
    }
    function safeAttributeText(element) {
        const result = [];
        if (!isElement(element)) return "";
        for (const attr of Array.from(element.attributes || [])) {
            if (!SAFE_ATTRIBUTES.has(attr.name) || SENSITIVE.test(attr.name)) continue;
            if (!attr.value.split(/\s+/).every(safeToken)) continue;
            if (attr.name !== "class" && /\s/.test(attr.value)) continue;
            result.push(`${attr.name}="${escapeHTML(trim(redact(attr.value), 90))}"`);
            if (result.length >= 8) break;
        }
        return result.length ? ` ${result.join(" ")}` : "";
    }
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        })[character]);
    }
    function structuralHTML(element) {
        let budget = LIMITS.nodes;
        const skip = /^(script|style|noscript|template|iframe|object|embed)$/i;
        function recurse(node, depth) {
            if (!isElement(node) || budget-- <= 0) return "";
            const name = tag(node);
            const open = `<${name}${safeAttributeText(node)}>`;
            if (skip.test(name)) return `${open}[contents omitted]</${name}>`;
            if (depth >= 2) return `${open}[descendants omitted]</${name}>`;
            const kids = firstChildren(node);
            const nested = kids.map(child => recurse(child, depth + 1)).join("\n");
            const note = node.children.length > LIMITS.children ? "\n[additional children omitted]" : "";
            return `${open}${nested ? `\n${nested}${note}\n` : "[text omitted]"}</${name}>`;
        }
        return trim(recurse(element, 0), LIMITS.html);
    }
    function reactRootHint(element) {
        let node = element;
        for (let i = 0; i < LIMITS.parents && isElement(node); i++, node = node.parentElement) {
            const candidateId = node.getAttribute("id") || "";
            if (/^(?:react-root|root|__next)$/i.test(candidateId) || node.hasAttribute("data-reactroot")) {
                return `${describe(node)} (heuristic only)`;
            }
        }
        return "Not detected (does not rule out React)";
    }
    function getInspectionReport() {
        const element = state.selected;
        if (!active() || !isElement(element) || !element.isConnected) return "No element selected.";
        const ancestors = [];
        let ancestor = element.parentElement;
        for (let i = 0; i < LIMITS.parents && isElement(ancestor); i++, ancestor = ancestor.parentElement) {
            ancestors.push(`  ${i + 1}. ${describe(ancestor)}`);
        }
        const children = firstChildren(element)
            .map((child, index) => `  ${index + 1}. ${describe(child)}`);
        const page = typeof location !== "undefined" && location.hostname === "www.torn.com"
            ? "www.torn.com" : "(origin omitted)";
        return trim([
            `DOM INSPECTION | ${redact(namespace)}`,
            `Time: ${new Date().toISOString()}`,
            `Page (path and query omitted): ${redact(page)}`,
            `Selected: ${describe(element)}`,
            `Connected: ${element.isConnected}`,
            `Selector (best effort): ${makeSelector(element)}`,
            `React container hint: ${reactRootHint(element)}`,
            `Parent chain:\n${ancestors.join("\n") || "  (none)"}`,
            `Immediate children (${element.children.length}):\n${children.join("\n") || "  (none)"}`,
            `Sibling context: previous=${describe(element.previousElementSibling)}, next=${describe(element.nextElementSibling)}`,
            `Structural preview (text nodes, form values, URLs and scripts omitted; review attributes before sharing):\n${structuralHTML(element)}`,
            `Recent observed mutations (${state.changeLog.length}):\n${state.changeLog.join("\n") || "  (none)"}`
        ].join("\n\n"), LIMITS.report);
    }

    /* ---------- On-demand DOM selection and mutation watch ---------- */
    function active() {
        return !state.destroyed && typeof document !== "undefined" && !document.hidden &&
            (typeof document.hasFocus !== "function" || document.hasFocus());
    }
    function markUI(node) { node.setAttribute("data-tw-debug-ui", ""); }
    function isOurUI(node) {
        return Boolean(isElement(node) && ((node.closest && node.closest("[data-tw-debug-ui]")) ||
            (state.root && state.root.contains(node)) || node === state.highlight));
    }
    function leavePage() {
        if (state.selected || state.picking || state.panelMode === "inspect") stopInspection();
    }
    function onVisibility() { if (!active()) leavePage(); }
    function ensureHighlight() {
        if (state.destroyed || !state.selected || !state.root || state.root.hidden || state.panelMode !== "inspect") return null;
        if (state.highlight && state.highlight.isConnected) return state.highlight;
        if (!document.body) return null;
        const node = document.createElement("div");
        markUI(node);
        node.setAttribute("aria-hidden", "true");
        node.style.cssText = "position:fixed;pointer-events:none;z-index:2147483646;border:2px solid #00dbff;box-shadow:0 0 0 1px #001e28;box-sizing:border-box;display:none";
        document.body.appendChild(node);
        state.highlight = node;
        return node;
    }
    function updateHighlight() {
        if (!active()) return;
        const marker = ensureHighlight();
        if (!marker) return;
        const node = state.selected;
        if (!isElement(node) || !node.isConnected || !state.root || state.root.hidden || state.panelMode !== "inspect") {
            marker.style.display = "none";
            return;
        }
        const rect = node.getBoundingClientRect();
        marker.style.display = "block";
        marker.style.top = `${rect.top}px`;
        marker.style.left = `${rect.left}px`;
        marker.style.width = `${rect.width}px`;
        marker.style.height = `${rect.height}px`;
    }
    function onViewportChanged() {
        if (state.destroyed || !state.selected || state.highlightPending || state.panelMode !== "inspect") return;
        state.highlightPending = true;
        scheduleFrame(() => {
            state.highlightPending = false;
            updateHighlight();
        });
    }
    function setViewportListeners(enable) {
        if (typeof window === "undefined" || enable === state.viewportListeners) return;
        state.viewportListeners = enable;
        const method = enable ? "addEventListener" : "removeEventListener";
        window[method]("blur", leavePage);
        window[method]("pagehide", leavePage);
        document[method]("visibilitychange", onVisibility);
        window[method]("scroll", onViewportChanged, true);
        window[method]("resize", onViewportChanged);
    }
    function removeHighlight() {
        if (state.highlight) { state.highlight.remove(); state.highlight = null; }
    }
    function updateInspector() {
        if (!state.inspectorText || !active() || state.panelMode !== "inspect") return;
        state.inspectorText.textContent = state.selected ? trim([
            `Selected: ${describe(state.selected)}`,
            `Parent: ${describe(state.selected.parentElement)}`,
            `Children: ${state.selected.children.length}`,
            `Selector: ${makeSelector(state.selected)}`,
            `Connected: ${state.selected.isConnected}`,
            `Watch: ${state.watching ? "ON" : "OFF"} | Changes: ${state.changeLog.length}`
        ].join("\n"), 1100) : "Tap Pick, then tap a Torn page element.\nNo page data is collected until inspection is used.";
        if (state.statusBar) state.statusBar.textContent = state.picking ? "PICK MODE: tap a page element or press Esc" : "Inspector idle";
        updateHighlight();
    }
    function suppressPickAction(event) {
        if (isOurUI(event.target)) return;
        event.stopImmediatePropagation();
        // Preserve the browser synthetic click needed for tap selection.
    }
    function onPickClick(event) {
        if (isOurUI(event.target)) return;
        // Capture before Torn/React click handlers so selecting a link does not navigate.
        event.preventDefault();
        event.stopImmediatePropagation();
        if (isElement(event.target)) inspectElement(event.target);
        stopPicker();
    }
    function onPickKey(event) {
        if (event.key === "Escape") {
            event.stopImmediatePropagation();
            event.preventDefault();
            stopPicker();
            updateInspector();
        }
    }
    function startPicker() {
        if (!active() || !state.root || !state.root.isConnected || state.root.hidden || state.picking) return;
        state.picking = true;
        document.addEventListener("click", onPickClick, true);
        ["pointerdown", "pointerup", "touchstart", "touchend", "mousedown", "mouseup"].forEach(type => document.addEventListener(type, suppressPickAction, { capture: true, passive: false }));
        document.addEventListener("keydown", onPickKey, true);
        updateInspector();
    }
    function stopPicker() {
        if (!state.picking) return;
        state.picking = false;
        document.removeEventListener("click", onPickClick, true);
        ["pointerdown", "pointerup", "touchstart", "touchend", "mousedown", "mouseup"].forEach(type => document.removeEventListener(type, suppressPickAction, true));
        document.removeEventListener("keydown", onPickKey, true);
        updateInspector();
    }
    function stopWatch() {
        if (state.observer) state.observer.disconnect();
        state.observer = null;
        state.watching = false;
        state.pendingMutations = 0;
        updateInspector();
    }
    function handleMutations(mutations) {
        if (!active()) { leavePage(); return; }
        if (!state.watching || !state.selected) return;
        const stamp = new Date().toISOString();
        let changed = 0;
        for (const mutation of mutations) {
            if (changed >= 8) break;
            if (isOurUI(mutation.target)) continue;
            if (mutation.type === "childList" &&
                Array.prototype.every.call(mutation.addedNodes, isOurUI) &&
                Array.prototype.every.call(mutation.removedNodes, isOurUI)) continue;
            const detail = mutation.type === "characterData" ? "text node changed (content omitted)" : mutation.type === "attributes"
                ? `attribute ${mutation.attributeName} on ${describe(mutation.target)}`
                : `childList (+${mutation.addedNodes.length}/-${mutation.removedNodes.length}) on ${describe(mutation.target)}`;
            state.changeLog.push(`[${stamp}] ${detail}`);
            changed++;
        }
        while (state.changeLog.length > LIMITS.mutations) state.changeLog.shift();
        if (changed) {
            state.pendingMutations += changed;
            if (!state.mutationLogPending) {
                state.mutationLogPending = true;
                scheduleFrame(() => {
                    state.mutationLogPending = false;
                    const count = state.pendingMutations;
                    state.pendingMutations = 0;
                    if (!active()) { leavePage(); return; }
                    if (count && state.watching) updateInspector();
                    if (count && state.watching) log(`DOM watch: ${count} sampled change(s) near ${describe(state.selected)}`, "DEBUG");
                });
            }
        }
        checkSelection();
    }
    function parentOf(node) {
        return node.parentNode || (node.nodeType === 11 ? node.host : null);
    }
    function checkSelection() {
        if (!state.selected) return;
        if (!active()) { leavePage(); return; }
        if (!state.selected.isConnected || isOurUI(state.selected)) {
            warn("DOM selection detached or replaced. Pick again.");
            stopInspection();
        } else if (state.ancestors.some((node, i) => node !==
            parentOf(i ? state.ancestors[i - 1] : state.selected))) {
            observeParents();
        }
    }
    function observeParents() {
        if (state.parentObserver) state.parentObserver.disconnect();
        state.ancestors = [];
        if (!state.selected || typeof MutationObserver === "undefined") return;
        state.parentObserver = new MutationObserver(records => {
            if (state.watching) handleMutations(records);
            else checkSelection();
        });
        for (let node = state.selected.parentNode; node; node = parentOf(node)) {
            state.ancestors.push(node);
            state.parentObserver.observe(node, { childList: true });
        }
    }
    function watchElement(element = state.selected) {
        if (!active() || !isElement(element) || isOurUI(element) || !element.isConnected || element === document.documentElement || element === document.body) {
            warn("DOM watch requires a specific element, not the document root/body.");
            return false;
        }
        if (typeof MutationObserver === "undefined") {
            warn("MutationObserver is unavailable in this WebView.");
            return false;
        }
        stopWatch();
        if (element !== state.selected && !inspectElement(element)) return false;
        state.changeLog.length = 0;
        // Observe the chosen subtree and direct child lists along its ancestor chain.
        state.observer = new MutationObserver(handleMutations);
        state.observer.observe(element, {
            attributes: true, childList: true, characterData: true, subtree: true,
            attributeFilter: ["class", "id", "role", "aria-expanded", "hidden", "disabled", "data-state"]
        });
        state.watching = true;
        info(`DOM watch enabled: ${describe(element)}`);
        updateInspector();
        return true;
    }
    function moveSelection(direction) {
        const selected = state.selected;
        if (!isElement(selected)) return;
        const next = direction === "parent" ? selected.parentElement : selected.firstElementChild;
        if (next && next !== document.body && next !== document.documentElement) inspectElement(next);
    }
    function inspectElement(element) {
        if (!active() || !isElement(element) || !element.isConnected || (element.ownerDocument && element.ownerDocument !== document) || isOurUI(element) || !ensureUI()) return false;
        if (state.watching && state.selected !== element) stopWatch();
        state.selected = element;
        observeParents();
        if (state.resizeObserver) state.resizeObserver.disconnect();
        if (typeof ResizeObserver === "function") {
            state.resizeObserver = new ResizeObserver(onViewportChanged);
            state.resizeObserver.observe(element);
        }
        state.changeLog.length = 0;
        showPanel("inspect");
        info(`DOM selected: ${describe(element)} | ${makeSelector(element)}`);
        return true;
    }
    function inspect() {
        if (!active() || !showPanel("inspect")) return false;
        startPicker();
        return true;
    }
    function stopInspection() {
        stopPicker();
        stopWatch();
        state.selected = null;
        if (state.parentObserver) state.parentObserver.disconnect();
        state.parentObserver = null;
        state.ancestors = [];
        if (state.resizeObserver) state.resizeObserver.disconnect();
        state.resizeObserver = null;
        state.changeLog.length = 0;
        removeHighlight();
        setViewportListeners(false);
        if (!state.destroyed && state.root && state.root.isConnected && !state.root.hidden) showPanel("logs");
        state.panelMode = "logs";
        if (state.inspectorText) state.inspectorText.textContent = "";
    }
    async function copyInspection(button = null) {
        if (state.destroyed) return false;
        if (!active() || !state.selected || !state.selected.isConnected) { showCopyResult(button, "No selection"); return false; }
        const result = await writeClipboard(getInspectionReport());
        showCopyResult(button, result ? "Copied!" : "Failed");
        return result;
    }

    /* ---------- Compact UI, created on first use ---------- */
    function createButton(text, label, handler) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = text;
        button.title = label;
        button.setAttribute("aria-label", label);
        button.className = `${id}-btn`;
        button.addEventListener("click", handler);
        state.controls.set(button, handler);
        return button;
    }
    function ensureStyles() {
        if (state.destroyed) return;
        if (state.style && state.style.isConnected) return;
        if (!document.head && !document.body) return;
        const style = document.createElement("style");
        markUI(style);
        style.id = `${id}-styles`;
        style.textContent = `
          @keyframes ${id}-reset {from{opacity:.7}to{opacity:1}}
          .${id}-flash{animation:${id}-reset 1.3s ease 1}
          #${id}{position:fixed;right:12px;bottom:12px;width:min(430px,calc(100vw - 24px));
            height:320px;max-height:70vh;display:flex;flex-direction:column;gap:8px;padding:10px;
            background:#191919;color:#e2ffe7;border:1px solid #46db85;border-radius:8px;
            box-shadow:0 6px 25px #0009;box-sizing:border-box;font:12px/1.45 monospace;
            z-index:2147483647;touch-action:manipulation}
          #${id}[hidden],#${id} [hidden]{display:none!important}
          #${id} button{font:11px/1.2 sans-serif;min-height:30px;cursor:pointer}
          #${id} .${id}-btn{border:1px solid #616161;border-radius:4px;background:#292929;
            color:#fff;padding:6px;touch-action:manipulation}
          #${id} .${id}-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:4px}
          #${id} .${id}-title{font-weight:bold;flex:1 1 120px;min-width:0;overflow:hidden;text-overflow:ellipsis}
          #${id} .${id}-body{flex:1;min-height:0;overflow:auto;white-space:pre-wrap;
            overflow-wrap:anywhere;user-select:text}
          #${id} .${id}-actions{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:5px}
          #${id} .${id}-status{font-size:11px;color:#ace3fc}
          #${id} button:focus-visible{outline:2px solid #91dfff;outline-offset:2px}
          @media(max-width:480px){#${id}{right:8px;bottom:8px;width:calc(100vw - 16px);
            height:290px;font-size:11px}}
          @media(prefers-reduced-motion:reduce){.${id}-flash{animation:none}}
        `;
        (document.head || document.body).appendChild(style);
        state.style = style;
    }
    function ensureUI() {
        if (state.destroyed || typeof document === "undefined") return false;
        if (state.root && state.root.isConnected && state.observedBody === document.body) { ensureStyles(); return true; }
        if (state.root && !state.uiObserver && state.root.isConnected) { ensureStyles(); return true; }
        if (state.root) releasePanel();
        if (!document.body) return false;
        ensureStyles();
        const root = document.createElement("section");
        markUI(root);
        root.id = id;
        root.hidden = true;
        root.setAttribute("aria-label", `Debug console: ${namespace}`);
        const toolbar = document.createElement("div");
        toolbar.className = `${id}-toolbar`;
        const title = document.createElement("span");
        title.className = `${id}-title`;
        title.textContent = `🪲 ${namespace}`;
        toolbar.append(title,
            createButton("Copy", "Copy logs", function () { void copy(this); }),
            createButton("Clear", "Clear logs", clear),
            createButton("🔍", "Inspect Torn DOM element", inspect),
            createButton("Hide", "Hide debugger", () => toggleView()));
        const logArea = document.createElement("pre");
        logArea.className = `${id}-body`;
        logArea.style.margin = "0";
        const inspector = document.createElement("div");
        inspector.className = `${id}-body`;
        inspector.hidden = true;
        const actions = document.createElement("div");
        actions.className = `${id}-actions`;
        actions.append(
            createButton("Pick", "Pick element by tapping it", startPicker),
            createButton("↑ Parent", "Inspect parent element", () => moveSelection("parent")),
            createButton("↓ Child", "Inspect first child element", () => moveSelection("child")),
            createButton("Watch", "Watch selected element for DOM mutations", () => { watchElement(); }),
            createButton("Stop watch", "Stop recording changes", stopWatch),
            createButton("Copy DOM", "Copy sanitized DOM report", function () { void copyInspection(this); }),
            createButton("Exit", "Close inspector", stopInspection));
        const status = document.createElement("div");
        status.className = `${id}-status`;
        const details = document.createElement("pre");
        details.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;margin:5px 0;font:inherit";
        inspector.append(actions, status, details);
        root.append(toolbar, logArea, inspector);
        document.body.appendChild(root);
        Object.assign(state, { root, logArea, inspector, inspectorText: details, statusBar: status });
        attachUIObserver();
        return true;
    }
    function releasePanel() {
        if (state.uiObserver) state.uiObserver.disconnect();
        state.uiObserver = state.observedBody = null;
        for (const [button, handler] of state.controls) {
            button.removeEventListener("click", handler);
            const saved = state.statuses.get(button);
            if (saved) {
                clearTimeout(saved.timer);
                button.replaceChildren(...saved.nodes);
                state.statuses.delete(button);
            }
        }
        state.controls.clear();
        stopInspection();
        if (state.root) state.root.remove();
        state.root = state.logArea = state.inspector = state.inspectorText = state.statusBar = null;
    }
    function attachUIObserver() {
        if (typeof MutationObserver === "undefined" || !document.body) return;
        if (state.uiObserver) state.uiObserver.disconnect();
        // Only direct children of body, not the constantly changing React subtree.
        state.uiObserver = new MutationObserver(() => {
            if (state.root && (!state.root.isConnected || state.observedBody !== document.body)) {
                releasePanel();
            }
        });
        state.uiObserver.observe(document.body, { childList: true });
        if (document.documentElement) state.uiObserver.observe(document.documentElement, { childList: true });
        state.observedBody = document.body;
    }
    function showPanel(panel) {
        if (!ensureUI()) return false;
        state.root.hidden = false;
        state.panelMode = panel;
        setViewportListeners(panel === "inspect");
        state.logArea.hidden = panel !== "logs";
        state.inspector.hidden = panel !== "inspect";
        if (panel === "logs") renderLogs();
        else updateInspector();
        return true;
    }
    function toggleView() {
        if (!ensureUI()) return false;
        if (!state.root.hidden) {
            // A hidden debugger must not keep an active DOM picker or watch.
            stopInspection();
            state.root.hidden = true;
            return false;
        }
        showPanel("logs");
        return true;
    }

    function destroy() {
        if (state.destroyed) return;
        state.destroyed = true;
        releasePanel();

        for (const handle of state.frames) {
            if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(handle);
        }
        state.frames.clear();
        for (const [button, saved] of state.statuses) {
            clearTimeout(saved.timer);
            button.replaceChildren(...saved.nodes);
        }
        state.statuses.clear();
        if (state.style) state.style.remove();
        removeHighlight();
        state.root = state.logArea = state.inspector = state.inspectorText = state.statusBar = state.style = null;
        clear();
    }

    return Object.freeze({
        log, info, warn, error, copy, clear, toggleView,
        inspect, inspectElement, watchElement, stopInspection,
        getInspectionReport, copyInspection, destroy
    });
}

    function startupFailure(e) {
        log("startup-failed", {}, "ERROR");
        if (isMarket() && document.body) {
            const error = element("p", "TMAA could not initialize. Open the debugger to copy diagnostic logs.");
            error.style.cssText = "background:#3b2424;color:white;padding:16px";
            error.append(
                button("🪲", () => MyDebug.toggleView()),
                button("📋 Copy Logs to Clipboard", function () {
                    MyDebug.copy(this);
                })
            );
            document.body.prepend(error);
        }
    }
    // On other page.php destinations, wait for market navigation before loading any data.
    function boot() {
        let observer = null;
        const candidates = [
            [window, "hashchange"],
            [window, "popstate"],
            [window, "pageshow"],
            [window, "focus"],
            [document, "visibilitychange"]
        ];
        const enter = () => {
            if (!isMarket() || !active()) return;
            observer?.disconnect();
            for (const [node, type] of candidates) node.removeEventListener(type, enter);
            start().catch(startupFailure);
        };
        if (active()) {
            enter();
            return;
        }
        let seen = location.href;
        observer = new MutationObserver(() => {
            if (seen === location.href) return;
            seen = location.href;
            enter();
        });
        observer.observe(document.documentElement, { childList: true, subtree: true });
        for (const [node, type] of candidates) node.addEventListener(type, enter);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
    else boot();
})(
    typeof GM_info !== "undefined" && GM_info?.script
        ? GM_info
        : typeof GM !== "undefined" && GM.info?.script
          ? GM.info
          : { script: { name: "Torn Market Arbitrage Assistant (TMAA)", version: "1.0.3" } }
);
