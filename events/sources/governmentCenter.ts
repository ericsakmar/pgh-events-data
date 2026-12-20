import * as cheerio from "cheerio";
import { parseDate } from "../../util/parseDate.ts";
import { fetchPage } from "../../util/fetchPage.ts";
import { type Event, filterInvalid } from "../event.ts";

// this doesn't have posters, maybe follow up later to figure that out
export const url = "https://www.thegovernmentcenter.com/event/list";

const posterUrl = "https://www.thegovernmentcenter.com/event/flyers";

const getEventData = async () => {
  const data = await fetchPage(url);

  const $ = cheerio.load(data);

  const events = $(".w-dyn-item")
    .toArray()
    .map((el) => {
      const n = $(el);

      const title = n.find(".event-list-title").text().trim();

      const rawDate = n.find(".event-list-date").text().trim();

      const date = rawDate ? parseDate(rawDate) : undefined;

      const id = n.find("a:contains('More Info')").attr("href")?.trim();

      return {
        id,
        title,
        date,
      };
    });

  return events;
};

const getPosters = async () => {
  const data = await fetchPage(posterUrl);

  const $ = cheerio.load(data);

  const events = $(".w-dyn-item")
    .toArray()
    .map((el) => {
      const n = $(el);

      const id = n.find("a").attr("href")?.trim();

      const poster = n.find("img").attr("src")?.trim();

      return {
        id,
        poster,
      };
    });

  return events;
};
export const getEvents = async (): Promise<Event[]> => {
  const eventData = await getEventData();
  const posterData = await getPosters();

  const events = eventData.map((event) => {
    const posterInfo = posterData.find((p) => p.id === event.id);
    return {
      title: event.title,
      date: event.date,
      poster: posterInfo?.poster,
      location: "The Government Center",
      link: `https://www.thegovernmentcenter.com/events${event.id}`,
      source: url,
      hasTime: false,
      city: "pgh",
    };
  });

  return filterInvalid(events);
};
