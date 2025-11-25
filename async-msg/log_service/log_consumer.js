const amqp = require("amqplib/callback_api");
const fs = require("fs");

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

    channel.assertQueue("", { exclusive: true }, (err2, q) => {
      if (err2) throw err2;

      console.log(`[LogService] Waiting for messages...`);
      channel.bindQueue(q.queue, EXCHANGE, "");

      channel.consume(
        q.queue,
        (msg) => {
          const data = JSON.parse(msg.content.toString());
          const log = `[${data.timestamp}] Temperature: ${data.temperature} °C\n`;

          fs.appendFileSync("temperature_log.txt", log);
          console.log("[LogService] Logged:", log.trim());
        },
        { noAck: true }
      );
    });
  });
});
