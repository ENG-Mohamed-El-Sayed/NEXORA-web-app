(function () {
  "use strict";

  var ROTATE_MS = 8000;
  var ALARMS_KEY = "nexora_dynamic_island_alarms_v1";
  var LAST_SEEN_KEY = "nexora_dynamic_island_last_seen_v1";
  var PRAYER_NOTIFY_KEY = "nexora_dynamic_island_prayer_notify_v1";
  var PRAYER_FIRED_KEY = "nexora_dynamic_island_prayer_fired_v1";
  var PRAYER_ORDER = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  var PRAYER_ALERT_ORDER = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
  var CATEGORY_KEYS = ["adhkar", "hadith", "salawat", "reminder", "istighfar"];

  var COPY = {
    en: {
      open: "Open NEXORA Dynamic Island",
      alarmLabel: "Alarm",
      quran: "Quran",
      adhkar: "Reminder",
      alarmFired: "Alarm",
      dismiss: "Dismiss alarm",
      close: "Close",
      name: "Alarm name",
      namePlaceholder: "Study Physics",
      time: "Time",
      repeat: "Daily repeat",
      add: "Add alarm",
      enableNotifications: "Enable notifications",
      notificationsEnabled: "Notifications enabled",
      alarmsTitle: "Your alarms",
      noAlarms: "No alarms yet.",
      deleteAlarm: "Delete alarm",
      noticeLocked: "Alarms ring only while NEXORA is open. Tap once to enable sound.",
      noticeReady: "Alarms ring only while NEXORA is open (sound and notifications enabled as permitted).",
      notificationTitle: "NEXORA Alarm",
      attribution: "Quran text from",
      prayerTimesTitle: "Prayer times · Cairo",
      nextPrayer: "Next prayer",
      atTime: "at",
      inTime: "in",
      hour: "h",
      minute: "m",
      prayerStale: "Last available Cairo prayer times",
      prayerNotify: "Alert me 2 minutes before each prayer",
      prayerAlertTitle: "Prayer reminder",
      noticeBlocked: "Browser notifications are blocked; in-app alerts still appear.",
      categories: {
        adhkar: "Reminder", hadith: "Hadith", salawat: "Salawat",
        reminder: "Reminder", istighfar: "Istighfar", prayer: "Prayer times", welcome: "Welcome"
      },
      prayerNames: {
        fajr: "Fajr", sunrise: "Sunrise", dhuhr: "Dhuhr",
        asr: "Asr", maghrib: "Maghrib", isha: "Isha"
      }
    },
    ar: {
      open: "افتح جزيرة نكسورا الديناميكية",
      alarmLabel: "منبّه",
      quran: "قرآن",
      adhkar: "ذكر",
      alarmFired: "منبّه",
      dismiss: "إغلاق المنبّه",
      close: "إغلاق",
      name: "اسم المنبّه",
      namePlaceholder: "مذاكرة الفيزياء",
      time: "الميعاد",
      repeat: "تكرار يومي",
      add: "إضافة منبّه",
      enableNotifications: "تفعيل الإشعارات",
      notificationsEnabled: "الإشعارات مفعّلة",
      alarmsTitle: "منبّهاتك",
      noAlarms: "مافيش منبّهات لسه.",
      deleteAlarm: "حذف المنبّه",
      noticeLocked: "المنبّهات بتُرن بس لما نكسورا تكون مفتوحة. اضغط مرة عشان تفعّل الصوت.",
      noticeReady: "المنبّهات بتُرن بس لما نكسورا تكون مفتوحة (الصوت والإشعارات مفعّلة حسب الإذن).",
      notificationTitle: "منبّه نكسورا",
      attribution: "نص القرآن من",
      prayerTimesTitle: "مواعيد الصلاة · القاهرة",
      nextPrayer: "الصلاة القادمة",
      atTime: "الساعة",
      inTime: "بعد",
      hour: "س",
      minute: "د",
      prayerStale: "آخر مواعيد متاحة للقاهرة",
      prayerNotify: "نبّهني قبل كل صلاة بدقيقتين",
      prayerAlertTitle: "تذكير الصلاة",
      noticeBlocked: "إشعارات المتصفح ممنوعة، بس التنبيه جوه نكسورا هيظهر.",
      categories: {
        adhkar: "ذكر", hadith: "حديث", salawat: "صلاة على النبي",
        reminder: "تذكير", istighfar: "استغفار", prayer: "مواعيد الصلاة", welcome: "أهلاً بك"
      },
      prayerNames: {
        fajr: "الفجر", sunrise: "الشروق", dhuhr: "الظهر",
        asr: "العصر", maghrib: "المغرب", isha: "العشاء"
      }
    }
  };

  var account = null;
  var items = [];
  var baseItems = [];
  var prayerTimes = null;
  var alarms = [];
  var activeIndex = 0;
  var activeAlarm = null;
  var prayerAlert = null;
  var prayerNotifyEnabled = false;
  var firedUntil = 0;
  var firedKeys = {};
  var audioCtx = null;
  var audioUnlocked = false;
  var lastTickKey = "";
  var lastSeenWrite = 0;
  var lang = "en";
  var c = COPY.en;
  var root, pill, pillText, dot, panel, scroll, timeEl, dateEl, closeBtn, firedBanner, firedName, firedTag, firedDismiss;
  var reminderMeta, reminderText, prayerWrap, prayerTitle, prayerNext, prayerList, form, nameInput, timeInput, repeatInput, submitBtn, notifyBtn, notice, alarmsList, attribution;
  var prayerNotifyLabel, prayerNotifyInput, prayerNotifyBox;
  var fadeTimer = null;
  var reducedQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function pad(n) { return String(n).padStart(2, "0"); }
  function displayTime(value) {
    var match = /^(\d{1,2}):(\d{2})$/.exec(String(value || ""));
    if (!match) return String(value || "");
    var hours = Number(match[1]);
    var minutes = match[2];
    var suffix = hours >= 12 ? (lang === "ar" ? "م" : "PM") : (lang === "ar" ? "ص" : "AM");
    var hour12 = hours % 12 || 12;
    if (lang === "ar") {
      var nf = new Intl.NumberFormat("ar-EG");
      return nf.format(hour12) + ":" + nf.format(Number(minutes)) + " " + suffix;
    }
    return hour12 + ":" + minutes + " " + suffix;
  }
  function dateKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function minuteKey(d) { return dateKey(d) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function clean(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function reducedMotion() { return Boolean(reducedQuery && reducedQuery.matches); }

  function detectLang() {
    var stored = "";
    try { stored = localStorage.getItem("nexora_lang") || ""; } catch (error) {}
    if (stored === "ar" || stored === "en") return stored;
    return (document.documentElement.lang === "ar" || (navigator.language || "").toLowerCase().indexOf("ar") === 0) ? "ar" : "en";
  }

  function buildDom() {
    root = el("div", "ni-root");
    root.id = "nexora-island";
    root.setAttribute("data-visible", "false");
    root.setAttribute("data-expanded", "false");
    root.setAttribute("data-fired", "false");

    pill = el("button", "ni-pill");
    pill.type = "button";
    pill.setAttribute("aria-expanded", "false");
    pill.setAttribute("aria-controls", "niPanel");
    dot = el("span", "ni-dot");
    dot.setAttribute("aria-hidden", "true");
    pillText = el("span", "ni-pill-text");
    pill.appendChild(dot);
    pill.appendChild(pillText);
    root.appendChild(pill);

    panel = el("section", "ni-panel");
    panel.id = "niPanel";
    panel.setAttribute("aria-label", "NEXORA Dynamic Island");
    scroll = el("div", "ni-panel-scroll");

    var head = el("div", "ni-head");
    var clock = el("div", "ni-clock");
    timeEl = el("strong", "ni-time");
    dateEl = el("span", "ni-date");
    clock.appendChild(timeEl);
    clock.appendChild(dateEl);
    closeBtn = el("button", "ni-close", "×");
    closeBtn.type = "button";
    head.appendChild(clock);
    head.appendChild(closeBtn);
    scroll.appendChild(head);

    firedBanner = el("div", "ni-fired-banner");
    firedBanner.hidden = true;
    firedName = el("span", "ni-fired-name");
    var firedRight = el("span", "ni-fired-actions");
    firedTag = el("span", "ni-fired-tag");
    firedRight.appendChild(firedTag);
    firedDismiss = el("button", "ni-alarm-delete", "×");
    firedDismiss.type = "button";
    firedRight.appendChild(firedDismiss);
    firedBanner.appendChild(firedName);
    firedBanner.appendChild(firedRight);
    scroll.appendChild(firedBanner);

    var reminderCard = el("div", "ni-reminder-card");
    reminderMeta = el("div", "ni-reminder-meta");
    reminderText = el("p", "ni-reminder-text");
    reminderCard.appendChild(reminderMeta);
    reminderCard.appendChild(reminderText);
    scroll.appendChild(reminderCard);

    prayerWrap = el("section", "ni-prayers");
    prayerWrap.hidden = true;
    prayerTitle = el("h3", "ni-section-title");
    prayerNext = el("p", "ni-prayer-next");
    prayerList = el("div", "ni-prayer-list");
    prayerNotifyBox = el("label", "ni-prayer-notify");
    prayerNotifyInput = el("input");
    prayerNotifyInput.type = "checkbox";
    prayerNotifyLabel = el("span", "", "");
    prayerNotifyBox.appendChild(prayerNotifyInput);
    prayerNotifyBox.appendChild(prayerNotifyLabel);
    prayerWrap.appendChild(prayerTitle);
    prayerWrap.appendChild(prayerNext);
    prayerWrap.appendChild(prayerList);
    prayerWrap.appendChild(prayerNotifyBox);
    scroll.appendChild(prayerWrap);

    form = el("form", "ni-form");
    var nameField = el("label", "ni-field");
    var nameLabel = el("span", "", "");
    nameInput = el("input");
    nameInput.type = "text";
    nameInput.name = "name";
    nameInput.maxLength = 80;
    nameInput.required = true;
    nameField.appendChild(nameLabel);
    nameField.appendChild(nameInput);
    var timeField = el("label", "ni-field");
    var timeLabel = el("span", "", "");
    timeInput = el("input");
    timeInput.type = "time";
    timeInput.name = "time";
    timeInput.required = true;
    timeField.appendChild(timeLabel);
    timeField.appendChild(timeInput);
    var repeatLabel = el("label", "ni-repeat");
    repeatInput = el("input");
    repeatInput.type = "checkbox";
    repeatInput.name = "repeat";
    var repeatText = el("span", "", "");
    repeatLabel.appendChild(repeatInput);
    repeatLabel.appendChild(repeatText);
    submitBtn = el("button", "ni-submit");
    submitBtn.type = "submit";
    notifyBtn = el("button", "ni-notify");
    notifyBtn.type = "button";
    form.appendChild(nameField);
    form.appendChild(timeField);
    form.appendChild(repeatLabel);
    form.appendChild(submitBtn);
    form.appendChild(notifyBtn);
    scroll.appendChild(form);

    notice = el("p", "ni-notice");
    scroll.appendChild(notice);
    scroll.appendChild(el("h3", "ni-section-title"));

    alarmsList = el("div", "ni-alarms");
    scroll.appendChild(alarmsList);

    attribution = el("p", "ni-attribution");
    var link = el("a", "", "Tanzil");
    link.href = "https://tanzil.net";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    attribution.appendChild(document.createTextNode(""));
    attribution.appendChild(link);
    attribution.appendChild(document.createTextNode(" · CC BY 3.0 · UmmahAPI"));
    scroll.appendChild(attribution);

    panel.appendChild(scroll);
    root.appendChild(panel);
    document.body.insertBefore(root, document.body.firstChild);
    document.body.classList.add("ni-host");
    if (document.fonts && typeof document.fonts.load === "function") {
      document.fonts.load('16px "Nexora Amiri Quran"').catch(function () {});
    }

    return {
      nameLabel: nameLabel,
      timeLabel: timeLabel,
      repeatText: repeatText,
      alarmsTitle: scroll.querySelector(".ni-section-title"),
      attributionText: attribution.firstChild,
      link: link
    };
  }

  var labels = buildDom();

  function welcomeText() {
    if (!account) return "";
    return (lang === "ar" ? "أهلاً، " : "Welcome, ") + account.displayName;
  }

  function categoryLabel(item) {
    var key = item && item.type && c.categories[item.type] ? item.type : "adhkar";
    return c.categories[key];
  }

  function itemMeta(item) {
    if (!item) return "";
    if (item.type === "welcome") return "";
    if (item.type === "verse") return c.quran + " · " + verseReference(item);
    if (item.type === "prayer") return c.prayerTimesTitle;
    var label = categoryLabel(item);
    if (item.reference || item.source) return label + " · " + String(item.reference || item.source);
    return label;
  }

  function applyCopy() {
    lang = detectLang();
    c = COPY[lang];
    root.dir = lang === "ar" ? "rtl" : "ltr";
    root.lang = lang;
    pill.setAttribute("aria-label", c.open);
    closeBtn.setAttribute("aria-label", c.close);
    firedDismiss.setAttribute("aria-label", c.dismiss);
    labels.nameLabel.textContent = c.name;
    nameInput.placeholder = c.namePlaceholder;
    labels.timeLabel.textContent = c.time;
    labels.repeatText.textContent = c.repeat;
    submitBtn.textContent = c.add;
    prayerNotifyLabel.textContent = c.prayerNotify;
    labels.alarmsTitle.textContent = c.alarmsTitle;
    labels.attributionText.textContent = c.attribution + " ";
    var granted = typeof Notification !== "undefined" && Notification.permission === "granted";
    notifyBtn.textContent = granted ? c.notificationsEnabled : c.enableNotifications;
    notifyBtn.hidden = granted;
    updateNotice();
    rebuildItems(true);
    renderPill();
    renderReminder();
    renderPrayers();
    renderFiredBanner();
    renderAlarms();
    updateClock();
  }

  function updateNotice() {
    var blocked = prayerNotifyEnabled && typeof Notification !== "undefined" && Notification.permission === "denied";
    notice.textContent = blocked ? c.noticeBlocked : (audioUnlocked ? c.noticeReady : c.noticeLocked);
  }

  function verseReference(item) {
    var number = new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en-GB").format(item.ayah);
    if (lang === "ar") return "سورة " + item.surahNameAr + " · الآية " + number;
    return item.surahNameEn + " · " + number;
  }

  function itemText(item) {
    return item.type !== "verse" && lang === "en" && item.en ? item.en : item.text;
  }

  function renderItemInto(target, item, showMeta) {
    clean(target);
    if (!item) return;
    var text = itemText(item);
    var useLatinBody = item.type === "welcome" || item.type === "prayer" ||
      (item.type !== "verse" && lang === "en" && Boolean(item.en));
    var body = el("span", useLatinBody ? "ni-reminder-body" : "ni-quran", text);
    body.dir = item.type === "welcome" ? (lang === "ar" ? "rtl" : "ltr") : (useLatinBody ? "auto" : "rtl");
    body.lang = item.type === "welcome" ? lang : (useLatinBody ? (lang === "en" && item.en ? "en" : lang) : "ar");
    target.appendChild(body);
    if (showMeta) reminderMeta.textContent = itemMeta(item);
  }

  function activeAlert() {
    if (activeAlarm && Date.now() < firedUntil) return { kind: "alarm", alarm: activeAlarm, text: c.alarmFired + ": " + activeAlarm.name, label: c.alarmLabel };
    if (prayerAlert && Date.now() < prayerAlert.until) {
      return {
        kind: "prayer",
        text: c.prayerAlertTitle + ": " + prayerAlert.name + " " + displayTime(prayerAlert.time) + " · " + c.inTime + " 2 " + c.minute,
        label: c.prayerAlertTitle
      };
    }
    return null;
  }

  function renderPill() {
    clean(pillText);
    var alert = activeAlert();
    if (alert) {
      pillText.appendChild(el("span", "ni-fired-tag", alert.label));
      pillText.appendChild(document.createTextNode(" " + alert.text.slice(alert.label.length + 2)));
      root.setAttribute("data-fired", "true");
    } else {
      activeAlarm = null;
      prayerAlert = null;
      root.setAttribute("data-fired", "false");
      var item = items[activeIndex];
      if (!item) {
        pillText.textContent = "NEXORA";
      } else {
        renderItemInto(pillText, item, false);
        pillText.appendChild(el("span", "ni-reference", itemMeta(item)));
      }
    }
    updatePillHeight();
  }

  function renderReminder() {
    var item = items[activeIndex];
    if (!item) {
      reminderMeta.textContent = "";
      reminderText.textContent = "";
      return;
    }
    renderItemInto(reminderText, item, true);
  }

  function cairoParts(now) {
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false
    }).formatToParts(now || new Date());
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    return map;
  }

  function cairoDateOf(now) {
    try {
      var p = cairoParts(now);
      return `${p.year}-${p.month}-${p.day}`;
    } catch (error) {
      return dateKey(now || new Date());
    }
  }

  function cairoNowMinutes(now) {
    try {
      var p = cairoParts(now);
      return (Number(p.hour) % 24) * 60 + Number(p.minute);
    } catch (error) {
      var d = now || new Date();
      return d.getHours() * 60 + d.getMinutes();
    }
  }

  function nextPrayerInfo() {
    if (!prayerTimes || !prayerTimes.times) return null;
    var now = cairoNowMinutes();
    var candidates = [];
    for (var i = 0; i < PRAYER_ORDER.length; i++) {
      var key = PRAYER_ORDER[i];
      var value = prayerTimes.times[key];
      if (!/^\d{2}:\d{2}$/.test(String(value || ""))) continue;
      var pieces = value.split(":").map(Number);
      candidates.push({ key: key, time: value, minutes: pieces[0] * 60 + pieces[1] });
    }
    if (!candidates.length) return null;
    for (var j = 0; j < candidates.length; j++) {
      var diff = candidates[j].minutes - now;
      if (diff > 0) return { key: candidates[j].key, time: candidates[j].time, diff: diff };
    }
    var first = candidates[0];
    return { key: first.key, time: first.time, diff: first.minutes + 1440 - now, tomorrow: true };
  }

  function renderPrayers() {
    prayerWrap.hidden = !prayerTimes || !prayerTimes.times;
    if (prayerWrap.hidden) return;
    prayerTitle.textContent = c.prayerTimesTitle + (prayerTimes.stale ? " · " + c.prayerStale : "");
    var next = nextPrayerInfo();
    if (next) {
      var hours = Math.floor(next.diff / 60);
      var minutes = next.diff % 60;
      var countdown = [];
      if (hours) countdown.push(hours + " " + c.hour);
      if (minutes || !hours) countdown.push(minutes + " " + c.minute);
      prayerNext.textContent = c.nextPrayer + ": " + c.prayerNames[next.key] + " " + displayTime(next.time) + " · " +
        c.inTime + " " + countdown.join(" ");
    } else {
      prayerNext.textContent = "";
    }
    clean(prayerList);
    PRAYER_ORDER.forEach(function (key) {
      var value = prayerTimes.times && prayerTimes.times[key];
      if (!value) return;
      var row = el("div", "ni-prayer-row");
      row.setAttribute("data-prayer", key);
      if (next && next.key === key) row.setAttribute("data-active", "true");
      row.appendChild(el("span", "ni-prayer-name", c.prayerNames[key]));
      row.appendChild(el("strong", "ni-prayer-time", displayTime(value)));
      prayerList.appendChild(row);
    });
    prayerNotifyInput.checked = prayerNotifyEnabled;
  }

  function rebuildItems(keepSelection) {
    var result = [];
    if (account) result.push({ type: "welcome", text: welcomeText() });
    var prayerSlots = [];
    if (prayerTimes && prayerTimes.times) {
      for (var i = 0; i < PRAYER_ORDER.length; i++) {
        var key = PRAYER_ORDER[i];
        var value = prayerTimes.times[key];
        if (/^\d{2}:\d{2}$/.test(String(value || ""))) {
          prayerSlots.push({
            type: "prayer",
            prayerKey: key,
            text: c.prayerNames[key] + " " + c.atTime + " " + displayTime(value),
            reference: c.prayerTimesTitle
          });
        }
      }
    }
    var prayerIndex = 0;
    if (prayerSlots.length) result.push(prayerSlots[prayerIndex++]);
    for (var j = 0; j < baseItems.length; j++) {
      result.push(baseItems[j]);
      if ((j + 1) % 3 === 0 && prayerIndex < prayerSlots.length) {
        result.push(prayerSlots[prayerIndex++]);
      }
    }
    while (prayerIndex < prayerSlots.length) result.push(prayerSlots[prayerIndex++]);
    var previousText = keepSelection && items[activeIndex] ? items[activeIndex].text : "";
    items = result;
    if (!items.length) activeIndex = 0;
    else {
      var found = items.findIndex(function (item) { return item.text === previousText; });
      activeIndex = found >= 0 ? found : 0;
    }
  }

  function renderFiredBanner() {
    var alert = activeAlert();
    if (!alert) {
      firedBanner.hidden = true;
      return;
    }
    firedTag.textContent = alert.label;
    firedName.textContent = alert.text;
    firedBanner.hidden = false;
  }

  function updatePillHeight() {
    var height = Math.ceil(pill.getBoundingClientRect().height);
    if (height > 2) {
      document.body.style.setProperty("--ni-pill-height", height + "px");
    }
  }

  function setItem(index, immediate) {
    if (!items.length) return;
    activeIndex = ((index % items.length) + items.length) % items.length;
    renderReminder();
    var fadeMs = immediate || reducedMotion() ? 0 : 220;
    if (fadeTimer) clearTimeout(fadeTimer);
    if (!fadeMs) {
      renderPill();
      pillText.classList.remove("fading");
      return;
    }
    pillText.classList.add("fading");
    fadeTimer = setTimeout(function () {
      renderPill();
      pillText.classList.remove("fading");
      fadeTimer = null;
    }, fadeMs);
  }

  function renderAlarms() {
    clean(alarmsList);
    if (!alarms.length) {
      alarmsList.appendChild(el("p", "ni-empty", c.noAlarms));
      return;
    }
    alarms.forEach(function (alarm) {
      var row = el("div", "ni-alarm-row");
      var info = el("div", "ni-alarm-info");
      info.appendChild(el("strong", "ni-alarm-name", alarm.name));
      info.appendChild(el("span", "ni-alarm-time", displayTime(alarm.time) + (alarm.repeat ? " · " + c.repeat : "")));
      var del = el("button", "ni-alarm-delete", "×");
      del.type = "button";
      del.setAttribute("aria-label", c.deleteAlarm + ": " + alarm.name);
      del.addEventListener("click", function () {
        alarms = alarms.filter(function (item) { return item.id !== alarm.id; });
        saveAlarms();
        renderAlarms();
      });
      row.appendChild(info);
      row.appendChild(del);
      alarmsList.appendChild(row);
    });
  }

  function readAlarms() {
    try {
      var raw = JSON.parse(localStorage.getItem(ALARMS_KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      return raw.filter(function (a) {
        return a && typeof a.id === "string" && typeof a.name === "string" &&
          typeof a.time === "string" && /^\d{2}:\d{2}$/.test(a.time) &&
          typeof a.repeat === "boolean" && (a.repeat || typeof a.date === "string");
      });
    } catch (error) {
      return [];
    }
  }

  function saveAlarms() {
    try { localStorage.setItem(ALARMS_KEY, JSON.stringify(alarms)); } catch (error) {}
  }

  function updateClock() {
    var now = new Date();
    timeEl.textContent = new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-US", {
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true
    }).format(now);
    dateEl.textContent = new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-ca-gregory" : "en-GB-u-ca-gregory", {
      weekday: "long", year: "numeric", month: "long", day: "numeric"
    }).format(now);
  }

  function unlockAudio() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        audioCtx = new Ctx();
        if (audioCtx.state === "suspended") audioCtx.resume().catch(function () {});
      }
    } catch (error) {
      audioCtx = null;
    }
    updateNotice();
  }

  function playChime() {
    if (!audioUnlocked || !audioCtx) return;
    try {
      if (audioCtx.state === "suspended") audioCtx.resume().catch(function () {});
      [0, 0.22].forEach(function (offset, index) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        var start = audioCtx.currentTime + offset;
        osc.type = "sine";
        osc.frequency.value = index === 0 ? 660 : 880;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.3);
      });
    } catch (error) {}
  }

  function sendNotification(title, body, tag) {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    try {
      new Notification(title, { body: body, tag: tag });
    } catch (error) {}
  }

  function fireAlarm(alarm, occurrenceKey, silentAudio) {
    if (!alarm || firedKeys[occurrenceKey]) return;
    firedKeys[occurrenceKey] = true;
    var keyList = Object.keys(firedKeys);
    if (keyList.length > 100) delete firedKeys[keyList[0]];
    activeAlarm = alarm;
    firedUntil = Date.now() + 60000;
    renderPill();
    renderFiredBanner();
    if (!silentAudio) playChime();
    sendNotification(c.notificationTitle, alarm.name, "nexora-island-" + alarm.id + "-" + Date.now());
  }

  function readPrayerFired(date) {
    try {
      var raw = JSON.parse(localStorage.getItem(PRAYER_FIRED_KEY) || "{}");
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
      var keys = Object.keys(raw).sort();
      if (keys.length > 3) {
        keys.slice(0, keys.length - 3).forEach(function (k) { delete raw[k]; });
      }
      if (!Array.isArray(raw[date])) raw[date] = [];
      return raw;
    } catch (error) {
      var fresh = {};
      fresh[date] = [];
      return fresh;
    }
  }

  function checkPrayerAlerts(nowMs) {
    var now = new Date(nowMs || Date.now());
    if (prayerAlert && now.getTime() >= prayerAlert.until) {
      prayerAlert = null;
      renderPill();
      renderFiredBanner();
    }
    if (!account || !prayerNotifyEnabled || !prayerTimes || !prayerTimes.times) return;
    var date = cairoDateOf(now);
    var current = cairoNowMinutes(now);
    var fired = readPrayerFired(date);
    for (var i = 0; i < PRAYER_ALERT_ORDER.length; i++) {
      var key = PRAYER_ALERT_ORDER[i];
      var value = prayerTimes.times[key];
      if (!/^\d{2}:\d{2}$/.test(String(value || ""))) continue;
      var pieces = value.split(":").map(Number);
      var at = pieces[0] * 60 + pieces[1];
      var alertAt = at - 2;
      if (current < alertAt || current >= at) continue;
      if (fired[date].indexOf(key) >= 0) continue;
      fired[date].push(key);
      try { localStorage.setItem(PRAYER_FIRED_KEY, JSON.stringify(fired)); } catch (error) {}
      prayerAlert = { key: key, name: c.prayerNames[key], time: value, until: Date.now() + 120000 };
      var body = c.prayerAlertTitle + ": " + prayerAlert.name + " " + displayTime(value) + " · " + c.inTime + " 2 " + c.minute;
      renderPill();
      renderFiredBanner();
      playChime();
      sendNotification(c.prayerAlertTitle, body, "nexora-prayer-" + date + "-" + key);
      break;
    }
  }

  function matchesAt(alarm, when) {
    if (alarm.time !== pad(when.getHours()) + ":" + pad(when.getMinutes())) return false;
    if (alarm.repeat) return true;
    return alarm.date === dateKey(when);
  }

  function checkAlarmsAt(when) {
    var key = minuteKey(when);
    if (key !== lastTickKey) {
      lastTickKey = key;
      alarms.forEach(function (alarm) {
        if (matchesAt(alarm, when)) fireAlarm(alarm, key + "|" + alarm.id, false);
      });
    }
    if (activeAlarm && Date.now() >= firedUntil) {
      renderPill();
      renderFiredBanner();
    }
    checkPrayerAlerts(when.getTime());
    renderPrayers();
    updateClock();
  }

  function scanMissed(nowMs) {
    var now = new Date(nowMs);
    var stored = Number(localStorage.getItem(LAST_SEEN_KEY));
    var from = Number.isFinite(stored) && stored > 0 ? stored : nowMs - 24 * 60 * 60 * 1000;
    from = Math.max(from, nowMs - 7 * 24 * 60 * 60 * 1000);
    if (from < nowMs) {
      var start = new Date(from);
      start.setSeconds(0, 0);
      var missed = [];
      for (var day = new Date(start.getFullYear(), start.getMonth(), start.getDate());
           day <= now; day.setDate(day.getDate() + 1)) {
        alarms.forEach(function (alarm) {
          var parts = alarm.time.split(":").map(Number);
          var at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), parts[0], parts[1], 0, 0);
          if (at > from && at <= now && (alarm.repeat || alarm.date === dateKey(day))) {
            missed.push({ alarm: alarm, at: at });
          }
        });
      }
      missed.sort(function (a, b) { return a.at - b.at; });
      missed.slice(-5).forEach(function (occurrence) {
        fireAlarm(occurrence.alarm,
          dateKey(occurrence.at) + "T" + occurrence.alarm.time + "|" + occurrence.alarm.id, true);
      });
    }
    try { localStorage.setItem(LAST_SEEN_KEY, String(nowMs)); } catch (error) {}
    lastTickKey = minuteKey(now);
  }

  function expand() {
    if (!account) return;
    root.setAttribute("data-expanded", "true");
    pill.setAttribute("aria-expanded", "true");
    updateClock();
    renderPrayers();
    renderFiredBanner();
  }

  function collapse() {
    root.setAttribute("data-expanded", "false");
    pill.setAttribute("aria-expanded", "false");
  }

  function dismissAlarm() {
    activeAlarm = null;
    prayerAlert = null;
    firedUntil = 0;
    renderPill();
    renderFiredBanner();
  }

  function setAccount(detail) {
    var displayName = String((detail && (detail.displayName || detail.name)) || "").trim();
    var accountId = String((detail && detail.accountId) || "").trim();
    var name = displayName || accountId;
    if (!name) { clearAccount(); return; }
    account = { accountId: accountId, displayName: name, token: String((detail && detail.token) || "") };
    root.setAttribute("data-visible", "true");
    activeIndex = 0;
    rebuildItems(false);
    renderPill();
    renderReminder();
    renderFiredBanner();
    updatePillHeight();
    updateClock();
  }

  function clearAccount() {
    account = null;
    prayerAlert = null;
    activeAlarm = null;
    firedUntil = 0;
    collapse();
    root.setAttribute("data-visible", "false");
    rebuildItems();
    renderPill();
    renderFiredBanner();
  }

  function applyData(data) {
    var verses = Array.isArray(data && data.verses) ? data.verses : [];
    var adhkar = Array.isArray(data && data.adhkar) ? data.adhkar : [];
    var ordered = Array.isArray(data && data.items) && data.items.length ? data.items : null;
    if (!ordered) {
      ordered = [];
      for (var i = 0; i < Math.max(verses.length, adhkar.length); i++) {
        if (verses[i]) ordered.push({ type: "verse", ...verses[i] });
        if (adhkar[i]) ordered.push({ type: adhkar[i].category || "adhkar", ...adhkar[i] });
      }
    }
    baseItems = ordered.map(function (item) {
      if (item.type === "verse") return {
        type: "verse", text: item.text, surah: item.surah, ayah: item.ayah,
        surahNameAr: item.surahNameAr, surahNameEn: item.surahNameEn
      };
      return {
        type: CATEGORY_KEYS.indexOf(item.type) >= 0 && item.type !== "prayer" ? item.type : "adhkar",
        text: typeof item === "string" ? item : item.text,
        en: typeof item === "object" ? item.en : undefined,
        reference: typeof item === "object" ? item.reference : undefined,
        source: typeof item === "object" ? item.source : undefined
      };
    });
    prayerTimes = data && data.prayerTimes ? data.prayerTimes : null;
    activeIndex = 0;
    applyCopy();
  }

  pill.addEventListener("click", function () {
    unlockAudio();
    expand();
  });
  closeBtn.addEventListener("click", collapse);
  firedDismiss.addEventListener("click", dismissAlarm);
  document.addEventListener("pointerdown", function (event) {
    unlockAudio();
    if (root.getAttribute("data-expanded") === "true" && !root.contains(event.target)) collapse();
  }, true);
  document.addEventListener("keydown", function (event) {
    unlockAudio();
    if (event.key === "Escape" && root.getAttribute("data-expanded") === "true") collapse();
  }, true);
  window.addEventListener("nexora:account", function (event) {
    if (event.detail) setAccount(event.detail);
    else clearAccount();
  });

  prayerNotifyInput.addEventListener("change", function () {
    unlockAudio();
    prayerNotifyEnabled = prayerNotifyInput.checked;
    try { localStorage.setItem(PRAYER_NOTIFY_KEY, prayerNotifyEnabled ? "1" : "0"); } catch (error) {}
    if (prayerNotifyEnabled && typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission().then(updateNotice).catch(updateNotice);
    } else {
      updateNotice();
    }
    if (!prayerNotifyEnabled) {
      prayerAlert = null;
      renderPill();
      renderFiredBanner();
    } else {
      checkPrayerAlerts(Date.now());
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    unlockAudio();
    var name = String(nameInput.value || "").trim();
    var time = String(timeInput.value || "").trim();
    if (!name || !/^\d{2}:\d{2}$/.test(time)) return;
    alarms.push({
      id: String(Date.now()) + "-" + Math.random().toString(16).slice(2),
      name: name,
      time: time,
      repeat: repeatInput.checked,
      date: dateKey(new Date())
    });
    saveAlarms();
    nameInput.value = "";
    repeatInput.checked = false;
    renderAlarms();
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission().catch(function () {});
    }
  });

  notifyBtn.addEventListener("click", function () {
    unlockAudio();
    if (typeof Notification === "undefined") return;
    Notification.requestPermission().then(function () { applyCopy(); }).catch(function () {});
  });

  if (window.MutationObserver) {
    new MutationObserver(function () { applyCopy(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  window.addEventListener("storage", function (event) {
    if (event.key === "nexora_lang") applyCopy();
  });
  window.addEventListener("pagehide", function () {
    try { localStorage.setItem(LAST_SEEN_KEY, String(Date.now())); } catch (error) {}
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      try { localStorage.setItem(LAST_SEEN_KEY, String(Date.now())); } catch (error) {}
    } else {
      scanMissed(Date.now());
    }
  });

  setInterval(function () {
    var now = Date.now();
    checkAlarmsAt(new Date(now));
    if (now - lastSeenWrite > 15000) {
      lastSeenWrite = now;
      try { localStorage.setItem(LAST_SEEN_KEY, String(now)); } catch (error) {}
    }
  }, 1000);

  setInterval(function () {
    if (root.getAttribute("data-expanded") === "false" && !(activeAlarm && Date.now() < firedUntil) &&
        !(prayerAlert && Date.now() < prayerAlert.until)) {
      setItem(activeIndex + 1);
    }
  }, ROTATE_MS);

  if (window.ResizeObserver) {
    new ResizeObserver(updatePillHeight).observe(pill);
  }

  try { prayerNotifyEnabled = localStorage.getItem(PRAYER_NOTIFY_KEY) === "1"; } catch (error) {}
  alarms = readAlarms();
  applyCopy();
  scanMissed(Date.now());

  fetch("/api/dynamic-island/reminders", { cache: "no-store" })
    .then(function (response) {
      if (!response.ok) throw new Error("dynamic island API failed: " + response.status);
      return response.json();
    })
    .catch(function () {
      return fetch("/dynamic-island-data.json", { cache: "no-store" }).then(function (response) {
        if (!response.ok) throw new Error("dynamic island seed failed: " + response.status);
        return response.json();
      });
    })
    .then(applyData)
    .catch(function () {
      baseItems = [];
      applyCopy();
    });

  // Small, read-mostly hook used by the automated test suite.
  window.__nexoraIsland = {
    ROTATE_MS: ROTATE_MS,
    getItems: function () { return items.slice(); },
    getPrayerTimes: function () { return prayerTimes; },
    showItem: function (index, immediate) { activeIndex = index; setItem(activeIndex, immediate === true); return items[activeIndex]; },
    getState: function () {
      return {
        lang: lang,
        visible: root.getAttribute("data-visible") === "true",
        account: account ? account.displayName : null,
        expanded: root.getAttribute("data-expanded") === "true",
        fired: root.getAttribute("data-fired") === "true",
        activeAlarm: activeAlarm ? activeAlarm.name : null,
        prayerAlert: prayerAlert ? prayerAlert.key : null,
        prayerNotify: prayerNotifyEnabled,
        alarms: alarms.slice(),
        activeIndex: activeIndex,
        audioUnlocked: audioUnlocked
      };
    },
    setAccount: setAccount,
    clearAccount: clearAccount,
    expand: expand,
    collapse: collapse,
    dismissAlarm: dismissAlarm,
    checkAlarmsAt: checkAlarmsAt,
    checkPrayerAlerts: checkPrayerAlerts,
    setPrayerNotify: function (enabled) {
      prayerNotifyEnabled = Boolean(enabled);
      prayerNotifyInput.checked = prayerNotifyEnabled;
      try { localStorage.setItem(PRAYER_NOTIFY_KEY, prayerNotifyEnabled ? "1" : "0"); } catch (error) {}
      updateNotice();
    },
    scanMissed: scanMissed,
    setAlarms: function (list) { alarms = list.slice(); saveAlarms(); renderAlarms(); },
    setLang: function (next) { try { localStorage.setItem("nexora_lang", next); } catch (error) {} applyCopy(); }
  };
})();
