interface EventContextLike {
  request: Request;
}

export const onRequestGet = async (
  context: EventContextLike
): Promise<Response> => {
  const reqUrl = new URL(context.request.url);
  const query = (reqUrl.searchParams.get("q") || "").trim();
  const filter = (reqUrl.searchParams.get("filter") || "").trim();
  const limitParam = Number(reqUrl.searchParams.get("limit")) || 24;
  const limit = Math.min(Math.max(limitParam, 1), 40);

  try {
    const url = new URL("https://huggingface.co/api/models");
    if (query) {
      url.searchParams.set("search", query);
    }
    if (filter) {
      url.searchParams.set("filter", filter);
    } else if (!query) {
      url.searchParams.set("filter", "text-generation");
    }
    url.searchParams.set("sort", "downloads");
    url.searchParams.set("direction", "-1");
    url.searchParams.set("limit", String(limit));

    const hfRes = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        "User-Agent": "OMARVIO-Offline-Ai/1.0",
      },
    });

    if (!hfRes.ok) {
      return Response.json(
        { error: `Hugging Face Hub returned status ${hfRes.status}` },
        { status: hfRes.status }
      );
    }

    const rawModels = (await hfRes.json()) as Array<{
      id: string;
      author?: string;
      downloads?: number;
      likes?: number;
      pipeline_tag?: string;
      tags?: string[];
      lastModified?: string;
      private?: boolean;
    }>;

    const models = rawModels
      .filter((m) => !m.private)
      .map((m) => ({
        id: m.id,
        author: m.author || m.id.split("/")[0] || "open-source",
        downloads: m.downloads ?? 0,
        likes: m.likes ?? 0,
        pipelineTag: m.pipeline_tag || "text-generation",
        tags: Array.isArray(m.tags) ? m.tags.slice(0, 8) : [],
        lastModified: m.lastModified || "",
        hubUrl: `https://huggingface.co/${m.id}`,
      }));

    return Response.json(
      { models },
      {
        headers: {
          "Cache-Control": "public, max-age=120",
        },
      }
    );
  } catch (error) {
    const msg =
      error instanceof Error
        ? error.message
        : "Failed to reach Hugging Face Hub.";
    return Response.json({ error: msg }, { status: 502 });
  }
};
