// Launch waitlist: sends the email to the Brevo list "Traversal launch waitlist" and answers in place.
(function () {
  "use strict";

  function setStatus(form, text, isError) {
    var status = form.querySelector("[data-notify-status]");
    if (!status) return;
    status.textContent = text;
    status.classList.toggle("is-error", !!isError);
  }

  function handleSubmit(event) {
    var form = event.target;
    if (!form.matches || !form.matches("form[data-notify]")) return;
    event.preventDefault();
    var email = form.elements.EMAIL;
    var button = form.querySelector("button[type=submit]");
    if (!email.value || !email.checkValidity()) {
      setStatus(form, "Enter a valid email address, like name@example.com.", true);
      email.focus();
      return;
    }
    button.disabled = true;
    button.textContent = "Adding you…";
    var body = new URLSearchParams(new FormData(form));
    fetch(form.action + "?isAjax=1", { method: "POST", body: body })
      .then(function (r) { return r.json().catch(function () { return { success: r.ok }; }); })
      .then(function (data) {
        if (!data || !data.success) throw new Error("rejected");
        form.classList.add("is-done");
        form.innerHTML = '<p class="notify-done" role="status" tabindex="-1"><strong>You’re on the list.</strong> We’ll email ' +
          email.value.replace(/[<>&"]/g, "") + " when Traversal is on the App Store, and now and then with news and offers.</p>";
        var done = form.querySelector(".notify-done");
        if (done) done.focus();
      })
      .catch(function () {
        button.disabled = false;
        button.textContent = "Notify me";
        setStatus(form, "That didn’t go through. Check your connection and try again, or email hello@usetraversal.app.", true);
      });
  }

  document.addEventListener("submit", handleSubmit);

  // Homepage buttons open the same form in a dialog; without JavaScript they link to /download/#notify.
  document.addEventListener("click", function (event) {
    var opener = event.target.closest && event.target.closest("[data-notify-open]");
    if (opener) {
      var dialog = document.getElementById("notify-dialog");
      if (!dialog || typeof dialog.showModal !== "function") return;
      event.preventDefault();
      dialog.showModal();
      var input = dialog.querySelector("input[type=email]");
      if (input) input.focus();
      return;
    }
    var closer = event.target.closest && event.target.closest("[data-notify-close]");
    if (closer) {
      closer.closest("dialog").close();
      return;
    }
    if (event.target.id === "notify-dialog") event.target.close();
  });
})();
