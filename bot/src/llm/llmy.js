import OpenAI from "openai";


export const openai = new OpenAI({
});

const default_model =  "gemini-2.5-flash";

export class botAgent {
  constructor({name, prompt_text, tools, model = default_model}) {
    this.name = name;
    this.model = model;
    this.prompt_text = prompt_text;
    this.tools = tools;
    this.clearMessages();
  }

  clearMessages() {
    this.messages = [
      {role: "system", content: this.prompt_text},
    ];
  }

  async interact(new_message_text, on_message) {
    const messages = this.messages;
    messages.push(
      {role: "user", content: new_message_text},
    )

    const gptTools = this.tools.map(({name, description, parameters}) => ({
        type: "function",
        function: {
          name,
          description,
          parameters,
        }
      }));

    while (true) {
      console.log(this.name, "bbbbb", messages.slice().reverse().slice(0,5).reverse());
      const response = await openai.chat.completions.create({
        model: this.model,
        messages,
        tools: gptTools,
      });

      const choice = response.choices[0];
      console.log(this.name, "aaaaa", choice);
      const message = choice.message;
      messages.push(message);

      if (message.content) {
        on_message(message.content);
      }

      if (message.tool_calls) {
        const functionMessages = await Promise.all(message.tool_calls.map(async x=>{

          console.log(this.name, "tool call", x)

          const func = this.tools.find(y=>y.name == x.function.name);

          if (!func) {
            return {
              role: "tool",
              tool_call_id: x.id,
              name: x.function.name,
              content: `Error: Tool "${x.function.name}" not found.`,
            };
          }

          const params = JSON.parse(x.function.arguments);

          let toolResult;
          try {
            toolResult = await func.callable(params);
          }
          catch (error) {
            toolResult = {"error": error}
          }

          let res;
          if (typeof toolResult === 'string') {
            res = toolResult;
          } else if (toolResult == null) {
            res = JSON.stringify({success: true});
          } else {
            res = JSON.stringify(toolResult);
          }
          console.log(this.name, "tool return", res);

          return {
            "role":"tool",
            "tool_call_id":x.id,
            "name": x.function.name,
            "content": res,
          };
        }));
        messages.push(...functionMessages);
      }

      if (choice.finish_reason == "stop") {
        break
      }
    }
  }
}
