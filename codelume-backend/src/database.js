import { MongoClient } from "mongodb";

let client;
let connection;

export async function getDatabase() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required");
  if (!connection) {
    client = new MongoClient(process.env.MONGODB_URI);
    connection = client.connect().then(() => client.db(process.env.MONGODB_DB || "codelume_learn"))
      .catch(error => { connection = undefined; throw error; });
  }
  return connection;
}

export async function closeDatabase() {
  if (client) await client.close();
  connection = undefined;
}
