import fetch from "node-fetch";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ status: "error", error: "Method not allowed" });
  }

  const data = req.body;
  if (!data || !data.firstName || !data.lastName || !data.email || !data.phone) {
    return res.status(400).json({ status: "error", error: "Vul alle verplichte velden in." });
  }

  try {
    const response = await fetch(
      "https://moneybird.com/api/v2/247057690563446625/contacts",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + process.env.MONEYBIRD_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contact: {
            firstname: data.firstName,
            lastname: data.lastName,
            email: data.email,
            phone: data.phone,
            address1: data.address,
          },
        }),
      }
    );

    const text = await response.text();
    let result;
    try {
      result = JSON.parse(text);
    } catch {
      result = text;
    }

    if (!response.ok) {
      console.error("MONEYBIRD ERROR RAW:", text);
      return res.status(response.status).json({
        status: "error",
        error: result?.error ?? text ?? "Moneybird returned an error.",
      });
    }

    return res.status(200).json({
      status: "ok",
      message: "Contact verzonden",
      moneybird: result,
    });
  } catch (err) {
    console.error("ERROR:", err);
    return res.status(500).json({ status: "error", error: err.message || "Er ging iets mis." });
  }
}
