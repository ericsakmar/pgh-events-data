import * as cheerio from "cheerio";
import { parseDate } from "../../util/parseDate.ts";
import { fetchPage } from "../../util/fetchPage.ts";
import { type Event, filterInvalid } from "../event.ts";

// this doesn't have posters, maybe follow up later to figure that out
export const url = "https://www.thegovernmentcenter.com/event/list";

export const getEvents = async (): Promise<Event[]> => {
  const data = await fetchPage(url);

  const $ = cheerio.load(data);

  const events = $(".w-dyn-item")
    .toArray()
    .map((el) => {
      const n = $(el);

      const title = n.find(".event-list-title").text().trim();
      console.log(title);

      const rawDate = n.find(".event-list-date").text().trim();

      const date = rawDate ? parseDate(rawDate) : undefined;

      const location = "The Government Center";

      const link = n.find("a:contains('More Info')").attr("href")?.trim();

      const poster = undefined;

      return {
        title,
        date,
        location,
        link: `https://www.thegovernmentcenter.com/events${link}`,
        source: url,
        hasTime: false,
        poster,
        city: "pgh",
      };
    });

  return filterInvalid(events);
};
