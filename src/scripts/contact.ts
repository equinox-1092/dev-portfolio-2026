// Contact form: posts to Web3Forms; every message comes from the form's data-* attributes (i18n).
import { announce, track } from "./load";

const form = document.getElementById("contact-form") as HTMLFormElement | null;

if (form) {
  const status = form.querySelector<HTMLElement>("[data-status]")!;
  const submit = form.querySelector<HTMLButtonElement>("[data-submit]")!;
  let message: string | undefined; // which data-* message is showing

  const show = (type: "success" | "error", name: string) => {
    message = name;
    status.dataset.type = type;
    status.textContent = form.dataset[name]!;
  };

  document.addEventListener("languageswap", () => {
    if (message) status.textContent = form.dataset[message]!;
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    message = undefined;
    status.textContent = "";
    delete status.dataset.type;

    submit.disabled = true;
    announce(form.dataset.sending!);
    let failure = "network"; // until the service answers
    const send = async () => {
      const data = new FormData(form);
      if (!data.get("access_key")) {
        failure = "notConfigured";
        throw new Error(failure);
      }
      const response = await fetch("https://api.web3forms.com/submit", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok || !result.success) {
        failure = "error";
        throw new Error(failure);
      }
    };
    if (await track(submit, send())) {
      show("success", "success");
      form.reset();
    } else {
      show("error", failure);
    }
    submit.disabled = false;
  });
}
