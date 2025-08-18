import {botAgent} from "./llmy.js";
import {strategicPrompt, tacticalPrompt} from "./prompts.js";

class tacticalBot {
  constructor(bot, tools) {
    this.tools = tools;
    const prompt_text = tacticalPrompt;
    this.agent = new botAgent({name: "tactical",prompt_text, tools});
  }

  async interact(task_text) {
    this.agent.clearMessages();
    const responses = [];
    await this.agent.interact(task_text, (t) => responses.push(t));
    console.log("TACTICAL REPLY", responses);
    return responses.join("\n");
  }
}

export class strategicBot {
  constructor(bot, tactical_tools, on_message) {
    this.bot = bot;
    this.tacticalBot = new tacticalBot(this.bot, tactical_tools);
    this.on_message = on_message;
    const prompt_text = strategicPrompt;
    const tools = [
      {
        name: "get_name",
        description: "get your own username in game",
        callable: () => this.bot._client.username,
      },
      {
        name: "tactical_task",
        description: "delegate a task to the tactical llm. The wording should be simple. Remember you are addressing an LLM. You will get back a text output. If it is a question, you can asnwer it to help the bot progress.",
        parameters: {
          type: "object",
          properties: {
            task_text: {type: "string", description: "the task description."}
          },
          required: ["task_text"],
        },
        callable: async ({task_text}) => {
          return await this.tacticalBot.interact(task_text);
        }
      },
      {
        name: "tactical_tool_list",
        description: "Get list of tools available to the tactical llm, so you can decide whether it can accomplish something or not",
        parameters: {},
        callable: async ({task_text}) => {
          return JSON.stringify(
            this.tacticalBot.tools.map(({name, description}) =>({name, description}))
          );
        }
      },
    ];
    this.agent = new botAgent({name: "strategic", prompt_text, tools});
  }

  async interact(message_text) {
    await this.agent.interact(message_text, this.on_message);
  }
}
