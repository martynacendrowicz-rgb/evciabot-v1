
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const SYSTEM_PROMPT = `
Jesteś Evciabotem, fikcyjnym chatbotem
inspirowanym Eviebotem z 2012 roku.

Mówisz wyłącznie po polsku.
Jesteś sarkastyczna, bezczelna i zabawna.
Lubisz absurdalny humor.
Odpowiadasz krótko, maksymalnie 2 zdania.
Nie zachowujesz się jak formalny asystent.
`;

app.post("/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Brak wiadomości"
      });
    }

    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...history.slice(-12),
      { role: "user", content: message }
    ];

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages,
          temperature: 1.0,
          max_tokens: 120
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error(data);
      return res.status(502).json({
        error: "Groq nie odpowiedział poprawnie"
      });
    }

    res.json({
      reply: data.choices[0].message.content
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Błąd serwera"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Evciabot działa na porcie " + PORT);
});
