import { GlideClient, TimeUnit } from "@valkey/valkey-glide";

const valkey = await GlideClient.createClient({
  addresses: [{
    host: process.env.VALKEY_HOST!,
    port: 6379,
  }],
});

// 1. Nombre de vues d'un produit
await valkey.incr("product:42:views");
console.log("1. vues :", await valkey.get("product:42:views"));

// 2. Champs d'une session utilisateur
await valkey.hset("session:abc123", {
  userId: "7",
  username: "alice",
  role: "admin",
});
console.log("2. session :", await valkey.hgetall("session:abc123"));

// 3. 20 derniers produits consultés
await valkey.lpush("user:7:recent", ["42"]);
await valkey.ltrim("user:7:recent", 0, 19);
console.log("3. récents :", await valkey.lrange("user:7:recent", 0, -1));

// 4. Utilisateur connecté
await valkey.set("user:7:online", "1", {
  expiry: { type: TimeUnit.Seconds, count: 300 },
});
console.log("4. connecté :", (await valkey.exists(["user:7:online"])) === 1);

// 5. Classement des produits les plus consultés
await valkey.zincrby("products:top", 1, "42");
await valkey.zincrby("products:top", 3, "17");
console.log(
  "5. top :",
  await valkey.zrangeWithScores("products:top", { start: 0, end: 9 }, {
    reverse: true,
  }),
);

// 6. Cache d'une fiche produit complète
await valkey.set(
  "product:42:cache",
  JSON.stringify({ id: 42, name: "Clavier", price: 49.9, stock: 12 }),
  { expiry: { type: TimeUnit.Seconds, count: 3600 } },
);
const cached = await valkey.get("product:42:cache");
console.log("6. cache :", cached ? JSON.parse(cached.toString()) : null);

valkey.close();