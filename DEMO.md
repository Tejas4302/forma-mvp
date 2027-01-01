# Forma investor demo

Deploy this repository at the root of a Vercel project with the Other preset. The coach needs the Node function in api and Vercel AI Gateway access via OIDC or a server-only AI_GATEWAY_API_KEY. AI_GATEWAY_MODEL can override the default structured-output model. Static servers support only non-AI features.

## A two-minute walkthrough

1. Start on the sample Wednesday. Aarav has logged breakfast, lunch and five cups of water.
2. Choose Daily check-in. Select low energy and 20 minutes. Show the reduction from seven steps to five and the adjusted reps.
3. Start workout, complete the warm-up and skip the rest timer to see a movement guide. Exit and show that the progress ring changed.
4. Open Nutrition, tap Dinner and swap it. Log the replacement, then open the shopping checklist.
5. Open Team, select the dietitian and preview a review. Use sample data. Switch to professional view under Reviews, respond and return to the member view.
6. Open Edit plan to demonstrate the questionnaire. Use Reset demo before the next presentation.

## Scope

This is a local-first simulation with fictional people. Profiles, reviews, check-ins and progress use browser storage. There is no cross-device sync, clinical verification, live chat, or payment processing. Never enter real health information. The sample week is fixed so the demo is repeatable. The on-device coach uses TF-IDF intent retrieval and constrained meal ranking. Optional cloud mode uses a live generative model when the Vercel team has AI Gateway access. The planner uses rules and meal preference scores. Sending a cloud message shares the recent conversation and a selected plan summary with OpenAI through Vercel AI Gateway. Do not use real health data. All exercise clips are illustrative. A qualified professional should review the training and nutrition content before use outside a demo.

## AI demo

Start with a reset sample week in on-device mode. Open Coach and send “I am tired and have 20 minutes. Make training easier and swap dinner for Indian lentils.” Review the exact changes and apply them. Follow up with “What changed and how am I doing this week?” Check Training and Nutrition. Undo in Coach before logging the updated items.

Per-instance throttling limits requests in this demo. Before wider launch add authenticated sessions, durable quotas, privacy controls and clinical review.

### Coach modes

Local is the default. If the browser already has an available LanguageModel, Forma tries structured generation on device first. If unavailable or incompatible it falls back to intent matching. Each answer identifies its source. English intent matching, saved feedback, and plan actions run on the device. Cloud mode requires Vercel AI Gateway activation and credits. With the default model it sends the latest message, up to eight previous messages, and a weekly summary to OpenAI via the Vercel function. Clear chat before switching if you do not want to include local messages. No background uploads. On-device mode remains available if the gateway rejects a request.

On eligible desktop browsers, choose Enable free language model when offered. This asks the browser to download its built-in model. The chat works with the English intent matcher even without a download.
