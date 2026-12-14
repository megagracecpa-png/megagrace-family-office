(function () {
  var site = window.SITE || {};

  // 手機選單
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  btn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "關閉" : "選單";
  });

  // 字型載入後版面高度會變，重新對準網址指定的服務項目（訪客已自行捲動就不動）
  var moved = false;
  ["wheel", "touchmove", "keydown", "mousedown"].forEach(function (ev) {
    addEventListener(ev, function () { moved = true; }, { passive: true, once: true });
  });
  function align() {
    var target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target && !moved) target.scrollIntoView();
  }
  addEventListener("load", function () {
    align();
    if (document.fonts) document.fonts.ready.then(align);
  });

  // 由 config.js 帶入的資料；沒填的保留頁面上的「待補」
  document.querySelectorAll("[data-fill]").forEach(function (el) {
    var v = [].concat(site[el.dataset.fill] || []);
    if (!v.length) return;
    el.parentElement.hidden = false;
    el.textContent = "";
    v.forEach(function (text) {
      var row = document.createElement("div");
      row.style.cssText = "display:block;padding:0;border:0";
      row.textContent = text;
      el.appendChild(row);
    });
  });

  var line = document.getElementById("line-slot");
  if (line && /^https:\/\//.test(site.lineUrl || "")) {
    var a = document.createElement("a");
    a.className = "btn";
    a.href = site.lineUrl;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "加 LINE 詢問";
    line.replaceChildren(a);
    line.hidden = line.previousElementSibling.hidden = false;
  }

  // 預約表單：組成一封信，由訪客自己的郵件軟體寄出
  var form = document.getElementById("book-form");
  if (!form) return;
  var status = document.getElementById("form-status");
  var topic = new URLSearchParams(location.search).get("topic");
  if (topic) {
    Array.prototype.forEach.call(form.topic.options, function (o) {
      if (o.value === topic) form.topic.value = topic;
    });
  }

  function setError(name, msg) {
    document.getElementById("err-" + name).textContent = msg;
    form.elements[name].setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }

  function validate() {
    var digits = form.phone.value.replace(/\D/g, "");
    var mail = form.email.value.trim();
    var checks = [
      ["name", form.name.value.trim() ? "" : "請填寫稱呼。"],
      ["phone", digits.length >= 8 ? "" : "請填寫可以聯絡到您的電話，至少 8 碼。"],
      ["email", !mail || /^\S+@\S+\.\S+$/.test(mail) ? "" : "Email 格式不完整，請再檢查。"],
      ["agree", form.agree.checked ? "" : "請先勾選同意，我們才能用這些資料與您聯絡。"]
    ];
    var bad = checks.filter(function (c) { return !setError(c[0], c[1]); });
    if (bad.length) form.elements[bad[0][0]].focus();
    return !bad.length;
  }

  function message() {
    return [
      "稱呼：" + form.name.value.trim(),
      "電話：" + form.phone.value.trim(),
      "Email：" + (form.email.value.trim() || "未填"),
      "想談的主題：" + form.topic.value,
      "方便聯絡的時間：" + (form.time.value.trim() || "未填"),
      "",
      "目前狀況：",
      form.note.value.trim() || "未填"
    ].join("\r\n");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;
    status.textContent = "已為您開啟郵件軟體，請在信件視窗按下「傳送」，預約才會送達。若沒有跳出視窗，請改按「複製預約內容」。";
    location.href = "mailto:" + site.email +
      "?subject=" + encodeURIComponent("預約諮詢：" + form.topic.value) +
      "&body=" + encodeURIComponent(message());
  });

  document.getElementById("copy-btn").addEventListener("click", function () {
    if (!validate()) return;
    var text = message();
    var ok = function () { status.textContent = "已複製。請貼到 Email 寄至 " + site.email + "。"; };
    var fail = function () { status.textContent = "瀏覽器不允許複製，請直接來電 04-2251-8151 預約。"; };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, fail);
    else fail();
  });
})();
