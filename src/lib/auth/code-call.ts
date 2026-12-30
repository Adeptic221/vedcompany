export type CodeCallResult =
  | { ok: true; code: string }
  | { ok: false; error: string };

type CodeCallResponse = {
  status?: string;
  status_code?: number;
  status_text?: string;
  code?: string | number;
};

function isPublicIp(ip: string): boolean {
  if (!ip || ip === "unknown") return false;
  if (ip === "::1" || ip.startsWith("127.")) return false;
  if (ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("169.254.")) return false;
  const m = ip.match(/^172\.(\d+)\./);
  if (m) {
    const n = Number(m[1]);
    if (n >= 16 && n <= 31) return false;
  }
  return true;
}

/** Звонок SMS.ru: код — последние 4 цифры номера, с которого звонят клиенту. */
export async function requestCodeCall(
  phone: string,
  ip: string
): Promise<CodeCallResult> {
  const apiId = process.env.SMS_RU_API_ID?.trim();
  if (!apiId) {
    return { ok: false, error: "Звонок не настроен (SMS_RU_API_ID)" };
  }

  const body = new URLSearchParams();
  body.set("api_id", apiId);
  body.set("phone", phone.replace(/\D/g, ""));
  body.set("ip", isPublicIp(ip) ? ip : "-1");

  try {
    const res = await fetch("https://sms.ru/code/call", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    });
    const data = (await res.json()) as CodeCallResponse;
    const code = String(data.code ?? "").replace(/\D/g, "");
    if (data.status === "OK" && code.length === 4) {
      return { ok: true, code };
    }
    return {
      ok: false,
      error: data.status_text || "Не удалось выполнить звонок",
    };
  } catch (err) {
    console.error("[code-call] SMS.ru failed:", err);
    return { ok: false, error: "Не удалось выполнить звонок" };
  }
}
