export const onRequestGet = async (): Promise<Response> => {
  return Response.json({
    status: "ok",
    app: "OMARVIO Offline Ai",
    runtime: "cloudflare-pages",
  });
};
