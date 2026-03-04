import { UrlModel } from "../models/Url.js";

const MAX_CLICKS_STORED = 1000;

export async function trackClick(shortId, { ip, userAgent }) {
  const click = {
    ip,
    userAgent,
    timestamp: new Date(),
  };

  await UrlModel.updateOne(
    { shortId },
    {
      $inc: { clickCount: 1 },
      $push: { clicks: { $each: [click], $slice: -MAX_CLICKS_STORED } },
    },
  ).exec();
}

