import { GlideClient } from "@valkey/valkey-glide";

const valkey = await GlideClient.createClient({
  addresses: [{
    host: process.env.VALKEY_HOST!,
    port: 6379,
  }],
});

const id1 = await valkey.xadd("stream:events", [
  ["type", "view"],
  ["productId", "42"],
]);
const id2 = await valkey.xadd("stream:events", [
  ["type", "purchase"],
  ["productId", "42"],
]);
console.log("IDs ajoutés :", id1, id2);

const result = await valkey.xread({ "stream:events": "0-0" });

console.dir(result, { depth: null });

valkey.close();
