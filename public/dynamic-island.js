(function () {
  "use strict";

  var ROTATE_MS = 8000;
  var ALARMS_KEY = "nexora_dynamic_island_alarms_v1";
  var LAST_SEEN_KEY = "nexora_dynamic_island_last_seen_v1";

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
      attribution: "Quran text from"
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
      attribution: "نص القرآن من"
    }
  };

  var items = [];
  var alarms = [];
  var activeIndex = 0;
  var activeAlarm = null;
  var firedUntil = 0;
  var firedKeys = {};
  var audioCtx = null;
  var audioUnlocked = false;
  var lastTickKey = "";
  var lastSeenWrite = 0;
  var lang = "en";
  var c = COPY.en;
  var root, pill, pillText, dot, panel, scroll, timeEl, dateEl, closeBtn, firedBanner, firedName, firedTag, firedDismiss;
  var reminderMeta, reminderText, form, nameInput, timeInput, repeatInput, submitBtn, notifyBtn, notice, alarmsList, attribution;
  var fadeTimer = null;
  var reducedQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function pad(n) { return String(n).padStart(2, "0"); }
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
    attribution.appendChild(document.createTextNode(" · CC BY 3.0"));
    scroll.appendChild(attribution);

    panel.appendChild(scroll);
    root.appendChild(panel);
    document.body.insertBefore(root, document.body.firstChild);
    document.body.classList.add("ni-host");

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

  function applyCopy() {
    lang = detectLang();
    c = COPY[lang];
    root.dir = lang === "ar" ? "rtl" : "ltr";
    root.lang = lang;
    pill.setAttribute("aria-label", c.open);
    closeBtn.setAttribute("aria-label", c.close);
    firedTag.textContent = c.alarmFired;
    firedDismiss.setAttribute("aria-label", c.dismiss);
    labels.nameLabel.textContent = c.name;
    nameInput.placeholder = c.namePlaceholder;
    labels.timeLabel.textContent = c.time;
    labels.repeatText.textContent = c.repeat;
    submitBtn.textContent = c.add;
    labels.alarmsTitle.textContent = c.alarmsTitle;
    labels.attributionText.textContent = c.attribution + " ";
    var granted = typeof Notification !== "undefined" && Notification.permission === "granted";
    notifyBtn.textContent = granted ? c.notificationsEnabled : c.enableNotifications;
    notifyBtn.hidden = granted;
    notice.textContent = audioUnlocked ? c.noticeReady : c.noticeLocked;
    renderPill();
    renderReminder();
    renderFiredBanner();
    renderAlarms();
    updateClock();
  }

  function verseReference(item) {
    var number = new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en-GB").format(item.ayah);
    if (lang === "ar") return "سورة " + item.surahNameAr + " · الآية " + number;
    return item.surahNameEn + " · " + number;
  }

  function itemText(item) {
    return item.type === "adhkar" && lang === "en" && item.en ? item.en : item.text;
  }

  function renderItemInto(target, item, showMeta) {
    clean(target);
    if (!item) return;
    var text = itemText(item);
    var useEnglish = item.type !== "verse" && lang === "en" && Boolean(item.en);
    var body = el("span", "ni-quran", text);
    body.dir = "rtl";
    body.lang = "ar";
    if (useEnglish) {
      body.className = "ni-reminder-body";
      body.dir = "auto";
      body.lang = "en";
    }
    target.appendChild(body);
    if (showMeta) {
      if (item.type === "verse") {
        reminderMeta.textContent = c.quran + " · " + verseReference(item);
      } else if (item.reference || item.source) {
        reminderMeta.textContent = String(item.reference || item.source);
      } else {
        reminderMeta.textContent = c.adhkar;
      }
    }
  }

  function renderPill() {
    clean(pillText);
    if (activeAlarm && Date.now() < firedUntil) {
      pillText.appendChild(el("span", "ni-fired-tag", c.alarmLabel));
      pillText.appendChild(document.createTextNode(" " + activeAlarm.name));
      root.setAttribute("data-fired", "true");
    } else {
      activeAlarm = null;
      root.setAttribute("data-fired", "false");
      var item = items[activeIndex];
      if (!item) {
        pillText.textContent = "NEXORA";
      } else {
        renderItemInto(pillText, item, false);
        if (item.type === "verse") {
          pillText.appendChild(el("span", "ni-reference", verseReference(item)));
        } else if (item.reference || item.source) {
          pillText.appendChild(el("span", "ni-reference", String(item.reference || item.source)));
        }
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

  function renderFiredBanner() {
    if (!activeAlarm || Date.now() >= firedUntil) {
      firedBanner.hidden = true;
      return;
    }
    firedName.textContent = c.alarmFired + ": " + activeAlarm.name;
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
      info.appendChild(el("span", "ni-alarm-time", alarm.time + (alarm.repeat ? " · " + c.repeat : "")));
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
    timeEl.textContent = new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", {
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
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
    notice.textContent = c.noticeReady;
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

  function sendNotification(alarm) {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    try {
      new Notification(c.notificationTitle, {
        body: alarm.name,
        tag: "nexora-island-" + alarm.id + "-" + Date.now()
      });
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
    sendNotification(alarm);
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
    root.setAttribute("data-expanded", "true");
    pill.setAttribute("aria-expanded", "true");
    updateClock();
    renderFiredBanner();
  }

  function collapse() {
    root.setAttribute("data-expanded", "false");
    pill.setAttribute("aria-expanded", "false");
  }

  function dismissAlarm() {
    activeAlarm = null;
    firedUntil = 0;
    renderPill();
    renderFiredBanner();
  }

  function applyData(data) {
    var verses = Array.isArray(data && data.verses) ? data.verses : [];
    var adhkar = Array.isArray(data && data.adhkar) ? data.adhkar : [];
    items = [];
    var qi = 0, ai = 0;
    while (qi < verses.length || ai < adhkar.length) {
      if (qi < verses.length) {
        var v = verses[qi++];
        items.push({
          type: "verse",
          text: v.text,
          surah: v.surah,
          ayah: v.ayah,
          surahNameAr: v.surahNameAr,
          surahNameEn: v.surahNameEn
        });
      }
      if (ai < adhkar.length) {
        var a = adhkar[ai++];
        items.push({
          type: "adhkar",
          text: typeof a === "string" ? a : a.text,
          en: typeof a === "object" ? a.en : undefined,
          reference: typeof a === "object" ? a.reference : undefined,
          source: typeof a === "object" ? a.source : undefined
        });
      }
    }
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
    if (root.getAttribute("data-expanded") === "false" && !(activeAlarm && Date.now() < firedUntil)) {
      setItem(activeIndex + 1);
    }
  }, ROTATE_MS);

  if (window.ResizeObserver) {
    new ResizeObserver(updatePillHeight).observe(pill);
  }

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
      items = [];
      applyCopy();
    });

  // Small, read-mostly hook used by the automated test suite.
  window.__nexoraIsland = {
    ROTATE_MS: ROTATE_MS,
    getItems: function () { return items.slice(); },
    showItem: function (index, immediate) { activeIndex = index; setItem(activeIndex, immediate === true); return items[activeIndex]; },
    getState: function () {
      return {
        lang: lang,
        expanded: root.getAttribute("data-expanded") === "true",
        fired: root.getAttribute("data-fired") === "true",
        activeAlarm: activeAlarm ? activeAlarm.name : null,
        alarms: alarms.slice(),
        activeIndex: activeIndex,
        audioUnlocked: audioUnlocked
      };
    },
    expand: expand,
    collapse: collapse,
    dismissAlarm: dismissAlarm,
    checkAlarmsAt: checkAlarmsAt,
    scanMissed: scanMissed,
    setAlarms: function (list) { alarms = list.slice(); saveAlarms(); renderAlarms(); },
    setLang: function (next) { try { localStorage.setItem("nexora_lang", next); } catch (error) {} applyCopy(); }
  };
})();
