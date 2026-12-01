import {
  GlideClient,
  GlideClientConfiguration,
  type PubSubMsg,
} from "@valkey/valkey-glide";

const valkey = await GlideClient.createClient({
  addresses: [{
    host: process.env.VALKEY_HOST!,
    port: 6379,
  }],
});

const subscriber = await GlideClient.createClient({
  addresses: [{
    host: process.env.VALKEY_HOST!,
    port: 6379,
  }],
  pubsubSubscriptions: {
    channelsAndPatterns: {
      [GlideClientConfiguration.PubSubChannelModes.Exact]: new Set(["notifications"]),
    },
    callback: (msg: PubSubMsg) => {
      console.log(`[${msg.channel}] ${msg.message}`);
    },
  },
});

const publisher = valkey;

const receivers = await publisher.publish("hello", "notifications");
console.log(`Message publié à ${receivers} abonné(s)`);