import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';

// Import schemas
import { 
  sendMathQuestionInputSchema,
  createChatMessageInputSchema 
} from './schema';

// Import handlers
import { sendMathQuestion } from './handlers/send_math_question';
import { getChatMessages } from './handlers/get_chat_messages';
import { createChatMessage } from './handlers/create_chat_message';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  // Health check endpoint
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Send a math question and get bot response
  sendMathQuestion: publicProcedure
    .input(sendMathQuestionInputSchema)
    .mutation(({ input }) => sendMathQuestion(input)),

  // Get all chat messages (conversation history)
  getChatMessages: publicProcedure
    .query(() => getChatMessages()),

  // Create a single chat message (for manual message creation if needed)
  createChatMessage: publicProcedure
    .input(createChatMessageInputSchema)
    .mutation(({ input }) => createChatMessage(input)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`Math Chat TRPC server listening at port: ${port}`);
}

start();