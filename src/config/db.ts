import { connect } from "mongoose";

import debug from "debug";
const log = debug("app:db");

const connectDatabase = async () => {
  // const DB_URL = process.env.LOCAL_MONGODB_URI;
  const DB_URL = process.env.MONGODB_URI;
  const collection = "insyd_notifications";
  if (!DB_URL) throw new Error("MongoDB URI or Collection is not assigned");

  return connect(DB_URL, {
    dbName: collection,
  })
    .then(() => {
      console.log("Database connected");
    })
    .catch((err) => {
      console.log(err);
    });
};

export default connectDatabase;
