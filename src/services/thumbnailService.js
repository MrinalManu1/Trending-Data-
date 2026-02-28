import fetch from "node-fetch";

export const generateThumbnailImage = async (prompt) => {
  const response = await fetch(
    "https://router.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.HUGGINFACE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: prompt,
        options: { wait_for_model: true },
      }),
    },
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  const imageBuffer = await response.arrayBuffer();

  const base64Image = Buffer.from(imageBuffer).toString("base64");

  return `data:image/png;base64,${base64Image}`;
};
