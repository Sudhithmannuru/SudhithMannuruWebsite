export type ContactResult = "sent" | "activation";

export async function sendContactMessage(payload: {
  name: string;
  email: string;
  message: string;
  website?: string;
}): Promise<ContactResult> {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: payload.name,
      email: payload.email,
      message: payload.message,
      website: payload.website ?? "",
    }),
  });

  const result = (await response.json().catch(() => null)) as {
    ok?: boolean;
    activation?: boolean;
    error?: string;
  } | null;

  if (response.status === 429) {
    throw new Error("Too many messages. Please wait a few minutes and try again.");
  }

  if (!response.ok || !result?.ok) {
    throw new Error(
      result?.error || "The message could not be sent. Try emailing me directly.",
    );
  }

  return result.activation ? "activation" : "sent";
}
