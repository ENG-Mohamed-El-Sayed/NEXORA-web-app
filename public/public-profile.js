(function () {
  "use strict";

  var lang = localStorage.getItem("nexora_lang") === "ar" || (!localStorage.getItem("nexora_lang") && navigator.language.toLowerCase().indexOf("ar") === 0) ? "ar" : "en";
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  var COPY = {
    en: {
      loading: "Loading public profile...",
      error: "This public profile could not be loaded, or the QR link was revoked.",
      eyebrow: "NEXORA student",
      fallbackName: "NEXORA",
      points: "{0} points",
      navLabel: "Public student profile",
      tabTasks: "Tasks", tabBadges: "Badges", tabGroups: "Study groups", tabMessages: "Group messages",
      headingTasks: "Tasks", headingCompleted: "Completed", headingPending: "Pending",
      headingBadges: "Badges", headingGroups: "Study groups", headingMessages: "Group messages",
      noTasks: "No tasks to show yet.", noBadges: "No badges yet.", noGroups: "No study groups yet.",
      noMessages: "No messages to show yet.", privateMessages: "Messages are private.",
      selectGroup: "Select a study group to read its messages.",
      noGroupMessages: "No messages in this group yet.",
      unread: "{0} unread", openGroup: "Open {0}",
      publicChat: "Public chat", privateChat: "Private chat",
      members: "{0} members", due: "Due: {0}",
      replyPlaceholder: "Write a message as {0}...", send: "Send", sending: "Sending...",
      replyError: "Could not send your message. Please try again.",
      footerText: "Local educational platform for future-ready learners."
    },
    ar: {
      loading: "جاري تحميل البروفايل العام...",
      error: "مش قادرين نحمل البروفايل العام، أو رابط الـ QR اتلغى.",
      eyebrow: "طالب في نكسورا",
      fallbackName: "نكسورا",
      points: "{0} نقطة",
      navLabel: "بروفايل طالب عام",
      tabTasks: "المهام", tabBadges: "الأوسمة", tabGroups: "مجموعات الدراسة", tabMessages: "رسائل المجموعة",
      headingTasks: "المهام", headingCompleted: "المكتملة", headingPending: "المعلقة",
      headingBadges: "الأوسمة", headingGroups: "مجموعات الدراسة", headingMessages: "رسائل المجموعة",
      noTasks: "مافيش مهام لسه.", noBadges: "مافيش أوسمة لسه.", noGroups: "مافيش مجموعات دراسة لسه.",
      noMessages: "مافيش رسائل لسه.", privateMessages: "الرسائل خاصة.",
      selectGroup: "اختار مجموعة دراسة عشان تقرأ رسايلها.",
      noGroupMessages: "مافيش رسائل في المجموعة دي لسه.",
      unread: "{0} غير مقروء", openGroup: "افتح {0}",
      publicChat: "محادثة عامة", privateChat: "محادثة خاصة",
      members: "{0} أعضاء", due: "الموعد: {0}",
      replyPlaceholder: "اكتب رسالة باسم {0}...", send: "إرسال", sending: "جاري الإرسال...",
      replyError: "مش قادر أبعت الرسالة، جرّب تاني.",
      footerText: "منصة تعليمية محلية للمتعلمين الجاهزين للمستقبل."
    }
  };
  var c = COPY[lang];
  var POLL_INTERVAL_MS = 3000;
  var pollToken = "";
  var pollTimer = null;
  var refreshInFlight = false;
  var pendingRead = Promise.resolve();
  var readInFlightGroups = {};
  var sendInFlightGroupId = "";
  var currentProfile = null;
  var activeGroupId = "";
  var lastGroupsSignature = "";
  var lastMessagesSignature = "";

  function byId(id) { return document.getElementById(id); }
  function format(template, value) { return template.replace("{0}", String(value)); }
  function make(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = String(text);
    return element;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function empty(node, message) { clear(node); node.appendChild(make("p", "pub-empty", message)); }

  function formatDate(value) {
    var raw = String(value || "").trim();
    if (!raw) return "";
    var date = new Date(raw);
    if (isNaN(date.getTime())) return raw.slice(0, 40);
    try {
      return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", {
        year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
      }).format(date);
    } catch (error) {
      return raw.slice(0, 40);
    }
  }

  function applyCopy() {
    byId("pubNavLabel").textContent = c.navLabel;
    byId("tabTasks").textContent = c.tabTasks;
    byId("tabBadges").textContent = c.tabBadges;
    byId("tabGroups").textContent = c.tabGroups;
    byId("tabMessages").textContent = c.tabMessages;
    byId("headingTasks").textContent = c.headingTasks;
    byId("headingCompleted").textContent = c.headingCompleted;
    byId("headingPending").textContent = c.headingPending;
    byId("headingBadges").textContent = c.headingBadges;
    byId("headingGroups").textContent = c.headingGroups;
    byId("headingMessages").textContent = c.headingMessages;
    byId("pubFooterText").textContent = c.footerText;
  }

  function renderHero(profile) {
    var name = String(profile.name || "").trim() || c.fallbackName;
    byId("pubName").textContent = name;
    byId("pubEyebrow").textContent = c.eyebrow;
    byId("pubPoints").textContent = format(c.points, Number(profile.points) || 0);
    var avatar = byId("pubAvatar");
    clear(avatar);
    var image = String(profile.image || "");
    if (/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(image)) {
      var img = make("img", "", "");
      img.src = image;
      img.alt = name;
      avatar.appendChild(img);
    } else {
      avatar.textContent = Array.from(name)[0].toLocaleUpperCase();
    }
  }

  function renderTaskList(target, tasks, isDone) {
    clear(target);
    if (!tasks.length) {
      target.appendChild(make("p", "pub-empty", c.noTasks));
      return;
    }
    tasks.forEach(function (task) {
      var item = make("article", "pub-item" + (isDone ? " done" : ""));
      var title = String(task.title || "").trim() || c.fallbackName;
      item.appendChild(make("strong", "", title));
      var description = String(task.description || "").trim();
      if (description && description !== title) item.appendChild(make("p", "", description));
      var due = String(task.dueDate || "").trim();
      if (due) {
        var meta = make("div", "pub-meta");
        meta.appendChild(make("span", "pub-pill", format(c.due, formatDate(due))));
        item.appendChild(meta);
      }
      target.appendChild(item);
    });
  }

  function renderTasks(profile) {
    renderTaskList(byId("pubCompleted"), profile.completedTasks || [], true);
    renderTaskList(byId("pubPending"), profile.pendingTasks || [], false);
  }

  function renderBadges(profile) {
    var target = byId("pubBadges");
    clear(target);
    var badges = profile.badges || [];
    if (!badges.length) {
      target.appendChild(make("p", "pub-empty", c.noBadges));
      return;
    }
    badges.forEach(function (badge) { target.appendChild(make("span", "pub-badge", badge)); });
  }

  function findGroup(groupId) {
    if (!currentProfile || !groupId) return null;
    return (currentProfile.groups || []).find(function (group) { return group.id === groupId; }) || null;
  }

  function groupsSignature(profile) {
    return JSON.stringify((profile.groups || []).map(function (group) {
      return [group.id, group.name, group.subject, group.description, group.memberCount, group.messagesShared === true, Math.max(0, Number(group.unreadCount) || 0), group.lastReadMessageId || "", group.id === activeGroupId];
    }));
  }

  function messagesSignature(profile) {
    var group = (profile.groups || []).find(function (item) { return item.id === activeGroupId; });
    return JSON.stringify([activeGroupId, group ? (group.messages || []).map(function (message) {
      return [message.id, message.author, message.body, message.timestamp];
    }) : []]);
  }

  function renderGroups(profile) {
    var target = byId("pubGroups");
    clear(target);
    var groups = profile.groups || [];
    if (!groups.length) {
      target.appendChild(make("p", "pub-empty", c.noGroups));
      return;
    }
    groups.forEach(function (group) {
      var isActive = Boolean(group.id) && group.id === activeGroupId;
      var item = make("button", "pub-item pub-group-button" + (isActive ? " active" : ""));
      item.type = "button";
      if (group.id) item.setAttribute("data-group-id", group.id);
      if (isActive) item.setAttribute("aria-current", "true");
      item.setAttribute("aria-label", format(c.openGroup, String(group.name || "").trim() || c.fallbackName));
      var head = make("span", "pub-group-head");
      var titleRow = make("span", "pub-group-title-row");
      titleRow.appendChild(make("strong", "", String(group.name || "").trim() || c.fallbackName));
      var unread = Math.max(0, Number(group.unreadCount) || 0);
      if (unread > 0) {
        var badge = make("span", "pub-unread-badge", unread > 99 ? "99+" : String(unread));
        badge.setAttribute("aria-label", format(c.unread, unread));
        badge.title = format(c.unread, unread);
        titleRow.appendChild(badge);
      }
      head.appendChild(titleRow);
      head.appendChild(make("span", "pub-pill" + (group.messagesShared ? " accent" : " muted"), group.messagesShared ? c.publicChat : c.privateChat));
      if (String(group.subject || "").trim()) head.appendChild(make("span", "pub-pill", group.subject));
      if (Number(group.memberCount) > 0) head.appendChild(make("span", "pub-pill", format(c.members, group.memberCount)));
      item.appendChild(head);
      var description = String(group.description || "").trim();
      if (description) item.appendChild(make("span", "pub-group-desc", description));
      item.addEventListener("click", function () { openGroup(group.id); });
      target.appendChild(item);
    });
  }

  function buildReplyForm(group, draft, errorText) {
    var form = make("form", "pub-reply-form");
    form.setAttribute("data-pub-reply", group.id);
    var input = document.createElement("input");
    input.name = "message";
    input.type = "text";
    input.maxLength = 2000;
    input.required = true;
    input.autocomplete = "off";
    input.placeholder = format(c.replyPlaceholder, String(currentProfile && currentProfile.name || "").trim() || c.fallbackName);
    input.value = draft || "";
    var button = document.createElement("button");
    button.type = "submit";
    button.textContent = sendInFlightGroupId === group.id ? c.sending : c.send;
    button.disabled = sendInFlightGroupId === group.id;
    form.appendChild(input);
    form.appendChild(button);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      sendGroupMessage(group.id, form);
    });
    var wrapper = make("div", "pub-reply-wrap");
    wrapper.appendChild(form);
    if (errorText) wrapper.appendChild(make("p", "pub-reply-error", errorText));
    return wrapper;
  }

  async function sendGroupMessage(groupId, form) {
    if (!pollToken || !groupId || sendInFlightGroupId) return;
    var input = form.elements.message;
    var body = String(input.value || "").trim();
    if (!body) return;
    sendInFlightGroupId = groupId;
    var button = form.querySelector("button[type=submit]");
    var errorNode = form.parentNode.querySelector(".pub-reply-error");
    if (errorNode) errorNode.remove();
    if (button) { button.disabled = true; button.textContent = c.sending; }
    try {
      var response = await fetch("/api/public/profile/" + encodeURIComponent(pollToken) + "/messages", {
        method: "POST",
        cache: "no-store",
        credentials: "omit",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ groupId: groupId, body: body })
      });
      if (!response.ok) throw new Error("message request failed: " + response.status);
      input.value = "";
      await refreshPublicData();
    } catch (error) {
      if (form.parentNode && !form.parentNode.querySelector(".pub-reply-error")) {
        form.parentNode.appendChild(make("p", "pub-reply-error", c.replyError));
      }
    } finally {
      sendInFlightGroupId = "";
      if (button && button.isConnected) { button.disabled = false; button.textContent = c.send; }
    }
  }

  function renderMessages(profile, preserveScroll) {
    var target = byId("pubMessages");
    var previousList = target.querySelector(".pub-message-scroll");
    var previousInput = target.querySelector(".pub-reply-form input[name=message]");
    var previousScroll = preserveScroll && previousList ? previousList.scrollTop : 0;
    var previousDraft = previousInput ? previousInput.value : "";
    var previousErrorNode = target.querySelector(".pub-reply-error");
    var previousError = previousErrorNode ? previousErrorNode.textContent : "";
    clear(target);
    var groups = profile.groups || [];
    if (!groups.length) {
      empty(target, c.noMessages);
      return;
    }
    var group = groups.find(function (item) { return Boolean(activeGroupId) && item.id === activeGroupId; });
    if (!group) {
      empty(target, c.selectGroup);
      return;
    }
    var block = make("article", "pub-item pub-message-group-card");
    block.appendChild(make("p", "pub-message-group", group.name || c.fallbackName));
    var messages = group.messages || [];
    var list = make("div", "pub-message-list pub-message-scroll");
    if (!messages.length) {
      list.appendChild(make("p", "pub-empty", c.noGroupMessages));
    } else {
      messages.forEach(function (message) {
        var row = make("div", "pub-message");
        var head = make("div", "pub-message-head");
        head.appendChild(make("strong", "", message.author || c.fallbackName));
        row.appendChild(head);
        row.appendChild(make("p", "", message.body || ""));
        var timestamp = String(message.timestamp || "").trim();
        var label = formatDate(timestamp);
        if (label) {
          var time = make("time", "pub-message-time", label);
          if (!isNaN(new Date(timestamp).getTime())) time.setAttribute("datetime", timestamp);
          row.appendChild(time);
        }
        list.appendChild(row);
      });
    }
    block.appendChild(list);
    block.appendChild(buildReplyForm(group, previousDraft, previousError));
    target.appendChild(block);
    list.scrollTop = preserveScroll ? previousScroll : list.scrollHeight;
  }

  function setGroupUnread(groupId, unread, lastReadMessageId) {
    var group = findGroup(groupId);
    if (!group) return;
    group.unreadCount = Math.max(0, Number(unread) || 0);
    if (lastReadMessageId !== undefined) group.lastReadMessageId = lastReadMessageId;
  }

  function markGroupRead(groupId) {
    if (!pollToken || !groupId || readInFlightGroups[groupId]) return Promise.resolve();
    var group = findGroup(groupId);
    if (!group) return Promise.resolve();
    var messages = group.messages || [];
    var lastId = messages.length ? String(messages[messages.length - 1].id || "") : "";
    if (group.lastReadMessageId === lastId && Number(group.unreadCount) === 0) return Promise.resolve();

    readInFlightGroups[groupId] = true;
    setGroupUnread(groupId, 0);
    renderGroups(currentProfile);
    lastGroupsSignature = groupsSignature(currentProfile);

    pendingRead = pendingRead.then(function () {
      return fetch("/api/public/profile/" + encodeURIComponent(pollToken) + "/read", {
        method: "POST",
        cache: "no-store",
        credentials: "omit",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ groupId: groupId, messageId: lastId })
      });
    }).then(function (response) {
      if (!response.ok) throw new Error("read request failed: " + response.status);
      return response.json();
    }).then(function (result) {
      setGroupUnread(groupId, result.unreadCount, result.lastReadMessageId || "");
      renderGroups(currentProfile);
      lastGroupsSignature = groupsSignature(currentProfile);
    }).catch(function () {
      // Restore the server's read position on the next poll if the update failed.
    }).then(function () {
      delete readInFlightGroups[groupId];
    });
    return pendingRead;
  }

  function openGroup(groupId) {
    if (!groupId || !findGroup(groupId)) return;
    activeGroupId = groupId;
    renderGroups(currentProfile);
    renderMessages(currentProfile, false);
    lastGroupsSignature = groupsSignature(currentProfile);
    lastMessagesSignature = messagesSignature(currentProfile);
    markGroupRead(groupId);
  }

  // Polls every 3 seconds while visible so both the group list (unread badges)
  // and the currently open chat stay fresh. Hidden tabs do not send requests.
  async function refreshPublicData() {
    if (!pollToken || document.visibilityState !== "visible" || refreshInFlight) return;
    refreshInFlight = true;
    try {
      await pendingRead.catch(function () {});
      var response = await fetch("/api/public/profile/" + encodeURIComponent(pollToken), {
        cache: "no-store",
        credentials: "omit",
        headers: { Accept: "application/json" }
      });
      if (!response.ok) return;
      var result = await response.json();
      var profile = result && result.profile;
      if (!profile || typeof profile !== "object" || !Array.isArray(profile.groups)) return;
      currentProfile = profile;
      if (activeGroupId && !profile.groups.some(function (group) { return group.id === activeGroupId; })) {
        activeGroupId = "";
      }
      var nextGroups = groupsSignature(profile);
      if (nextGroups !== lastGroupsSignature) {
        lastGroupsSignature = nextGroups;
        renderGroups(profile);
      }
      var nextMessages = messagesSignature(profile);
      if (nextMessages !== lastMessagesSignature) {
        lastMessagesSignature = nextMessages;
        renderMessages(profile, true);
      }
      if (activeGroupId) {
        var open = profile.groups.find(function (group) { return group.id === activeGroupId; });
        var messages = open && open.messages ? open.messages : [];
        var lastId = messages.length ? String(messages[messages.length - 1].id || "") : "";
        if (lastId && lastId !== open.lastReadMessageId) markGroupRead(activeGroupId);
      }
    } catch (error) {
      // Keep the last rendered messages on screen if a refresh fails.
    } finally {
      refreshInFlight = false;
    }
  }

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  function startPolling() {
    if (!pollTimer && document.visibilityState === "visible") {
      pollTimer = setInterval(refreshPublicData, POLL_INTERVAL_MS);
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") {
      startPolling();
      refreshPublicData();
    } else {
      stopPolling();
    }
  });

  function showError() {
    var status = byId("pubStatus");
    status.textContent = c.error;
    status.classList.remove("hidden");
    status.classList.add("error");
    byId("pubTabs").hidden = true;
    byId("pubSections").hidden = true;
  }

  async function load() {
    applyCopy();
    var status = byId("pubStatus");
    status.textContent = c.loading;
    var match = location.pathname.match(/\/u\/([A-Za-z0-9_-]{32})\/?$/);
    if (!match) {
      showError();
      return;
    }
    pollToken = match[1];
    try {
      var response = await fetch("/api/public/profile/" + encodeURIComponent(match[1]), {
        cache: "no-store",
        credentials: "omit",
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error("public profile request failed: " + response.status);
      var result = await response.json();
      var profile = result && result.profile;
      if (!profile || typeof profile !== "object" || !Array.isArray(profile.groups)) throw new Error("missing public profile payload");
      currentProfile = profile;
      renderHero(profile);
      renderTasks(profile);
      renderBadges(profile);
      renderGroups(profile);
      renderMessages(profile, false);
      lastGroupsSignature = groupsSignature(profile);
      lastMessagesSignature = messagesSignature(profile);
      status.hidden = true;
      byId("pubTabs").hidden = false;
      byId("pubSections").hidden = false;
      startPolling();
    } catch (error) {
      pollToken = "";
      showError();
    }
  }

  load();
})();
