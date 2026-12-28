// Shop emails (simracingmatch.com/prints/ and goodfellassimracing.nl/shop/). This block lives in the worker mailsync, before "const WERK";
// that worker owns the mailboxes. Route in WERK.verzoek, only reachable through a service binding:
//   if (u.hostname === "assistent.intern" && u.pathname === "/shop-mail" && req.method === "POST") return shopMail(req, env);
// Uses from mailsync: b64, wrap76, msHtmlNaarTekst, smtpVerstuur. Texts and retries: worker/prints/src/mail.js + index.js.
const SHOP_VAN = { gf: ["GoodFellas shop", "info@goodfellassimracing.nl", "PW_GOODFELLAS"], srm: ["SimracingMatch shop", "partners@matchcheck.nl", "PW_PARTNERS"] };
async function shopMail(req, env) {
  const antw = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
  let d; try { d = await req.json(); } catch (e) { return antw({ fout: "ongeldig" }, 400); }
  const van = SHOP_VAN[d.van]; if (!van) return antw({ fout: "van" }, 422);
  const pw = env[van[2]] || env.MAIL_PW; if (!pw) return antw({ fout: "geen wachtwoord" }, 500);
  const adres = /^[^\s@<>,;:"\\]+@[^\s@<>,;:"\\]+\.[a-z]{2,}$/i, aan = d.aan === undefined ? van[1] : String(d.aan), terug = String(d.antwoordAan || van[1]);
  const pdfNaam = String(d.pdfNaam || ""), onderwerp = String(d.onderwerp || "").replace(/[\r\n]+/g, " ").slice(0, 200);
  if (!adres.test(aan) || !adres.test(terug) || !onderwerp || !d.html || (d.pdf && !/^[a-z0-9-]+\.pdf$/.test(pdfNaam))) return antw({ fout: "velden" }, 422);
  const alt = "=_sa_" + crypto.randomUUID().replace(/-/g, ""), mix = "=_sm_" + crypto.randomUUID().replace(/-/g, ""), dom = van[1].split("@")[1];
  const deel = (type, s) => `--${alt}\r\nContent-Type: ${type}; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${wrap76(b64(s))}`;
  const kop = [`From: =?UTF-8?B?${b64(van[0])}?= <${van[1]}>`, `To: <${aan}>`, `Reply-To: <${terug}>`, `Subject: =?UTF-8?B?${b64(onderwerp)}?=`, `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`, `Message-ID: <shop-${crypto.randomUUID()}@${dom}>`, "MIME-Version: 1.0", `Content-Type: multipart/mixed; boundary="${mix}"`];
  const bijlage = d.pdf ? `--${mix}\r\nContent-Type: application/pdf; name="${pdfNaam}"\r\nContent-Disposition: attachment; filename="${pdfNaam}"\r\nContent-Transfer-Encoding: base64\r\n\r\n${wrap76(String(d.pdf))}` : "";
  const body = `--${mix}\r\nContent-Type: multipart/alternative; boundary="${alt}"\r\n\r\n${deel("text/plain", msHtmlNaarTekst(d.html))}${deel("text/html", String(d.html))}--${alt}--\r\n${bijlage}--${mix}--\r\n`;
  try { await smtpVerstuur(van[1], pw, van[1], [aan], new TextEncoder().encode(kop.join("\r\n") + "\r\n\r\n" + body)); return antw({ ok: true }); }
  catch (e) { return antw({ fout: String(e.message || e).slice(0, 200) }, 502); }
}
