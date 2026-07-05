import amqp from "amqplib";

let channel: amqp.Channel;

export const connectRabbitMq = async () => {
  const host = process.env.RABBITMQ_HOST;
  const user = process.env.RABBITMQ_USER;
  const pass = process.env.RABBITMQ_PASS;
  if(!host || !user || !pass) {
    throw new Error("RabbitMQ environment variables are missing");
  }
  try {
    const connection = await amqp.connect({
      protocol: "amqp",
      hostname: host,
      port: 5672,
      username: user,
      password: pass,
    });

    channel = await connection.createChannel();

    console.log("RabbitMQ connected successfully...");
  } catch (err) {
    console.log("Failed to connect RabbitMQ: ", err);
  }
};

export const publishToQueue = async (queueName: string, message: any) => {
  if (!channel) {
    console.log("RabbitMQ channel is not initialized");
    return;
  }

  await channel.assertQueue(queueName, { durable: true });

  channel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), {
    persistent: true,
  });
};
