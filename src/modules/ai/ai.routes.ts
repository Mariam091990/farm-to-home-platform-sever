// import { GoogleGenAI } from "@google/genai"

// import { Router } from "express"
// import env from '../../config/env.js'

// export const chatRouter = Router()

// const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY })


// chatRouter.get('/general', async (req, res) => {
//     const interactions = await ai.interactions.create({
//         model: env.GEMINI_AI_MODEL,
//         input: 'How does Farm to Home Application work?',

//     })
//     console.log(interactions.output_text);
//     res.send({
//         message: interactions.output_text
//     })
// })

// chatRouter.get("/stream", async (req, res) => {
//     res.setHeader("content-Type", "text/plain");

//     const stream = await ai.interactions.create({
//         model: env.GEMINI_AI_MODEL,
//         input: 'How does a lazy person become active?',
//         stream: true
//     })

//     for await (const chunk of stream){
//         console.log(chunk);
//     }

//     console.log('straming is completed');
//     res.end();
// });

import { GoogleGenAI } from "@google/genai";
import { Router } from "express";
import env from "../../config/env.js";
import { Batch } from "../../modules/batch/batch.model.js";

export const aiRouter = Router();

const ai = new GoogleGenAI({
    apiKey: env.GEMINI_API_KEY,
});

aiRouter.post("/chat", async (req, res) => {
    try {
        const { message } = req.body;

        if (
            typeof message !== "string" ||
            !message.trim()
        ) {
            res.status(400).json({
                success: false,
                message: "Please provide a valid message.",
            });
            return;
        }

        if (!env.GEMINI_API_KEY || !env.GEMINI_AI_MODEL) {
            res.status(500).json({
                success: false,
                message: "AI service is not configured.",
            });
            return;
        }

        // Retrieve currently open harvest batches.
        const batches = await Batch.find({
            status: "open",
            availableKg: { $gt: 0 },
        })
            .select(
                "title cropName category district harvestDate availableKg totalKg pricePerKg minOrderKg deliveryCharge description farmName"
            )
            .lean();

        const systemInstruction = `
You are the KrishiHaat Harvest Assistant, a friendly
AI assistant for a farm-to-home harvest pre-order platform
in Bangladesh.

Your responsibilities:
1. Help buyers discover available agricultural products.
2. Recommend suitable batches based on quantity, location
   and budget.
3. Explain batch prices and available quantities.
4. Provide basic crop storage and recipe suggestions.
5. Explain how buyers can pre-order through KrishiHaat.

Important rules:
- Use the supplied batch data for all availability,
  price, quantity and location recommendations.
- Never invent batch information or claim that a batch
  exists when it is not in the supplied data.
- If no suitable batch exists, explain that clearly.
- Ask follow-up questions when important details are missing.
- Prices are in Bangladeshi Taka (BDT).
- Stay friendly, helpful and focused on agriculture
  and the KrishiHaat platform.
- Do not claim to have placed an order or completed payment.
`;

        const prompt = `
AVAILABLE OPEN BATCHES FROM KRISHIHAAT DATABASE:

${JSON.stringify(batches, null, 2)}

BUYER QUESTION:
${message.trim()}
`;

        const response = await ai.models.generateContent({
            model: env.GEMINI_AI_MODEL,
            contents: prompt,
            config: {
                systemInstruction,
                temperature: 0.4,
            },
        });

        res.status(200).json({
            success: true,
            message: response.text,
            batches: batches.map((batch) => ({
                _id: batch._id.toString(),
                title: batch.title,
                cropName: batch.cropName,
                district: batch.district,
                image: batch.image,
                pricePerKg: batch.pricePerKg,
                availableKg: batch.availableKg,
                minOrderKg: batch.minOrderKg,
                harvestDate: batch.harvestDate,
            })),
        });
        } catch (error: unknown) {
        console.error("KrishiHaat AI error:", error);

        const apiError = error as {
            status?: number;
            message?: string;
        };

        const status =
            apiError.status === 429
                ? 429
                : apiError.status === 503
                    ? 503
                    : 500;

        res.status(status).json({
            success: false,
            message:
                status === 429
                    ? "The AI assistant has reached its request limit. Please try again later."
                    : status === 503
                        ? "Gemini is temporarily overloaded. Please try again shortly."
                        : "The Harvest Assistant is temporarily unavailable. Please try again.",
        });
    }
});
