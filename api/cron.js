module.exports = async (req, res) => {
  try {
    const response = await fetch(
      "https://api.twelvedata.com/price?" +
      new URLSearchParams({
        symbol: "XAU/USD",
        apikey: process.env.TWELVE_DATA_API_KEY
      })
    );

    const data = await response.json();

    if (!data.price) {
      throw new Error("Market data unavailable");
    }

    const message =
      "GOLD SENTINEL\n" +
      "XAU/USD: " + data.price +
      "\nMarket research update";

    const telegram = await fetch(
      `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: message
        })
      }
    );

    const result = await telegram.json();

    if (!result.ok) {
      throw new Error("Telegram delivery failed");
    }

    res.status(200).json({ delivered: true });

  } catch (error) {
    res.status(500).json({
      delivered: false,
      error: "Update failed"
    });
  }
};
