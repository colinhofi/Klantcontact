import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/submit", async (req, res) => {
  try {
    const data = req.body;

    console.log("DATA ONTVANGEN:");
    console.log(data);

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
            // address1: data.address, (optioneel)
          },
        }),
      }
    );

    // 👉 betere error handling
    if (!response.ok) {
      const errorText = await response.text();
      console.log("MONEYBIRD ERROR RAW:");
      console.log(errorText);

      return res.status(400).json({
        status: "error",
        message: errorText,
      });
    }

    const result = await response.json();

    console.log("MONEYBIRD RESPONSE:");
    console.log(result);

    res.json({
      status: "ok",
      message: "Contact verzonden",
      moneybird: result,
    });

  } catch (err) {
    console.error("ERROR:");
    console.error(err);

    res.status(500).json({
      status: "error",
      message: "Er ging iets mis",
    });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server draait op poort ${port}`);
});