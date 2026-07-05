import amqp from "amqplib";

let channel: amqp.Channel;

export const connectRabbitMq = async () => {
  try {
    const connection = await amqp.connect({
      protocol: "amqp",
      hostname: process.env.RABBITMQ_HOST,
      port: 5672,
      username: process.env.RABBITMQ_USER,
      password: process.env.RABBITMQ_PASS,
    });

    channel = await connection.createChannel();

    console.log("RabbitMQ connected successfully...");
  } catch (err) {
    console.log("Failed to connect RabbitMQ: ", err);
  }
};

export const publishToQueue = async(queueName : string, message : any) => {
   if(!channel){
    console.log("RabbitMQ channel is not initialized");
    return ;
   } 

   await channel.assertQueue(queueName,{ durable : true });

   channel.sendToQueue(queueName, Buffer.from( JSON.stringify(message) ), { persistent : true });
}