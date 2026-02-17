import OpenAI from 'openai';
import dotenv from 'dotenv';
import path from 'path';
const __dirname = import.meta.dirname || path.dirname(new URL(import.meta.url).pathname);
dotenv.config({ path: path.resolve(__dirname, '.env') });

const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPEN_ROUTER_API_KEY,
});

async function main() {
  const completion = await openai.chat.completions.create({
    model: "google/gemma-3-27b-it:free",
    messages: [
      {
        "role": "user",
        "content": [
          {
            "type": "text",
            "text": "What is in this image?"
          },
          {
            "type": "image_url",
            "image_url": {
              "url": "https://live.staticflickr.com/3851/14825276609_098cac593d_b.jpg"
            }
          }
        ]
      }
    ]
  });

  console.log(completion.choices[0].message);
}

main();