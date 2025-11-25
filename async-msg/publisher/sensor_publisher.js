const amqp = require("amqplib/callback_api");

const USERNAME = "client";
const PASSWORD = "1234";
const HOST = "localhost";
const PORT = "5672";
const VHOST = "demo01";
const EXCHANGE = "notifications";

const uri = `amqp://${USERNAME}:${PASSWORD}@${HOST}:${PORT}/${VHOST}`;

amqp.connect(uri, (error0, connection) => {
  if (error0) throw error0;

  connection.createChannel((error1, channel) => {
    if (error1) throw error1;

    channel.assertExchange(EXCHANGE, "fanout", { durable: false });

    // Send message every 3 seconds
    setInterval(() => {
      const temp = (Math.random() * (40 - 30) + 30).toFixed(2);

      const message = JSON.stringify({
        sensor_id: "s01",
        temperature: Number(temp),
        timestamp: new Date().toISOString(),
      });

      channel.publish(EXCHANGE, "", Buffer.from(message));
      console.log(`[Publisher] Sent: ${message}`);
    }, 3000);
  });
});
