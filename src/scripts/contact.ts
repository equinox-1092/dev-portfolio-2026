// Contact form: posts to Web3Forms; every message comes from the form's data-* attributes (i18n).
const form = document.getElementById("contact-form") as HTMLFormElement | null;

if (form) {
  const status = form.querySelector<HTMLElement>("[data-status]")!;
  const submit = form.querySelector<HTMLButtonElement>("[data-submit]")!;
  const label = form.querySelector<HTMLElement>("[data-submit-label]")!;
  let sendText = label.textContent;
  let message: string | undefined; // which data-* message is showing

  const show = (type: "success" | "error", name: string) => {
    message = name;
    status.dataset.type = type;
    status.textContent = form.dataset[name]!;
  };

  document.addEventListener("languageswap", () => {
    sendText = label.textContent;
    if (submit.disabled) label.textContent = form.dataset.sending!;
    if (message) status.textContent = form.dataset[message]!;
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    message = undefined;
    status.textContent = "";
    delete status.dataset.type;

    const data = new FormData(form);
    if (!data.get("access_key")) {
      show("error", "notConfigured");
      return;
    }

    submit.disabled = true;
    label.textContent = form.dataset.sending!;
    try {
      const response = await fetch("https://api.web3forms.com/submit", { method: "POST", body: data });
      const result = await response.json();
      if (response.ok && result.success) {
        show("success", "success");
        form.reset();
      } else {
        show("error", "error");
      }
    } catch {
      show("error", "network");
    } finally {
      submit.disabled = false;
      label.textContent = sendText;
    }
  });
}

export {};
