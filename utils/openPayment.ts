import type { CheckoutResult } from "@/api/types";

/**
 * Sends the customer to the payment page. When the backend passes the goods of the order to Robokassa
 * (for its receipt), the request is a POST form: as a GET link it may exceed the URL length limit.
 * Returns false when the payment has neither a form nor a link.
 */
export function openPayment(payment: CheckoutResult["payment"]) {
  if (payment.confirmationForm) {
    const form = document.createElement("form");
    form.method = "POST";
    form.action = payment.confirmationForm.action;
    form.hidden = true;
    for (const [name, value] of Object.entries(payment.confirmationForm.fields)) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.append(input);
    }
    document.body.append(form);
    form.submit();
    return true;
  }
  if (!payment.confirmationUrl) return false;
  window.location.assign(payment.confirmationUrl);
  return true;
}
