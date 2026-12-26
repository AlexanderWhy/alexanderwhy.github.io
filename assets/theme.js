(function () {
  var root = document.documentElement;
  var KEY = "theme";
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function stored() {
    try {
      var value = localStorage.getItem(KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch (e) {
      return null;
    }
  }
  function systemDark() {
    return !!(mq && mq.matches);
  }
  function apply(theme) {
    root.setAttribute("data-theme", theme);
  }
  function current() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  apply(stored() || (systemDark() ? "dark" : "light"));

  var icon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var moon = icon + '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var sun = icon + '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

  function paint(button) {
    var dark = current() === "dark";
    button.innerHTML = dark ? sun : moon;
    button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    button.setAttribute("title", dark ? "Switch to light mode" : "Switch to dark mode");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var button = document.querySelector(".theme-toggle");
    if (button) {
      button.hidden = false;
      paint(button);
      button.addEventListener("click", function () {
        var next = current() === "dark" ? "light" : "dark";
        apply(next);
        try { localStorage.setItem(KEY, next); } catch (e) {}
        paint(button);
      });
      if (mq && mq.addEventListener) {
        mq.addEventListener("change", function (e) {
          if (!stored()) {
            apply(e.matches ? "dark" : "light");
            paint(button);
          }
        });
      }
    }

    document.querySelectorAll("[data-copy]").forEach(function (btn) {
      var label = btn.querySelector(".copy-label");
      var original = label ? label.textContent : btn.textContent;
      var timer;
      btn.addEventListener("click", function () {
        var text = btn.getAttribute("data-copy");
        function confirm() {
          btn.classList.add("is-copied");
          if (label) label.textContent = "Copied";
          clearTimeout(timer);
          timer = setTimeout(function () {
            btn.classList.remove("is-copied");
            if (label) label.textContent = original;
          }, 1800);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(confirm, function () {});
        } else {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); confirm(); } catch (e) {}
          document.body.removeChild(ta);
        }
      });
    });
  });
})();
