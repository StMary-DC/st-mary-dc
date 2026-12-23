
const CALENDAR_ID = "stmarywdc@gmail.com";

exports.handler = async () => {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "public, max-age=300, s-maxage=300"
  };

  const key = process.env.GOOGLE_CALENDAR_API_KEY;

  if (!key) {
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({
        error: "Calendar API key not configured"
      })
    };
  }

  const url = new URL(
    "https://www.googleapis.com/calendar/v3/calendars/" +
    encodeURIComponent(CALENDAR_ID) + "/events"
  );

  url.searchParams.set("key", key);
  url.searchParams.set("timeMin", new Date().toISOString());
  url.searchParams.set("maxResults", "50");
  url.searchParams.set("singleEvents", "true");
  url.searchParams.set("orderBy", "startTime");

  try {
    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error("Google Calendar API error");
    }

    const data = await response.json();

    const events = (data.items || [])
      .filter(event => event.status !== "cancelled")
      .slice(0, 5)
      .map(event => ({
        title: event.summary || "Church Event",
        location: event.location || "",
        start: event.start?.dateTime || event.start?.date,
        end: event.end?.dateTime || event.end?.date,
        allDay: !!event.start?.date,
        url: event.htmlLink || ""
      }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ events })
    };

  } catch (error) {
    console.error("Calendar retrieval failed:", error.message);

    return {
      statusCode: 502,
      headers,
      body: JSON.stringify({
        error: "Calendar unavailable"
      })
    };
  }
};
