// =============================================
// livechat.js - Live Chat widget (IML465)
// Used by: every page (index, about, services, gallery, contact)
//
// What it does:
//  1. Shows a chat button at the bottom-right of every page.
//  2. Shows "Online" / "Offline" using the library's real opening hours
//     (Malaysia time).
//  3. A virtual librarian answers common questions straight away
//     (hours, membership, borrowing, rooms, Wi-Fi, e-books, location...).
//  4. "Talk to a librarian" hands the chat to a real staff member through
//     Tawk.to, if TAWK_TO_LINK below is filled in.
//  5. The conversation is kept while the visitor moves between pages.
// =============================================

(function () {
  "use strict";

  // ---------- Settings ----------
  // Optional: paste your Tawk.to "Direct Chat Link" here
  // (Tawk.to dashboard > Administration > Chat Widget > Direct Chat Link)
  // Example: "https://tawk.to/chat/1234567890abcdef/1abcdefgh"
  const TAWK_TO_LINK = "https://tawk.to/chat/6b28013e6b736e44035bcca4/1kaa49o3i";

  const LIBRARY = {
    phone: "03-1234 5678",
    email: "info@desamutiara.my",
    address: "123 Lorong Ilmu, Petaling Jaya, Selangor"
  };

  // Opening hours. Day numbers: 0 = Sunday ... 6 = Saturday. null = closed.
  const HOURS = {
    0: [10, 16], // Sunday 10 AM - 4 PM
    1: null,     // Monday closed
    2: [9, 18],  // Tuesday 9 AM - 6 PM
    3: [9, 18],
    4: [9, 18],
    5: [9, 18],  // Friday
    6: [9, 17]   // Saturday 9 AM - 5 PM
  };

  const STORAGE_KEY = "dmlChatHistory";

  // ---------- Answers from the virtual librarian ----------
  // Each topic has keywords (English + Malay) and an answer.
  const TOPICS = [
    {
      keys: ["hour", "open", "close", "time", "today", "sunday", "monday", "saturday", "waktu", "buka", "tutup", "jam"],
      answer:
        "Our opening hours:<br>" +
        "• Monday: <strong>Closed</strong><br>" +
        "• Tuesday – Friday: 9:00 AM – 6:00 PM<br>" +
        "• Saturday: 9:00 AM – 5:00 PM<br>" +
        "• Sunday: 10:00 AM – 4:00 PM<br>" +
        "We are closed on public holidays. <a href='services.html#hours'>See full details</a>."
    },
    {
      keys: ["member", "join", "register", "sign up", "fee", "price", "cost", "package", "ahli", "daftar", "yuran", "harga"],
      answer:
        "Yearly membership packages:<br>" +
        "• Kids (under 12): <strong>Free</strong> – 2 books, 14 days<br>" +
        "• Student: <strong>RM 5</strong> – 4 books, 14 days<br>" +
        "• Adult: <strong>RM 10</strong> – 5 books, 21 days<br>" +
        "• Family: <strong>RM 20</strong> – 10 books, 21 days<br>" +
        "You can <a href='contact.html'>register online here</a>."
    },
    {
      keys: ["late", "fine", "overdue", "denda", "lewat", "lost", "damage", "hilang", "rosak"],
      answer:
        "Late returns are charged <strong>RM 0.20 per book per day</strong>. " +
        "Lost or damaged books must be replaced or paid for."
    },
    {
      keys: ["renew", "extend", "sambung", "lanjut"],
      answer:
        "Each item can be renewed <strong>once</strong>, as long as no one else has reserved it. " +
        "Just bring it to the counter or ask a librarian."
    },
    {
      keys: ["borrow", "loan", "lend", "how many book", "pinjam"],
      answer:
        "Bring your membership card every time you borrow. How many books you can take " +
        "depends on your package (2 to 10 books, for 14 or 21 days). " +
        "<a href='services.html#hours'>Borrowing rules</a>."
    },
    {
      keys: ["room", "study", "discussion", "book a room", "quiet", "bilik", "belajar", "perbincangan"],
      answer:
        "Study spaces:<br>" +
        "• Quiet Study Area – 40 seats, walk-in<br>" +
        "• Discussion Room A – 6 people, whiteboard & TV<br>" +
        "• Discussion Room B – 10 people, whiteboard & projector<br>" +
        "• Kids' Reading Corner – 15 children, walk-in<br>" +
        "Discussion rooms can be booked for 2 hours at the counter or by calling " + LIBRARY.phone + "."
    },
    {
      keys: ["wifi", "wi-fi", "internet", "password"],
      answer:
        "Free Wi-Fi for members: connect to <strong>DesaMutiara_Member</strong> " +
        "and log in with your membership number."
    },
    {
      keys: ["ebook", "e-book", "digital", "online", "database", "journal", "audiobook"],
      answer:
        "Members can borrow e-books and audiobooks 24/7 and use online journals, newspapers " +
        "and research databases for free. <a href='services.html#digital'>Digital resources</a>."
    },
    {
      keys: ["print", "computer", "pc", "cetak", "komputer"],
      answer: "We have 12 public computers. Printing costs <strong>RM 0.10 per page</strong>."
    },
    {
      keys: ["program", "event", "activity", "storytelling", "workshop", "book club", "kids", "children", "aktiviti", "kanak"],
      answer:
        "Our community programmes include weekly kids' storytelling, digital literacy workshops " +
        "and book clubs. See photos in our <a href='gallery.html'>Gallery</a>."
    },
    {
      keys: ["where", "location", "address", "direction", "map", "parking", "lokasi", "alamat", "mana"],
      answer:
        "We are at <strong>" + LIBRARY.address + "</strong>. " +
        "There is a map on our <a href='contact.html'>Contact page</a>."
    },
    {
      keys: ["contact", "phone", "call", "email", "number", "hubungi", "telefon"],
      answer:
        "Phone: <strong>" + LIBRARY.phone + "</strong><br>" +
        "Email: <a href='mailto:" + LIBRARY.email + "'>" + LIBRARY.email + "</a>"
    },
    {
      keys: ["about", "history", "who are", "tentang"],
      answer: "Learn more about us on the <a href='about.html'>About Us page</a>."
    },
    {
      keys: ["thank", "thanks", "terima kasih", "tq"],
      answer: "You're welcome! Is there anything else I can help you with?"
    },
    {
      keys: ["hello", "hi", "hai", "hey", "salam", "assalamualaikum", "good morning", "selamat"],
      answer: "Hello! 👋 How can I help you today?"
    }
  ];

  const QUICK_REPLIES = [
    "Opening hours",
    "Membership fees",
    "Book a study room",
    "Late fees",
    "Location",
    "Talk to a librarian"
  ];

  // ---------- Helpers ----------

  // Current time in Malaysia, whatever the visitor's computer is set to
  function malaysiaNow() {
    const text = new Date().toLocaleString("en-US", { timeZone: "Asia/Kuala_Lumpur" });
    return new Date(text);
  }

  function isOpenNow() {
    const now = malaysiaNow();
    const today = HOURS[now.getDay()];
    if (!today) return false;
    const hour = now.getHours() + now.getMinutes() / 60;
    return hour >= today[0] && hour < today[1];
  }

  function clockTime() {
    return new Date().toLocaleTimeString("en-MY", { hour: "numeric", minute: "2-digit" });
  }

  // Turn what the user typed into safe text (no HTML runs)
  function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function loadHistory() {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory(list) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(-40)));
    } catch (e) {
      /* storage not available: chat still works on this page */
    }
  }

  // ---------- Build the widget ----------
  const chatIcon =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.5 3.4 6L4.5 21l4.3-2.3c1 .3 2.1.4 3.2.4 5.5 0 10-3.6 10-8s-4.5-8-10-8z"/></svg>';
  const sendIcon =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 20.5 21 12 3 3.5 3 10l12 2-12 2z"/></svg>';

  const launcher = document.createElement("button");
  launcher.className = "lc-launcher";
  launcher.type = "button";
  launcher.setAttribute("aria-label", "Open live chat");
  launcher.innerHTML = chatIcon + '<span class="lc-badge"></span>';

  const panel = document.createElement("section");
  panel.className = "lc-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Live chat with Desa Mutiara Library");
  panel.innerHTML =
    '<div class="lc-header">' +
    '  <div class="lc-avatar">📚</div>' +
    '  <div>' +
    '    <div class="lc-title">Desa Mutiara Library</div>' +
    '    <div class="lc-status"><span class="lc-dot"></span><span class="lc-status-text"></span></div>' +
    "  </div>" +
    '  <button type="button" class="lc-close" aria-label="Close chat">&times;</button>' +
    "</div>" +
    '<div class="lc-body" aria-live="polite"></div>' +
    '<div class="lc-quick"></div>' +
    '<form class="lc-form" autocomplete="off">' +
    '  <input class="lc-input" type="text" maxlength="300" placeholder="Type your question..." aria-label="Type your message">' +
    '  <button class="lc-send" type="submit" aria-label="Send">' + sendIcon + "</button>" +
    "</form>";

  document.body.appendChild(panel);
  document.body.appendChild(launcher);

  const body = panel.querySelector(".lc-body");
  const quick = panel.querySelector(".lc-quick");
  const form = panel.querySelector(".lc-form");
  const input = panel.querySelector(".lc-input");
  const dot = panel.querySelector(".lc-dot");
  const statusText = panel.querySelector(".lc-status-text");
  const badge = launcher.querySelector(".lc-badge");

  let history = loadHistory();

  // Online / offline label
  function updateStatus() {
    const open = isOpenNow();
    dot.classList.toggle("lc-online", open);
    statusText.textContent = open ? "Online – librarians available" : "Offline – virtual librarian only";
  }

  // Add one message bubble to the screen
  function showMessage(from, html, time) {
    const bubble = document.createElement("div");
    bubble.className = "lc-msg " + (from === "user" ? "lc-user" : "lc-bot");
    bubble.innerHTML = html + '<span class="lc-time">' + time + "</span>";
    body.appendChild(bubble);
    body.scrollTop = body.scrollHeight;
  }

  // Add a message and remember it for other pages
  function addMessage(from, html) {
    const time = clockTime();
    showMessage(from, html, time);
    history.push({ from: from, html: html, time: time });
    saveHistory(history);
  }

  // Show "typing..." then the bot's reply
  function botReply(html) {
    const typing = document.createElement("div");
    typing.className = "lc-msg lc-bot lc-typing";
    typing.innerHTML = "<span></span><span></span><span></span>";
    body.appendChild(typing);
    body.scrollTop = body.scrollHeight;

    const delay = 600 + Math.min(html.length * 4, 900);
    setTimeout(function () {
      typing.remove();
      addMessage("bot", html);
    }, delay);
  }

  // Hand over to a real librarian
  function talkToLibrarian() {
    if (TAWK_TO_LINK) {
      botReply(
        "Connecting you to a librarian... " +
        "<a href='" + TAWK_TO_LINK + "' target='_blank' rel='noopener'>Open the live chat with our staff</a>."
      );
      window.open(TAWK_TO_LINK, "_blank", "noopener");
      return;
    }
    if (isOpenNow()) {
      botReply(
        "Our librarians are on duty now. Call us at <strong>" + LIBRARY.phone + "</strong> " +
        "or email <a href='mailto:" + LIBRARY.email + "'>" + LIBRARY.email + "</a> and we'll reply quickly."
      );
    } else {
      botReply(
        "Our librarians are offline right now. Leave your question on the " +
        "<a href='contact.html'>Contact page</a> and we'll reply within 2 working days."
      );
    }
  }

  // Find the best answer for what the user typed
  function findAnswer(text) {
    const words = text.toLowerCase();
    if (/librarian|staff|human|person|agent|pustakawan|orang|admin/.test(words)) return null;

    let best = null;
    let bestScore = 0;
    TOPICS.forEach(function (topic) {
      let score = 0;
      topic.keys.forEach(function (key) {
        // short keys (hi, tq, pc) must match a whole word
        const pattern = key.length <= 3 ? new RegExp("\\b" + key + "\\b") : null;
        if (pattern ? pattern.test(words) : words.indexOf(key) !== -1) score += key.length;
      });
      if (score > bestScore) {
        bestScore = score;
        best = topic;
      }
    });
    return best ? best.answer : "";
  }

  function handleUserMessage(text) {
    text = text.trim();
    if (!text) return;
    badge.style.display = "none";
    addMessage("user", escapeHTML(text));

    const answer = findAnswer(text);
    if (answer === null) {
      talkToLibrarian();
    } else if (answer) {
      botReply(answer);
    } else {
      botReply(
        "Sorry, I'm not sure about that one. 🤔 You can pick a topic below, " +
        "or choose <strong>Talk to a librarian</strong> to reach our staff."
      );
    }
  }

  // Quick-reply buttons
  QUICK_REPLIES.forEach(function (label) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "lc-chip";
    chip.textContent = label;
    chip.addEventListener("click", function () {
      handleUserMessage(label);
    });
    quick.appendChild(chip);
  });

  // Open / close
  function openChat() {
    panel.classList.add("lc-open");
    launcher.setAttribute("aria-label", "Close live chat");
    badge.style.display = "none";
    updateStatus();
    if (history.length === 0) {
      addMessage(
        "bot",
        "Hi there! 👋 I'm the Desa Mutiara virtual librarian. Ask me about opening hours, " +
        "membership, borrowing, study rooms or anything else."
      );
    }
    setTimeout(function () { input.focus(); }, 200);
  }

  function closeChat() {
    panel.classList.remove("lc-open");
    launcher.setAttribute("aria-label", "Open live chat");
    launcher.focus();
  }

  launcher.addEventListener("click", function () {
    panel.classList.contains("lc-open") ? closeChat() : openChat();
  });
  panel.querySelector(".lc-close").addEventListener("click", closeChat);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("lc-open")) closeChat();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    handleUserMessage(input.value);
    input.value = "";
  });

  // Show earlier messages when moving to another page
  history.forEach(function (m) { showMessage(m.from, m.html, m.time); });
  if (history.length > 0) badge.style.display = "none";

  updateStatus();
  setInterval(updateStatus, 60000);
})();
